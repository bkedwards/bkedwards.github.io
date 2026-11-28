/* Native WebGL point-cloud renderer. Precomputed models are loaded on demand. */
Portfolio.register("about-models", () => {
    'use strict';
    const canvas = document.getElementById('model-canvas');
    const stage = canvas.parentElement;
    const status = document.getElementById('model-status');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const names = ['globe', 'old-well', 'code', 'helmet'];
    const labels = ['A rotating particle globe', 'A particle model of UNC’s Old Well', 'A particle model of code brackets', 'A particle hockey helmet'];
    const cache = new Map();
    const pending = new Map();
    let gl, program, fromBuffer, toBuffer, uniforms;
    let current, target, start = 0, progress = 1, rotation = -0.28;
    let selected = 0, request = 0, frame = 0, lastTime = 0, visible = true, unavailable = false;
    const duration = 2600;
    let hovering = false, hoverBase = rotation;
    let pointerX = 0, pointerY = 0, pitch = 0, rotationSpeed = 0.00012;
    const count = matchMedia('(max-width: 640px)').matches ? 16384 : 32768;
    // Model scripts return base64-packed signed 16-bit XYZ coordinates.
    window.portfolioModelReady = (name, encoded) => {
        const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
        const view = new DataView(bytes.buffer);
        const points = new Float32Array(count * 3);
        for (let i = 0; i < points.length; i++)
            points[i] = view.getInt16(i * 2, true) / 32767;
        cache.set(name, points);
        pending.get(name)?.resolve(points);
        pending.delete(name);
    };
    function load(name) {
        if (cache.has(name))
            return Promise.resolve(cache.get(name));
        if (pending.has(name))
            return pending.get(name).promise;
        let resolve, reject;
        const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
        pending.set(name, { promise, resolve, reject });
        const script = document.createElement('script');
        script.src = `assets/models/${name}.js`;
        script.async = true;
        script.onerror = () => { pending.delete(name); script.remove(); reject(new Error(`Could not load ${name}`)); };
        script.onload = () => script.remove();
        document.head.append(script);
        return promise;
    }
    // The vertex shader moves points between two shapes and briefly scatters them.
    const vertex = `
    attribute vec3 aFrom;
    attribute vec3 aTo;
    uniform float uProgress, uRotation, uPitch, uAspect, uDpr, uSize;
    varying float vAlpha;
    float noise(vec3 p) { return 0.5 + 0.5 * sin(dot(p, vec3(12.9898,78.233,45.164))); }
    void main() {
      float t = uProgress * uProgress * (3.0 - 2.0 * uProgress);
      float wave = sin(3.14159265 * t);
      vec3 scatter = vec3(noise(aFrom), noise(aFrom.yzx), noise(aFrom.zxy)) - 0.5;
      vec3 p = mix(aFrom, aTo, t) + scatter * wave * 0.48;
      float c = cos(uRotation), s = sin(uRotation);
      p = vec3(c*p.x+s*p.z, p.y, -s*p.x+c*p.z);
      float cp = cos(uPitch), sp = sin(uPitch);
      p = vec3(p.x, cp*p.y-sp*p.z, sp*p.y+cp*p.z);
      float perspective = 3.8 / (3.8 - p.z);
      gl_Position = vec4(p.x * perspective * uSize / uAspect, p.y * perspective * uSize, 0.0, 1.0);
      gl_PointSize = uDpr * (0.95 + (p.z + 1.0) * 0.16);
      vAlpha = (0.65 + (p.z + 1.0) * 0.16) * (1.0 - wave * 0.18);
    }`;
    const fragment = `precision mediump float; varying float vAlpha; uniform vec3 uColor;
    void main() { gl_FragColor = vec4(uColor, vAlpha); }`;
    function shader(type, source) {
        const result = gl.createShader(type);
        gl.shaderSource(result, source);
        gl.compileShader(result);
        if (!gl.getShaderParameter(result, gl.COMPILE_STATUS))
            throw new Error('Shader compilation failed');
        return result;
    }
    function initialize() {
        // Keep the canvas transparent and ask the browser for a low-power context.
        gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
        if (!gl)
            throw new Error('WebGL unavailable');
        program = gl.createProgram();
        const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment);
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
            throw new Error('Shader linking failed');
        gl.useProgram(program);
        fromBuffer = gl.createBuffer();
        toBuffer = gl.createBuffer();
        for (const [name, buffer] of [['aFrom', fromBuffer], ['aTo', toBuffer]]) {
            const location = gl.getAttribLocation(program, name);
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.enableVertexAttribArray(location);
            gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
        }
        uniforms = Object.fromEntries(['uProgress', 'uRotation', 'uPitch', 'uAspect', 'uDpr', 'uSize', 'uColor'].map(key => [key, gl.getUniformLocation(program, key)]));
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0, 0, 0, 0);
    }
    function upload() {
        gl.bindBuffer(gl.ARRAY_BUFFER, fromBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, current, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, toBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, target, gl.STATIC_DRAW);
    }
    // Capture exactly the displayed morph before retargeting, even on rapid tab clicks.
    function snapshot() {
        const t = progress * progress * (3 - 2 * progress);
        const wave = Math.sin(Math.PI * t) * 0.48;
        const noise = (x, y, z) => 0.5 + 0.5 * Math.sin(x * 12.9898 + y * 78.233 + z * 45.164);
        const result = new Float32Array(current.length);
        for (let i = 0; i < current.length; i += 3) {
            const x = current[i], y = current[i + 1], z = current[i + 2];
            const scatter = [noise(x, y, z), noise(y, z, x), noise(z, x, y)];
            for (let axis = 0; axis < 3; axis++)
                result[i + axis] = current[i + axis] * (1 - t) + target[i + axis] * t + (scatter[axis] - 0.5) * wave;
        }
        return result;
    }
    function schedule() {
        // Keep one pending frame and stop rendering while the canvas is off-screen.
        if (!frame && visible && !document.hidden && current && !unavailable)
            frame = requestAnimationFrame(render);
    }
    function render(now) {
        frame = 0;
        if (!visible || document.hidden || unavailable)
            return;
        const dpr = Math.min(devicePixelRatio || 1, 1.75);
        const width = Math.round(canvas.clientWidth * dpr), height = Math.round(canvas.clientHeight * dpr);
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
            gl.viewport(0, 0, width, height);
        }
        const elapsed = Math.min(now - (lastTime || now), 50);
        // Time-based damping gives the same gentle response at any refresh rate.
        const ease = 1 - Math.exp(-elapsed / 380);
        if (!motion.matches) {
            if (hovering) {
                rotation += (hoverBase + pointerX * 0.55 - rotation) * ease;
                rotationSpeed = 0;
            }
            else {
                rotationSpeed += (0.00012 - rotationSpeed) * ease;
                rotation += elapsed * rotationSpeed;
            }
            pitch += ((hovering ? pointerY * 0.28 : 0) - pitch) * ease;
        }
        lastTime = now;
        progress = motion.matches ? 1 : Math.min((now - start) / duration, 1);
        const light = document.documentElement.classList.contains('light-theme');
        gl.uniform3f(uniforms.uColor, ...(light ? [0.15, 0.38, 0.39] : [0.918, 0.984, 1.0]));
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uniforms.uProgress, progress);
        gl.uniform1f(uniforms.uRotation, rotation);
        gl.uniform1f(uniforms.uPitch, pitch);
        gl.uniform1f(uniforms.uAspect, width / Math.max(height, 1));
        gl.uniform1f(uniforms.uDpr, dpr);
        gl.uniform1f(uniforms.uSize, 0.91);
        gl.drawArrays(gl.POINTS, 0, count);
        if (progress < 1 || !motion.matches)
            schedule();
    }
    async function select(index) {
        selected = index;
        canvas.setAttribute('aria-label', labels[index]);
        if (unavailable)
            return;
        // Ignore an older model request if the user selects another panel meanwhile.
        const token = ++request;
        stage.setAttribute('aria-busy', 'true');
        status.textContent = cache.has(names[index]) ? '' : 'Preparing particles…';
        try {
            const next = await load(names[index]);
            if (token !== request || unavailable)
                return;
            const firstModel = !current;
            current = current ? (progress < 1 ? snapshot() : target) : next;
            target = next;
            start = performance.now() - (firstModel ? duration : 0);
            progress = motion.matches || firstModel ? 1 : 0;
            upload();
            stage.classList.add('model-ready');
            stage.setAttribute('aria-busy', 'false');
            status.textContent = '';
            schedule();
        }
        catch (error) {
            if (token !== request)
                return;
            stage.setAttribute('aria-busy', 'false');
            status.textContent = 'Model unavailable. Select this panel again to retry.';
        }
    }
    function fallback() {
        unavailable = true;
        cancelAnimationFrame(frame);
        frame = 0;
        stage.classList.remove('model-ready');
        stage.setAttribute('aria-busy', 'false');
        status.textContent = 'Static illustration · 3D preview unavailable';
    }
    function followPointer(event) {
        if (event.pointerType === 'touch' || motion.matches)
            return;
        if (!hovering) {
            hoverBase = rotation;
            hovering = true;
        }
        const bounds = stage.getBoundingClientRect();
        pointerX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
        pointerY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
        schedule();
    }
    // Pointer input changes a target; render() eases toward it instead of snapping.
    stage.addEventListener('pointerenter', followPointer);
    stage.addEventListener('pointermove', followPointer);
    const releasePointer = () => { hovering = false; pointerX = pointerY = 0; schedule(); };
    stage.addEventListener('pointerleave', releasePointer);
    stage.addEventListener('pointercancel', releasePointer);
    window.addEventListener('blur', releasePointer);
    motion.addEventListener('change', () => { releasePointer(); pitch = 0; schedule(); });
    document.addEventListener('visibilitychange', () => { lastTime = 0; schedule(); });
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; lastTime = 0; schedule(); }).observe(canvas);
    new ResizeObserver(schedule).observe(stage);
    canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fallback(); });
    canvas.addEventListener('webglcontextrestored', () => {
        try {
            initialize();
            unavailable = false;
            current = null;
            select(selected);
        }
        catch {
            fallback();
        }
    });
    window.addEventListener('portfolio:theme', schedule);
    window.addEventListener('portfolio:panel', event => select(event.detail.index));
    try {
        initialize();
        select(selected);
    }
    catch {
        fallback();
    }
    // Warm model files after the first render. Save-data connections load them on demand.
    if (!navigator.connection?.saveData) {
        const warm = async () => { for (const name of names) {
            if (unavailable)
                return;
            try {
                await load(name);
            }
            catch { /* Retry on selection. */ }
        } };
        if ('requestIdleCallback' in window)
            requestIdleCallback(warm, { timeout: 3000 });
        else
            setTimeout(warm, 1800);
    }
});
