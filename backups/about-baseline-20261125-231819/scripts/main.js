const tabs = [...document.querySelectorAll('[role="tab"]')];
const topics = ['01 / Introduction', '02 / About', '03 / Passions', '04 / Hobbies'];
const captions = ['Build with purpose. Change what’s possible.', 'Technical foundations. Human impact.', 'Space. Edge. Cloud. A better world.', 'Hockey. Leadership. Everything in between.'];
const editions = ['The bigger picture', 'The Carolina chapter', 'The creative process', 'The off-ice edit'];

function selectTab(tab) {
  tabs.forEach((item, index) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    if (selected) {
      document.getElementById('figure-topic').textContent = topics[index];
      document.getElementById('figure-caption').textContent = captions[index];
      document.querySelector('.figure-heading span:last-child').textContent = editions[index];
      window.dispatchEvent(new CustomEvent('portfolio:panel', { detail: { index } }));
    }
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.getElementById('main-nav');
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(expanded));
  navigation.classList.toggle('is-open', expanded);
});
navigation.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
});

// Replace these scaffold messages with project cards and your preferred contact link.
const dialogContent = {
  projects: { title: 'Projects', description: 'A space for what’s next. Project details will be added here soon.' },
  contact: { title: 'Let’s talk.', description: 'Contact details are coming soon. Add your email address or preferred social profile here to connect.' },
};
const dialog = document.getElementById('info-dialog');
document.querySelectorAll('[data-dialog]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const content = dialogContent[link.dataset.dialog];
    document.getElementById('dialog-title').textContent = content.title;
    document.getElementById('dialog-description').textContent = content.description;
    dialog.showModal();
  });
});
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

// A reserved header shell and separate thresholds prevent scroll-position jitter.
const header = document.querySelector('.site-header');
let headerFrame = 0;
function updateHeader() {
  headerFrame = 0;
  const compact = header.classList.contains('is-compact');
  header.classList.toggle('is-compact', compact ? window.scrollY > 8 : window.scrollY > 32);
}
window.addEventListener('scroll', () => {
  if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader);
}, { passive: true });
window.addEventListener('pageshow', updateHeader);
updateHeader();
