/** Experience drawers select a location; the map runtime is loaded near the viewport. */
Portfolio.register('work', () => {
  const drawers = [...document.querySelectorAll('.experience-drawer')];
  const choices = [...document.querySelectorAll('[data-work]')];
  const panels = [...document.querySelectorAll('.work-detail')];
  const stage = document.querySelector('.location-card');
  const status = document.getElementById('map-status-text');
  const loadButton = document.getElementById('map-load');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected = 0;
  let map;
  let ready = false;
  let loading = false;
  let failed = false;
  let timer;

  // Native details toggles are synchronized with the selected drawer below.
  // Animate panel height explicitly. The panel stays mounted through both phases,
  // so the browser interpolates a measured pixel height instead of snapping the
  // native <details> disclosure open/closed.
  let activeIndex = Math.max(0, drawers.findIndex(drawer => drawer.open));
  if (!drawers.some(drawer => drawer.open) && drawers[0]) drawers[0].open = true;
  const panelAnimations = new WeakMap();
  function animatePanel(drawer, opening) {
    const panel = drawer.querySelector('.work-detail');
    const wasHidden = panel.hidden;
    const currentHeight = wasHidden ? 0 : panel.getBoundingClientRect().height;
    const computed = getComputedStyle(panel);
    const currentOpacity = wasHidden ? 0 : Number(computed.opacity);
    const currentPaddingTop = wasHidden ? 0 : parseFloat(computed.paddingTop);
    const currentPaddingBottom = wasHidden ? 0 : parseFloat(computed.paddingBottom);
    panelAnimations.get(panel)?.cancel();
    drawer.classList.add('is-animating');
    panel.hidden = false;
    if (opening) drawer.open = true;
    // Include vertical padding so it does not disappear in a final snap when closing.
    const naturalHeight = panel.scrollHeight;
    const targetPaddingTop = parseFloat(getComputedStyle(panel).paddingTop);
    const targetPaddingBottom = parseFloat(getComputedStyle(panel).paddingBottom);
    const from = opening && wasHidden ? 0 : currentHeight;
    const to = opening ? naturalHeight : 0;
    panel.style.height = `${from}px`;
    panel.style.opacity = String(currentOpacity);
    panel.style.paddingTop = `${currentPaddingTop}px`;
    panel.style.paddingBottom = `${currentPaddingBottom}px`;
    panel.style.overflow = 'hidden';
    panel.style.willChange = 'height, opacity';
    if (motion.matches) {
      panel.style.height = opening ? 'auto' : '0px';
      panel.style.opacity = opening ? '1' : '0';
      panel.style.paddingTop = opening ? `${targetPaddingTop}px` : '0px';
      panel.style.paddingBottom = opening ? `${targetPaddingBottom}px` : '0px';
      finishPanel(drawer, opening);
      return;
    }
    const animation = panel.animate([
      {
        height: `${from}px`,
        opacity: currentOpacity,
        paddingTop: `${currentPaddingTop}px`,
        paddingBottom: `${currentPaddingBottom}px`
      },
      {
        height: `${to}px`,
        opacity: opening ? 1 : 0,
        paddingTop: `${opening ? targetPaddingTop : 0}px`,
        paddingBottom: `${opening ? targetPaddingBottom : 0}px`
      }
    ], { duration: 700, easing: 'cubic-bezier(.22,.75,.25,1)', fill: 'forwards' });
    panelAnimations.set(panel, animation);
    animation.onfinish = () => {
      if (panelAnimations.get(panel) !== animation) return;
      panelAnimations.delete(panel);
      animation.cancel();
      finishPanel(drawer, opening);
    };
  }
  function finishPanel(drawer, opening) {
    const panel = drawer.querySelector('.work-detail');
    drawer.classList.remove('is-animating');
    if (opening) {
      panel.hidden = false;
      panel.style.height = 'auto';
      panel.style.opacity = '1';
      panel.style.paddingTop = '';
      panel.style.paddingBottom = '';
      panel.style.overflow = '';
      panel.style.willChange = '';
    } else {
      drawer.open = false;
      panel.hidden = true;
      panel.style.height = '';
      panel.style.opacity = '';
      panel.style.paddingTop = '';
      panel.style.paddingBottom = '';
      panel.style.overflow = '';
      panel.style.willChange = '';
    }
  }
  function selectDrawer(index) {
    if (index === activeIndex) return;
    const previous = drawers[activeIndex];
    const next = drawers[index];
    activeIndex = index;
    animatePanel(previous, false);
    animatePanel(next, true);
    updateLocation(index);
  }
  drawers.forEach((drawer, index) => {
    const panel = drawer.querySelector('.work-detail');
    panel.hidden = !drawer.open;
    drawer.addEventListener('toggle', () => {
      // Prevent the browser's native click behavior from leaving every panel shut.
      if (!drawer.open && index === activeIndex) requestAnimationFrame(() => { drawer.open = true; });
      if (drawer.open && index !== activeIndex) selectDrawer(index);
    });
    drawer.querySelector('summary').addEventListener('click', event => {
      event.preventDefault();
      selectDrawer(index);
    });
  });

  function updateLocation(index, animate = true) {
    // The selected role owns the location text and coordinates shown under the map.
    selected = index;
    const panel = panels[index];
    document.getElementById('map-location').textContent = panel.dataset.location;
    document.getElementById('map-coordinates').textContent = panel.dataset.coordinates;
    document.querySelectorAll('[data-point]').forEach(point => point.classList.toggle('is-active', point.dataset.point === panel.dataset.mapPoint));
    if (!map || !ready) return;
    const center = [Number(panel.dataset.lng), Number(panel.dataset.lat)];
    map.getSource('experience-location').setData({ type: 'Feature', geometry: { type: 'Point', coordinates: center }, properties: {} });
    map.stop();
    const camera = { center, zoom: 10.5, bearing: [-15, 12, -8, -8, 16][index], pitch: 30 };
    if (!animate || motion.matches) map.jumpTo(camera);
    else map.flyTo({ ...camera, duration: 1800, curve: 1.25, maxDuration: 1800, easing: t => t*t*(3-2*t) });
  }
  choices.forEach((choice, index) => {
    choice.addEventListener('click', event => {
      event.preventDefault();
      if (drawers[index].open) return;
      drawers[index].open = true;
      updateLocation(index);
    });
    choice.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown') next = (index + 1) % choices.length;
      if (event.key === 'ArrowUp') next = (index - 1 + choices.length) % choices.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = choices.length - 1;
      if (next === undefined) return;
      event.preventDefault(); choices[next].focus();
      selectDrawer(next);
    });
  });

  function script(src, loaded) {
    if (loaded()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const element = document.createElement('script');
      element.src = src; element.async = true;
      element.onload = resolve;
      element.onerror = () => { element.remove(); reject(new Error('Map runtime unavailable')); };
      document.head.append(element);
    });
  }
  // Keep the static SVG visible if map code or map tiles fail to load.
  function fallback() {
    clearTimeout(timer);
    failed = true; loading = false; ready = false;
    stage.classList.remove('map-ready');
    if (map) { map.remove(); map = null; }
    status.textContent = 'Map unavailable. Showing the location sketch.';
    loadButton.textContent = 'Retry map'; loadButton.hidden = false;
  }
  function themeMap() {
    // Recolor named map layers to match the active root theme.
    if (!map || !ready) return;
    const light = document.documentElement.classList.contains('light-theme');
    const colors = light ? ['#F4FBFF','#e6f0f1','#a0d8da','#c7d1d6','#303d44'] : ['#121417','#171d22','#254e56','#343c47','#d3e3e7'];
    const paint = (id, property, value) => { if (map.getLayer(id)) map.setPaintProperty(id, property, value); };
    paint('background','background-color',colors[0]);
    for (const id of ['landcover','landuse_residential']) paint(id,'fill-color',colors[1]);
    paint('building','fill-color',light ? '#dce8ec' : '#202a32');
    for (const id of ['water','water_shadow']) paint(id,'fill-color',colors[2]);
    for (const id of ['road_minor_fill','road_pri_fill_noramp','road_trunk_fill_noramp']) paint(id,'line-color',colors[3]);
    for (const layer of map.getStyle().layers) {
      if (layer.type === 'symbol' && layer.layout?.['text-field']) {
        paint(layer.id,'text-color',colors[4]); paint(layer.id,'text-halo-color',colors[0]);
      }
      if (layer.type === 'line' && /boundary/.test(layer.id)) paint(layer.id,'line-color',light ? '#c1d2d8' : '#3a4a54');
    }
  }
  async function loadMap() {
    if (loading || ready) return;
    loading = true; failed = false; status.textContent = 'Loading map…'; loadButton.hidden = true;
    try {
      // MapLibre is relatively large, so its script and styles load only when needed.
      if (!document.getElementById('map-style-css')) {
        const css = document.createElement('link'); css.id = 'map-style-css'; css.rel = 'stylesheet'; css.href = 'assets/vendor/maplibre/maplibre-gl.css'; document.head.append(css);
      }
      await Promise.all([
        script('assets/vendor/maplibre/maplibre-gl.js', () => !!window.maplibregl),
        script('assets/work/map-style.js', () => !!window.PortfolioMapStyle)
      ]);
      const panel = panels[selected];
      // Disable map gestures; the experience list is the control for changing locations.
      map = new maplibregl.Map({ container: 'experience-map', style: structuredClone(window.PortfolioMapStyle), center: [Number(panel.dataset.lng), Number(panel.dataset.lat)], zoom: 10.5, pitch: 30, interactive: false, attributionControl: false, maxTileCacheSize: 40, fadeDuration: motion.matches ? 0 : 250, pixelRatio: Math.min(devicePixelRatio || 1, 1.5) });
      timer = setTimeout(fallback, 14000);
      map.on('error', () => { if (!ready) status.textContent = 'Waiting for map tiles…'; });
      map.once('load', () => {
        if (failed || !map) return;
        clearTimeout(timer); ready = true; loading = false;
        map.addSource('experience-location', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        map.addLayer({ id: 'experience-halo', type: 'circle', source: 'experience-location', paint: { 'circle-radius': 18, 'circle-color': '#00E6F0', 'circle-opacity': .15 } });
        map.addLayer({ id: 'experience-pin', type: 'circle', source: 'experience-location', paint: { 'circle-radius': 5, 'circle-color': '#00E6F0', 'circle-stroke-width': 2, 'circle-stroke-color': '#ffffff' } });
        themeMap(); updateLocation(selected, false);
        stage.classList.add('map-ready'); status.textContent = '';
      });
    } catch { fallback(); }
  }
  loadButton.addEventListener('click', loadMap);
  // Start loading near the map, unless the visitor has enabled data saving.
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      if (navigator.connection?.saveData) { loadButton.hidden = false; status.textContent = 'Load the interactive map when you’re ready.'; }
      else if (!failed) loadMap();
    } else if (map && ready) map.stop();
  }, { rootMargin: '200px' });
  observer.observe(stage);
  new ResizeObserver(() => map?.resize()).observe(stage);
  window.addEventListener('portfolio:theme', themeMap);
  motion.addEventListener('change', () => { if (ready) updateLocation(selected, false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) map?.stop(); });
  updateLocation(activeIndex, false);
});
