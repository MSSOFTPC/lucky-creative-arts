import { mountIndiaMaps } from './india-map.js';

// ==========================================================================
// Lucky Creative Arts — Lenis Smooth Scroll, Anime.js, Swiper & Interactions
// ==========================================================================

mountIndiaMaps();

const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Lenis Smooth Inertia Scroll (matching humourme.in)
if (window.Lenis && !prefersReducedMotion) {
  const lenis = new window.Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.8,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (id && id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -76 });
        }
      }
    });
  });
}

// 2. Fast Page-Load Curtain + Anime.js Kinetic Hero & Scroll-Triggered Effects
const curtain = document.getElementById('page-curtain');
if (window.anime && !prefersReducedMotion) {
  const tl = window.anime.timeline({ loop: false });

  if (curtain) {
    tl.add({
      targets: curtain,
      translateY: ['0%', '-100%'],
      easing: 'easeInOutExpo',
      duration: 620,
      delay: 140,
      complete: () => {
        curtain.style.display = 'none';
      },
    });
  }

  // Exact humourme.in style cycling hero headline timeline
  function switchHeroHeadline() {
    const headlines = Array.from(document.querySelectorAll('.headline_text'));
    if (headlines.length < 2) return;
    const currentIdx = headlines.findIndex((h) => h.classList.contains('active'));
    const nextIdx = (currentIdx + 1) % headlines.length;
    if (currentIdx >= 0) headlines[currentIdx].classList.remove('active');
    headlines[nextIdx].classList.add('active');
  }

  function runHeadlineCycle() {
    const active = document.querySelector('.headline_text.active');
    if (!active) return;
    window.anime
      .timeline({ loop: false })
      .add({
        targets: '.headline_text.active',
        opacity: [0, 1],
        translateY: [38, 0],
        easing: 'easeOutExpo',
        duration: 1100,
        delay: 150,
      })
      .add({
        targets: '.headline_text.active',
        opacity: [1, 0],
        translateY: [0, -14],
        easing: 'easeInExpo',
        duration: 850,
        delay: 1400,
        complete: () => {
          switchHeroHeadline();
          runHeadlineCycle();
        },
      });
  }

  if (document.querySelector('.headline_text.active')) {
    setTimeout(runHeadlineCycle, curtain ? 450 : 100);
    tl.add({
      targets: '.anime-fade',
      translateY: [22, 0],
      opacity: [0, 1],
      easing: 'easeOutExpo',
      duration: 620,
      delay: (el, i) => 75 * i,
      offset: curtain ? '-=260' : 0,
    });
  }

  // Scroll-triggered reveals for headings, cards, and graph bars
  const scrollTargets = document.querySelectorAll(
    '.reveal-up, .service-card, .infra-card, .team-card, .blog-card, .photo-tile, .graph-card'
  );
  scrollTargets.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(26px)';
  });

  const scrollObs = new IntersectionObserver(
    (entries, obs) => {
      const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (visible.length === 0) return;
      visible.forEach((el) => obs.unobserve(el));

      window.anime({
        targets: visible,
        translateY: [26, 0],
        opacity: [0, 1],
        easing: 'easeOutExpo',
        duration: 650,
        delay: (el, i) => Math.min(i * 65, 320),
      });
    },
    { threshold: 0.1 }
  );
  scrollTargets.forEach((el) => scrollObs.observe(el));
} else if (curtain) {
  curtain.style.display = 'none';
}

// Animate graph bars when scrolled into view
const barFills = document.querySelectorAll('.bar-fill');
if (barFills.length > 0) {
  if (prefersReducedMotion) {
    barFills.forEach((b) => b.classList.add('is-animated'));
  } else {
    const barObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-animated');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );
    barFills.forEach((b) => barObs.observe(b));
  }
}

// 3. Swiper Carousels (Clients, Featured Reels, Testimonials)
if (window.Swiper) {
  if (document.querySelector('.clients-swiper')) {
    new window.Swiper('.clients-swiper', {
      slidesPerView: 2.2,
      spaceBetween: 14,
      loop: true,
      speed: 2400,
      autoplay: prefersReducedMotion ? false : { delay: 1400, disableOnInteraction: false },
      navigation: { nextEl: '.clients-next', prevEl: '.clients-prev' },
      breakpoints: {
        520: { slidesPerView: 3.5 },
        768: { slidesPerView: 5 },
        1100: { slidesPerView: 7 },
      },
    });
  }

  if (document.querySelector('.reels-swiper')) {
    new window.Swiper('.reels-swiper', {
      slidesPerView: 1.15,
      spaceBetween: 18,
      loop: true,
      navigation: { nextEl: '.reels-next', prevEl: '.reels-prev' },
      breakpoints: {
        640: { slidesPerView: 2.1 },
        1024: { slidesPerView: 3.2 },
      },
    });
  }

  if (document.querySelector('.testimonials-swiper')) {
    new window.Swiper('.testimonials-swiper', {
      slidesPerView: 1,
      spaceBetween: 20,
      loop: true,
      navigation: { nextEl: '.testi-next', prevEl: '.testi-prev' },
      breakpoints: {
        768: { slidesPerView: 2 },
        1080: { slidesPerView: 3 },
      },
    });
  }
}

