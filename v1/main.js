if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}
const header = document.getElementById('site-header');
const headerInner = header?.querySelector('.header-inner');
const siteMenu = document.getElementById('site-menu');
let lastMeasuredWidth = 0;

function updateNavLayout() {
  if (!header || !headerInner || !siteMenu) return;
  const currentWidth = header.clientWidth;
  const wasWide = header.classList.contains('is-wide');
  if (!wasWide && currentWidth <= lastMeasuredWidth) return;
  lastMeasuredWidth = currentWidth;
  const wasOpen = !wasWide && siteMenu.matches(':popover-open, .\\:popover-open');
  header.classList.add('is-measuring');
  header.classList.add('is-wide');
  siteMenu.removeAttribute('popover');
  const fits = headerInner.scrollWidth <= headerInner.clientWidth;
  if (fits) {
    header.classList.add('is-wide');
    siteMenu.removeAttribute('popover');
  } else {
    header.classList.remove('is-wide');
    siteMenu.setAttribute('popover', 'auto');
    if (wasOpen && typeof siteMenu.showPopover === 'function') siteMenu.showPopover();
  }
  requestAnimationFrame(() => header.classList.remove('is-measuring'));
}

if (header && headerInner && siteMenu) {
  const navObserver = new ResizeObserver(() => updateNavLayout());
  navObserver.observe(header);
  navObserver.observe(siteMenu);
  updateNavLayout();
  siteMenu.addEventListener('click', (e) => {
    if (!header.classList.contains('is-wide') && e.target.closest('a') && typeof siteMenu.hidePopover === 'function') {
      siteMenu.hidePopover();
    }
  });
}

const tickerBtn = document.getElementById('ticker-toggle');
const tickerTrack = document.getElementById('ticker-track');
if (tickerBtn && tickerTrack) {
  const pauseLabel = tickerBtn.querySelector('.pause-label');
  const playLabel = tickerBtn.querySelector('.play-label');
  tickerBtn.addEventListener('click', () => {
    const paused = tickerTrack.classList.toggle('is-paused');
    if (pauseLabel && playLabel) {
      pauseLabel.hidden = paused;
      playLabel.hidden = !paused;
    }
  });
}

const filterButtons = document.querySelectorAll('.filter-chip');
const serviceCards = document.querySelectorAll('#services-grid .service-card');
filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    serviceCards.forEach((card) => {
      card.hidden = !(filter === 'all' || card.dataset.category === filter);
    });
  });
});

const faqToggleAll = document.querySelector('[command="--toggle-all"]');
const faqAccordion = document.getElementById('faq-accordion');
function toggleAllFaqs(button, container) {
  if (!button || !container) return;
  const expand = button.getAttribute('aria-expanded') !== 'true';
  for (const details of container.querySelectorAll(':scope > details')) details.open = expand;
  button.setAttribute('aria-expanded', String(expand));
}
if (Object.hasOwn(HTMLButtonElement.prototype, 'commandForElement')) {
  document.addEventListener('command', (e) => { if (e.command === '--toggle-all') toggleAllFaqs(e.source, e.target); }, { capture: true });
} else if (faqToggleAll && faqAccordion) {
  faqToggleAll.addEventListener('click', () => toggleAllFaqs(faqToggleAll, faqAccordion));
}
document.addEventListener('toggle', (e) => {
  if (!e.target.matches('#faq-accordion > details') || !faqToggleAll || !faqAccordion) return;
  faqToggleAll.setAttribute('aria-expanded', String(Array.prototype.every.call(faqAccordion.querySelectorAll(':scope > details'), (d) => d.open)));
}, { capture: true });

const form = document.getElementById('brief-form');
const formStatus = document.getElementById('form-status');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (formStatus) formStatus.textContent = `Thank you, ${data.get('full_name') || 'there'}! Your brief has been received.`;
    form.reset();
  });
}
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
