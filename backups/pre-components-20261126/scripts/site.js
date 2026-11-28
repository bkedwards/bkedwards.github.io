(() => {
  'use strict';
  document.querySelectorAll('.js-only').forEach(element => { element.hidden = false; });

  // Work: keep all source content in HTML; selection enhances it into a compact panel.
  const workChoices = [...document.querySelectorAll('[data-work]')];
  const workPanels = [...document.querySelectorAll('.work-detail')];
  function selectWork(index) {
    workChoices.forEach((choice, i) => choice.setAttribute('aria-pressed', String(i === index)));
    workPanels.forEach((panel, i) => { panel.hidden = i !== index; });
    const panel = workPanels[index];
    document.getElementById('map-location').textContent = panel.dataset.location;
    document.getElementById('map-coordinates').textContent = panel.dataset.coordinates;
    document.querySelectorAll('[data-point]').forEach(point => point.classList.toggle('is-active', point.dataset.point === panel.dataset.mapPoint));
  }
  workChoices.forEach((choice, index) => {
    choice.addEventListener('click', () => selectWork(index));
    choice.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % workChoices.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + workChoices.length) % workChoices.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = workChoices.length - 1;
      if (next === undefined) return;
      event.preventDefault(); selectWork(next); workChoices[next].focus();
    });
  });
  selectWork(0);

  const cards = [...document.querySelectorAll('.project-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  filters.forEach(button => button.addEventListener('click', () => {
    let count = 0;
    cards.forEach(card => {
      const show = button.dataset.filter === 'all' || card.dataset.category.split(' ').includes(button.dataset.filter);
      card.hidden = !show;
      if (show) count++;
    });
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    document.getElementById('project-count').textContent = `${count} project${count === 1 ? '' : 's'}`;
  }));
  const dialog = document.getElementById('project-dialog');
  document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
    const card = button.closest('.project-card');
    document.getElementById('project-dialog-title').textContent = card.querySelector('h3').textContent;
    document.getElementById('project-dialog-category').textContent = card.querySelector('.project-category').textContent;
    const content = document.getElementById('project-dialog-content');
    content.replaceChildren(...['.project-image', '.project-description', '.skill-tags', '.project-link'].map(selector => card.querySelector(selector).cloneNode(true)));
    dialog.showModal();
  }));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
  });
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });

  // Preserve the original public EmailJS configuration; no SDK or request until submit.
  const emailConfig = { service_id: 'service_4wl205l', template_id: 'template_g2rnp8p', user_id: 'SQCU20t7kVZpEjRV-' };
  const form = document.getElementById('contact-form');
  const submit = document.getElementById('contact-submit');
  const formStatus = document.getElementById('contact-status');
  submit.disabled = false;
  let sending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || !form.reportValidity()) return;
    if (form.elements.website.value) return;
    sending = true; submit.disabled = true; submit.textContent = 'Sending…';
    formStatus.textContent = ''; formStatus.className = '';
    const body = new FormData();
    for (const key of ['name', 'email', 'message']) body.append(key, form.elements[key].value.trim());
    for (const [key, value] of Object.entries(emailConfig)) body.append(key, value);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send-form', { method: 'POST', body, signal: controller.signal });
      if (!response.ok) throw new Error('Delivery failed');
      formStatus.textContent = 'Message sent. Thanks for reaching out!';
      formStatus.className = 'is-success'; form.reset();
    } catch (error) {
      formStatus.textContent = error.name === 'AbortError'
        ? 'Delivery could not be confirmed. Please wait before retrying, or connect on LinkedIn.'
        : 'Your message could not be sent. Your text is still here — try again or connect on LinkedIn.';
      formStatus.className = 'is-error';
    } finally {
      clearTimeout(timeout); sending = false; submit.disabled = false; submit.textContent = 'Send message';
    }
  });

  const themeButton = document.querySelector('.theme-toggle');
  function updateThemeLabel() {
    const light = document.documentElement.classList.contains('light-theme');
    themeButton.setAttribute('aria-pressed', String(light));
    themeButton.textContent = light ? 'Dark theme' : 'Light theme';
  }
  themeButton.addEventListener('click', () => {
    const light = document.documentElement.classList.toggle('light-theme');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch { /* Theme still works without persistence. */ }
    updateThemeLabel(); window.dispatchEvent(new Event('portfolio:theme'));
  });
  updateThemeLabel();

  const navLinks = [...document.querySelectorAll('#main-nav a')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));
  let navFrame = 0;
  function updateNavigation() {
    navFrame = 0;
    let active = 0;
    sections.forEach((section, index) => { if (section.getBoundingClientRect().top <= 150) active = index; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) active = sections.length - 1;
    navLinks.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => { if (!navFrame) navFrame = requestAnimationFrame(updateNavigation); }, { passive: true });
  window.addEventListener('resize', updateNavigation);
  window.addEventListener('pageshow', updateNavigation);
  updateNavigation();
  document.addEventListener('keydown', event => {
    const menu = document.getElementById('main-nav');
    if (event.key === 'Escape' && menu.classList.contains('is-open')) {
      menu.classList.remove('is-open');
      const toggle = document.querySelector('.menu-toggle');
      toggle.setAttribute('aria-expanded', 'false'); toggle.focus();
    }
  });
  const cube = document.querySelector('.technology-stage');
  new IntersectionObserver(([entry]) => cube.classList.toggle('is-visible', entry.isIntersecting)).observe(cube);
})();
