import fs from 'node:fs';
const targets = await (await fetch('http://127.0.0.1:9227/json')).json();
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve));
let id = 0;
const pending = new Map(), errors = [];
ws.addEventListener('message', event => {
 const data = JSON.parse(event.data);
 if (data.id) { const p = pending.get(data.id); pending.delete(data.id); data.error ? p.reject(data.error) : p.resolve(data.result); }
 if (data.method === 'Runtime.exceptionThrown') errors.push(data.params.exceptionDetails.text);
});
const send = (method, params = {}) => new Promise((resolve, reject) => { pending.set(++id, {resolve, reject}); ws.send(JSON.stringify({id,method,params})); });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const evaluate = async expression => (await send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true})).result.value;
const assert = (value, message) => { if (!value) throw new Error(message); console.log('PASS', message); };
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', {width:1440,height:1100,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:new URL('../index.html', import.meta.url).href});
await sleep(2000);
assert(await evaluate("document.querySelector('.model-ready') !== null"), 'WebGL default model rendered');
assert(await evaluate("document.fonts.check('16px Inter')"), 'Self-hosted Inter loaded');
assert(await evaluate("document.getElementById('tab-introduction').getAttribute('aria-selected')==='true' && !document.getElementById('panel-introduction').hidden && document.getElementById('panel-hobbies').hidden && document.getElementById('model-canvas').getAttribute('aria-label').includes('globe')"), 'Introduction and globe are default');
assert(await evaluate("document.querySelector('#main-nav a[href=\"#work\"]').textContent==='Experience'"), 'Experience navigation label');
assert(await evaluate("document.querySelectorAll('.work-detail').length===5 && document.querySelectorAll('.project-card').length===6"), 'All five experiences and six projects migrated');
for(let i=0;i<5;i++) {
 await evaluate(`document.querySelectorAll('.experience-drawer').forEach((d,j)=>d.open=j===${i});document.querySelectorAll('.experience-drawer').forEach(d=>d.dispatchEvent(new Event('toggle')))`);await sleep(500);
 assert(await evaluate(`document.querySelectorAll('.experience-drawer[open]').length===1 && document.querySelector('[data-work="${i}"]').closest('.experience-drawer').open && document.getElementById('work-panel-${i}').textContent.trim().length>0`), `Experience drawer ${i+1}`);
}
assert(await evaluate("document.querySelector('.experience-drawer[open] .company-line strong').textContent==='Corvid Technologies' && document.getElementById('map-location').textContent==='Corvid Technologies' || document.getElementById('map-location').textContent==='Washington, DC'"), 'Experience drawers and location fallback are present');
for(const [category,count] of [['ai',3],['immersive',2],['web',2],['all',6]]) {
 await evaluate(`document.querySelector('[data-filter="${category}"]').click()`);
 await sleep(600);
 assert(await evaluate(`document.querySelectorAll('.project-card:not([hidden])').length===${count}`), `${category} project filter`);
}
await evaluate("document.querySelector('.project-body').scrollIntoView({behavior:'instant',block:'center'})");await sleep(200);
assert(await evaluate("!document.getElementById('project-dialog') && document.querySelectorAll('.project-link').length===6"), 'View project replaces modal actions');
await evaluate("document.querySelector('.read-more:not([hidden])').click()");await sleep(350);
assert(await evaluate("document.querySelector('.read-more[aria-expanded=true]') && document.querySelector('.project-description.is-expanded').clientHeight > parseFloat(getComputedStyle(document.querySelector('.project-description.is-expanded')).lineHeight)*3"), 'Read more expands overflowing text');
await evaluate("document.querySelector('.read-more[aria-expanded=true]').click()");await sleep(350);
assert(await evaluate("!document.querySelector('.project-description.is-expanded')"), 'Read less collapses text');
await evaluate("document.querySelector('.read-more:not([hidden])').click();document.querySelector('.section-heading').click()");
assert(await evaluate("!document.querySelector('.project-description.is-expanded')"), 'Outside click collapses text');
await evaluate("document.querySelector('.read-more:not([hidden])').click();window.scrollTo({top:0,behavior:'instant'})");await sleep(450);
assert(await evaluate("!document.querySelector('.project-description.is-expanded')"), 'Scrolling away collapses text');
assert(await evaluate("document.querySelector('.technology-cube img') && document.querySelector('.theme-icon svg, .theme-icon').querySelector('svg')===null"), 'Cube restored and monochrome theme icon displayed');
assert(await evaluate("getComputedStyle(document.querySelector('.projects-grid')).gridTemplateColumns.split(' ').length===3"), 'Three project columns on desktop');
assert(await evaluate("document.getElementById('work-panel-0').textContent.includes('June 2026') && document.querySelector('#career-summary').textContent.includes('Corvid')"), 'Updated career summary and Palantir');
assert(await evaluate("['.work-choice','.social-links a','.contact-form input'].every(s=>getComputedStyle(document.querySelector(s)).boxShadow==='none')"), 'Inset shadows removed from secondary controls');
await evaluate("document.querySelector('.project-card').scrollIntoView({behavior:'instant',block:'start'})");await sleep(150);
const tiltBounds=await evaluate("JSON.parse(JSON.stringify(document.querySelector('.project-card').getBoundingClientRect()))");
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:tiltBounds.x+30,y:tiltBounds.y+35});await sleep(500);
assert(await evaluate("parseFloat(document.querySelector('.project-card').style.getPropertyValue('--tilt-x'))>0 && parseFloat(document.querySelector('.project-card').style.getPropertyValue('--tilt-y'))<0"), 'Top-left corner tilts away from pointer');
// Reveal, rapid filtering, and mouse-following light.
await evaluate("document.querySelector('.project-card').scrollIntoView({behavior:'instant',block:'center'})");await sleep(750);
assert(await evaluate("document.querySelector('.project-card').classList.contains('is-revealed')"), 'Project reveals on scroll');
await evaluate("document.querySelector('.project-body').scrollIntoView({behavior:'instant',block:'center'})");await sleep(100);
const cardBounds=await evaluate("JSON.parse(JSON.stringify(document.querySelector('.project-body').getBoundingClientRect()))");
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:cardBounds.x+100,y:Math.max(100,cardBounds.y+100)});await sleep(100);
assert(await evaluate("document.querySelector('.project-body').classList.contains('is-lit')"), 'Pointer highlight follows card');
await evaluate("document.querySelector('.project-image').scrollIntoView({behavior:'instant',block:'center'})");await sleep(100);
const imageBounds=await evaluate("JSON.parse(JSON.stringify(document.querySelector('.project-image').getBoundingClientRect()))");
await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:imageBounds.x+50,y:imageBounds.y+50});await sleep(100);
assert(await evaluate("!document.querySelector('.project-body').classList.contains('is-lit')"), 'Image hover does not trigger shine');