// 4. Popover Polyfill (Conditional Feature Detection)
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

// 5. Responsive Navbar (Intrinsic Row Measurement with ResizeObserver)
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
  header.classList.add('is-measuring', 'is-wide');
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

// 6. Scroll Progress Fallback
if (!CSS.supports('animation-timeline', 'scroll()') && !prefersReducedMotion) {
  const progress = document.getElementById('scroll-progress');
  window.addEventListener(
    'scroll',
    () => {
      if (!progress) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? window.scrollY / scrollable : 0;
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, pct))})`;
    },
    { passive: true }
  );
}

// 7. Animated Counters
if (!prefersReducedMotion) {
  const counters = document.querySelectorAll('.count-up');
  const countObs = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        const target = Number(el.dataset.target || 0);
        const start = performance.now();
        const dur = 650;
        function tick(now) {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = String(Math.round(target * eased));
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      }
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => countObs.observe(c));
}

// 8. Services Image-Card Grid Filtering & Brief Pre-selection
const filterButtons = document.querySelectorAll('#services .filter-chip[data-filter]');
const serviceCards = Array.from(document.querySelectorAll('#services-grid .service-card'));
const serviceSelect = document.getElementById('service-select');

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    serviceCards.forEach((card) => {
      card.hidden = !(filter === 'all' || card.dataset.category === filter);
    });
  });
});

if (serviceSelect) {
  document.querySelectorAll('.service-brief-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetService = btn.dataset.service;
      if (!targetService) return;
      const matchOption = Array.from(serviceSelect.options).find((opt) => opt.value === targetService);
      if (matchOption) serviceSelect.value = targetService;
    });
  });
}

// 9. FAQ Expand All / Collapse All
const faqToggleAll = document.querySelector('[command="--toggle-all"]');
const faqAccordion = document.getElementById('faq-accordion');

function toggleAllFaqs(button, container) {
  if (!button || !container) return;
  const expand = button.getAttribute('aria-expanded') !== 'true';
  for (const details of container.querySelectorAll(':scope > details')) {
    details.open = expand;
  }
  button.setAttribute('aria-expanded', String(expand));
}

if (Object.hasOwn(HTMLButtonElement.prototype, 'commandForElement')) {
  document.addEventListener('command', (event) => {
    if (event.command === '--toggle-all') toggleAllFaqs(event.source, event.target);
  }, { capture: true });
} else if (faqToggleAll && faqAccordion) {
  faqToggleAll.addEventListener('click', () => toggleAllFaqs(faqToggleAll, faqAccordion));
}

document.addEventListener('toggle', (event) => {
  if (!event.target.matches('#faq-accordion > details') || !faqToggleAll || !faqAccordion) return;
  const items = faqAccordion.querySelectorAll(':scope > details');
  faqToggleAll.setAttribute('aria-expanded', String(Array.prototype.every.call(items, (d) => d.open)));
}, { capture: true });

// 10. Accessible Project Brief Form Validation
const form = document.getElementById('brief-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

if (form) {
  const fields = Array.from(form.querySelectorAll('input[required], select[required], textarea[required]'));

  function getErrorMsg(control) {
    if (control.validity.valueMissing) {
      return control.tagName === 'SELECT' ? 'Please select a primary service.' : 'This field is required.';
    }
    if (control.validity.typeMismatch && control.type === 'email') {
      return 'Please enter a valid work email address.';
    }
    if (control.validity.tooShort) {
      return `Please share at least ${control.minLength} characters about your campaign.`;
    }
    return '';
  }

  function showError(control) {
    const errEl = document.getElementById(`err-${control.id.replace('service-select', 'service')}`);
    const msg = getErrorMsg(control);
    if (msg) {
      control.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = msg;
      return false;
    }
    control.removeAttribute('aria-invalid');
    if (errEl) errEl.textContent = '';
    return true;
  }

  fields.forEach((field) => {
    let touched = false;
    field.addEventListener('input', () => {
      touched = true;
      if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) showError(field);
    });
    field.addEventListener('blur', () => {
      if (touched || field.value.trim() !== '') showError(field);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    fields.forEach((field) => {
      if (!showError(field) && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    if (submitBtn) submitBtn.disabled = true;
    const data = new FormData(form);
    if (formStatus) {
      formStatus.textContent = `Thank you, ${data.get('full_name') || 'there'}! Your brief for ${data.get('service') || 'your campaign'} has been received. Our team at Lucky Creative Arts will connect with you shortly.`;
    }
    form.reset();
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
    if (submitBtn) setTimeout(() => { submitBtn.disabled = false; }, 1500);
  });
}

// 11. Blog Index Search & Category Filtering
const blogFilterBtns = document.querySelectorAll('.blog-filter-chip');
const blogCards = Array.from(document.querySelectorAll('#blog-grid .blog-card'));
const blogSearchForm = document.getElementById('blog-search-form');
const blogSearchInput = document.getElementById('blog-search');
const blogSearchStatus = document.getElementById('blog-search-status');

if (blogCards.length > 0) {
  let activeCategory = 'all';
  let activeQuery = '';

  function applyBlogFilters() {
    let visibleCount = 0;
    const q = activeQuery.trim().toLowerCase();
    blogCards.forEach((card) => {
      const catMatch = activeCategory === 'all' || card.dataset.category === activeCategory;
      const haystack = `${card.textContent} ${card.dataset.tags || ''} ${card.dataset.author || ''}`.toLowerCase();
      const show = catMatch && (!q || haystack.includes(q));
      card.hidden = !show;
      if (show) visibleCount += 1;
    });
    if (blogSearchStatus) {
      blogSearchStatus.textContent = q
        ? `Showing ${visibleCount} of ${blogCards.length} articles for "${activeQuery.trim()}"`
        : `Showing ${visibleCount} of ${blogCards.length} articles`;
    }
  }

  blogFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter || 'all';
      blogFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyBlogFilters();
    });
  });

  if (blogSearchInput) {
    blogSearchInput.addEventListener('input', () => {
      activeQuery = blogSearchInput.value;
      applyBlogFilters();
    });
  }
  if (blogSearchForm) {
    blogSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      activeQuery = blogSearchInput?.value || '';
      applyBlogFilters();
    });
  }
}

// 12. Tags Page Filtering
const tagFilterBtns = document.querySelectorAll('.tag-filter-btn');
const tagCards = Array.from(document.querySelectorAll('#tag-results-grid .blog-card'));
const tagStatus = document.getElementById('tag-filter-status');

if (tagCards.length > 0) {
  tagFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag || 'all';
      tagFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      let count = 0;
      tagCards.forEach((card) => {
        const tags = (card.dataset.tags || '').split(/\s+/);
        const show = tag === 'all' || tags.includes(tag);
        card.hidden = !show;
        if (show) count += 1;
      });
      if (tagStatus) {
        tagStatus.textContent = tag === 'all' ? `Showing ${count} articles` : `Showing ${count} article(s) tagged #${tag}`;
      }
    });
  });
}