await evaluate("['ai','web','immersive','all'].forEach((category,i)=>setTimeout(()=>document.querySelector('[data-filter='+category+']').click(),i*50))");await evaluate("new Promise(resolve => {const end=performance.now()+4000; const poll=()=>{if(document.querySelector('.projects-grid').getAttribute('aria-busy')==='false' && document.querySelector('[data-filter=all]').getAttribute('aria-pressed')==='true' || performance.now()>end)resolve();else setTimeout(poll,50)};setTimeout(poll,250)})");
assert(await evaluate("document.querySelectorAll('.project-card:not([hidden])').length===6 && document.querySelector('.projects-grid').getAttribute('aria-busy')==='false'"), 'Rapid filtering settles on latest category');
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await evaluate("document.querySelector('[data-filter=ai]').click()");await sleep(50);
assert(await evaluate("document.querySelectorAll('.project-card:not([hidden])').length===3 && document.querySelector('.projects-grid').getAttribute('aria-busy')==='false'"), 'Reduced-motion filtering completes immediately');
await evaluate("document.querySelector('[data-filter=all]').click()");
await send('Emulation.setEmulatedMedia',{features:[]});
// Intercept delivery in the page: these checks never contact EmailJS.
await evaluate(`window.__sent=[];window.fetch=async (url,options)=>{window.__sent.push({url,fields:Object.fromEntries(options.body)});return {ok:true}};
document.getElementById('contact-name').value='Local QA';document.getElementById('contact-email').value='qa@example.com';document.getElementById('contact-message').value='This is an intercepted local test, not a real email.';document.getElementById('contact-form').requestSubmit();`);
await sleep(100);
assert(await evaluate("window.__sent.length===1 && window.__sent[0].fields.name==='Local QA' && document.getElementById('contact-status').textContent.includes('Message sent')"), 'Contact success (mocked, no mail sent)');
await evaluate(`window.fetch=async()=>({ok:false});document.getElementById('contact-name').value='Local QA';document.getElementById('contact-email').value='qa@example.com';document.getElementById('contact-message').value='Keep this text when sending fails.';document.getElementById('contact-form').requestSubmit();`);await sleep(100);
assert(await evaluate("document.getElementById('contact-status').classList.contains('is-error') && document.getElementById('contact-message').value==='Keep this text when sending fails.' && !document.getElementById('contact-submit').disabled"), 'Contact failure keeps message and allows retry');
await evaluate("document.getElementById('contact-email').value='invalid'");
assert(await evaluate("!document.getElementById('contact-form').checkValidity()"), 'Native email validation');
await evaluate("document.querySelector('.theme-toggle').click()");
assert(await evaluate("document.documentElement.classList.contains('light-theme') && localStorage.getItem('theme')==='light'"), 'Light theme and preference storage');
await evaluate("document.querySelector('.theme-toggle').click()");
for (const width of [1440,1120,800,390,320]) {
 await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile:width<741}); await sleep(150);
 assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'), `No overflow at ${width}px`);
 for(const name of ['introduction','about','passions','hobbies']) {
  await evaluate(`document.getElementById('tab-${name}').click()`);
  assert(await evaluate("(()=>{const r=document.querySelector('.helmet-stage').getBoundingClientRect();return Math.abs(r.width-r.height)<1})()"), `Square model ${width}px / ${name}`);
  if(width>1100) assert(await evaluate("(()=>{const a=document.querySelector('.tabs').getBoundingClientRect(),b=document.querySelector('.helmet-stage').getBoundingClientRect();return Math.abs(a.bottom-b.bottom)<2})()"), 'About alignment preserved');
 }
}
await evaluate("document.querySelector('.menu-toggle').click()");
assert(await evaluate("document.querySelector('.main-nav').classList.contains('is-open')"), 'Mobile menu opens');
await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
assert(await evaluate("!document.querySelector('.main-nav').classList.contains('is-open')"), 'Escape closes mobile menu');
await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
for(const section of ['work','projects','contact']) {
 await evaluate(`document.getElementById('${section}').scrollIntoView({behavior:'instant'})`);await sleep(400);
 assert(await evaluate(`document.querySelector('#main-nav a[href="#${section}"]').hasAttribute('aria-current')`), `${section} active navigation`);
 fs.writeFileSync(`/tmp/portfolio-migration-${section}.png`,Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
}
assert(await evaluate("document.querySelector('.site-header').getBoundingClientRect().top===0"), 'Sticky header pinned');
assert(errors.length===0, `No browser errors: ${errors.join(', ')}`);
await send('Emulation.setScriptExecutionDisabled',{value:true});
await send('Page.reload');await sleep(500);
assert(await evaluate("document.querySelectorAll('.work-detail:not([hidden])').length===5 && document.querySelectorAll('.project-card').length===6"), 'Work and projects readable without JavaScript');
await send('Emulation.setScriptExecutionDisabled',{value:false});
await send('Browser.close'); ws.close();