// 13. Studio Showreel Modal
const showreelDialog = document.getElementById('showreel-dialog');
const showreelModalVideo = document.getElementById('showreel-modal-video');
document.querySelectorAll('#open-showreel-btn, #open-showreel-card-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!showreelDialog || !showreelModalVideo) return;
    showreelDialog.showModal();
    showreelModalVideo.play().catch(() => {});
  });
});
if (showreelDialog && showreelModalVideo) {
  showreelDialog.addEventListener('close', () => showreelModalVideo.pause());
  showreelDialog.addEventListener('click', (e) => { if (e.target === showreelDialog) showreelDialog.close(); });
}

// 14. Photo Lightbox Modal & Gallery Filtering
const photoFilterBtns = document.querySelectorAll('.photo-filter-chip');
const photoTiles = Array.from(document.querySelectorAll('.photo-tile'));
const photoDialog = document.getElementById('photo-dialog');
const photoDialogImg = document.getElementById('photo-dialog-img');
const photoDialogTitle = document.getElementById('photo-dialog-title');

photoFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter || 'all';
    photoFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    photoTiles.forEach((tile) => {
      tile.hidden = !(filter === 'all' || tile.dataset.category === filter);
    });
  });
});

if (photoDialog && photoDialogImg) {
  photoTiles.forEach((tile) => {
    const openTile = () => {
      const img = tile.querySelector('img');
      const title = tile.querySelector('figcaption span')?.textContent || 'Campaign Photo';
      if (!img) return;
      photoDialogImg.src = img.src;
      photoDialogImg.alt = img.alt;
      if (photoDialogTitle) photoDialogTitle.textContent = title;
      photoDialog.showModal();
    };
    tile.addEventListener('click', openTile);
    tile.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openTile();
      }
    });
  });
  photoDialog.addEventListener('click', (e) => { if (e.target === photoDialog) photoDialog.close(); });
}

// 15. YouTube Video Gallery Filtering & Modal Player
const videoFilterBtns = document.querySelectorAll('.video-filter-chip');
const videoCards = Array.from(document.querySelectorAll('#video-gallery-grid .video-card'));
const videoDialog = document.getElementById('video-dialog');
const videoDialogFrame = document.getElementById('video-dialog-frame');
const videoDialogTitle = document.getElementById('video-dialog-title');

videoFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter || 'all';
    videoFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    videoCards.forEach((card) => {
      card.hidden = !(filter === 'all' || card.dataset.category === filter);
    });
  });
});

if (videoDialog && videoDialogFrame) {
  document.querySelectorAll('.video-play-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      const vid = btn.dataset.ytId;
      const title = btn.dataset.ytTitle || 'YouTube Video';
      if (!vid) return;
      videoDialogFrame.src = `https://www.youtube.com/embed/${vid}?autoplay=1&rel=0`;
      if (videoDialogTitle) videoDialogTitle.textContent = title;
      videoDialog.showModal();
    });
  });
  videoDialog.addEventListener('close', () => { videoDialogFrame.src = ''; });
  videoDialog.addEventListener('click', (e) => { if (e.target === videoDialog) videoDialog.close(); });
}

// 16. Footer Year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
