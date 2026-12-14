// ==========================================================================
// Lucky Creative Arts — Kinetic Interactions, Preview Switcher & Navigation
// ==========================================================================

// 1. Popover Polyfill (Conditional Feature Detection)
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js');
}

// 2. Responsive Navbar (Intrinsic Row Measurement with ResizeObserver)
const header = document.getElementById('site-header');
const headerInner = header?.querySelector('.header-inner');
const siteMenu = document.getElementById('site-menu');
let lastMeasuredWidth = 0;

function updateNavLayout() {
  if (!header || !headerInner || !siteMenu) return;

  const currentWidth = header.clientWidth;
  const wasWide = header.classList.contains('is-wide');
  if (!wasWide && currentWidth <= lastMeasuredWidth) {
    return;
  }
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
    if (wasOpen && typeof siteMenu.showPopover === 'function') {
      siteMenu.showPopover();
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove('is-measuring');
  });
}

if (header && headerInner && siteMenu) {
  const navObserver = new ResizeObserver(() => updateNavLayout());
  navObserver.observe(header);
  navObserver.observe(siteMenu);
  updateNavLayout();

  siteMenu.addEventListener('click', (e) => {
    if (
      !header.classList.contains('is-wide') &&
      e.target.closest('a') &&
      typeof siteMenu.hidePopover === 'function'
    ) {
      siteMenu.hidePopover();
    }
  });
}

window.addEventListener(
  'scroll',
  () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  },
  { passive: true }
);

// 3. Scroll Progress Fallback for browsers without animation-timeline: scroll()
if (
  !CSS.supports('animation-timeline', 'scroll()') &&
  matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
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

// 4. Scroll-Reveal Fallback (IntersectionObserver) for browsers without view()
if (
  !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
  matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.scroll-reveal').forEach((el) => revealObserver.observe(el));
}

// 5. Fast Animated Counters on Hero Strip
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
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
    { threshold: 0.5 }
  );
  counters.forEach((c) => countObs.observe(c));
}

// 6. Magnetic Hover Micro-Motion on Primary Hero Button
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

// 7. Accessible Ticker & Logo Carousel Pause / Play Controls (WCAG 2.2.2)
function bindMarqueeToggle(btnId, trackId) {
  const btn = document.getElementById(btnId);
  const track = document.getElementById(trackId);
  if (!btn || !track) return;
  const pauseLabel = btn.querySelector('.pause-label');
  const playLabel = btn.querySelector('.play-label');
  btn.addEventListener('click', () => {
    const paused = track.classList.toggle('is-paused');
    if (pauseLabel && playLabel) {
      pauseLabel.hidden = paused;
      playLabel.hidden = !paused;
    }
  });
}

bindMarqueeToggle('ticker-toggle', 'ticker-track');
bindMarqueeToggle('logo-carousel-toggle', 'logo-carousel-track');

// 8. Interactive Split Services Showcase (Filter + Live Preview Switcher)
const filterButtons = document.querySelectorAll('.filter-chip');
const serviceRows = Array.from(document.querySelectorAll('#services-grid .service-row'));
const previewImg = document.getElementById('preview-img');
const previewTag = document.getElementById('preview-tag');
const previewTitle = document.getElementById('preview-title');
const previewDeliverables = document.getElementById('preview-deliverables');
const previewCta = document.getElementById('preview-cta');
const serviceSelect = document.getElementById('service-select');

function selectServiceRow(row) {
  if (!row) return;
  serviceRows.forEach((r) => r.classList.toggle('is-selected', r === row));

  const title = row.querySelector('.row-title')?.textContent?.trim() || '';
  const imgSrc = row.dataset.img;
  const tag = row.dataset.tag || '';
  const deliverables = row.dataset.deliverables || '';

  if (previewTitle) previewTitle.textContent = title;
  if (previewTag) previewTag.textContent = tag;
  if (previewDeliverables) previewDeliverables.textContent = deliverables;

  if (previewImg && imgSrc && !previewImg.getAttribute('src')?.endsWith(imgSrc)) {
    previewImg.classList.add('is-swapping');
    setTimeout(() => {
      previewImg.src = imgSrc;
      previewImg.alt = `${title} preview`;
      previewImg.classList.remove('is-swapping');
    }, 110);
  }
}

serviceRows.forEach((row) => {
  row.addEventListener('mouseenter', () => selectServiceRow(row));
  row.addEventListener('focus', () => selectServiceRow(row));
  row.addEventListener('click', () => selectServiceRow(row));
});

if (previewCta && serviceSelect) {
  previewCta.addEventListener('click', () => {
    const activeTitle = previewTitle?.textContent?.trim();
    if (!activeTitle) return;
    const matchOption = Array.from(serviceSelect.options).find((opt) => opt.value === activeTitle);
    if (matchOption) {
      serviceSelect.value = activeTitle;
    }
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

    let firstVisible = null;
    serviceRows.forEach((row) => {
      const match = filter === 'all' || row.dataset.category === filter;
      row.hidden = !match;
      if (match && !firstVisible) firstVisible = row;
    });

    if (firstVisible) {
      selectServiceRow(firstVisible);
    }
  });
});

// 9. FAQ Expand All / Collapse All (Invoker Command + Click Fallback)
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
  document.addEventListener(
    'command',
    (event) => {
      if (event.command !== '--toggle-all') return;
      toggleAllFaqs(event.source, event.target);
    },
    { capture: true }
  );
} else if (faqToggleAll && faqAccordion) {
  faqToggleAll.addEventListener('click', () => toggleAllFaqs(faqToggleAll, faqAccordion));
}

document.addEventListener(
  'toggle',
  (event) => {
    if (!event.target.matches('#faq-accordion > details') || !faqToggleAll || !faqAccordion) return;
    const items = faqAccordion.querySelectorAll(':scope > details');
    const allOpen = Array.prototype.every.call(items, (d) => d.open);
    faqToggleAll.setAttribute('aria-expanded', String(allOpen));
  },
  { capture: true }
);

// 10. Accessible Project Brief Form Validation
const form = document.getElementById('brief-form');
const formStatus = document.getElementById('form-status');
const submitBtn = document.getElementById('submit-btn');

if (form) {
  const fields = Array.from(form.querySelectorAll('input[required], select[required], textarea[required]'));

  function getErrorMsg(control) {
    if (control.validity.valueMissing) {
      if (control.tagName === 'SELECT') return 'Please select a primary service.';
      return 'This field is required.';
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
      if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
        showError(field);
      }
    });
    field.addEventListener('blur', () => {
      if (touched || field.value.trim() !== '') {
        showError(field);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;

    fields.forEach((field) => {
      const valid = showError(field);
      if (!valid && !firstInvalid) {
        firstInvalid = field;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    const data = new FormData(form);
    const name = data.get('full_name') || 'there';
    const service = data.get('service') || 'your campaign';

    if (formStatus) {
      formStatus.textContent = `Thank you, ${name}! Your brief for ${service} has been received. Our team at Lucky Creative Arts will connect with you shortly.`;
    }
    form.reset();
    fields.forEach((f) => f.removeAttribute('aria-invalid'));
    if (submitBtn) {
      setTimeout(() => {
        submitBtn.disabled = false;
      }, 1500);
    }
  });
}

// 11. Blog Index Search, Category Filtering & URL Deep-Linking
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
      const qMatch = !q || haystack.includes(q);
      const show = catMatch && qMatch;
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

  const params = new URLSearchParams(window.location.search);
  const urlCat = params.get('category');
  const urlQ = params.get('q');
  if (urlCat) {
    const targetBtn = Array.from(blogFilterBtns).find((b) => b.dataset.filter === urlCat);
    if (targetBtn) {
      activeCategory = urlCat;
      blogFilterBtns.forEach((b) => b.classList.toggle('is-active', b === targetBtn));
    }
  }
  if (urlQ && blogSearchInput) {
    blogSearchInput.value = urlQ;
    activeQuery = urlQ;
  }
  if (urlCat || urlQ) applyBlogFilters();
}

// 12. Tags Page Filtering
const tagFilterBtns = document.querySelectorAll('.tag-filter-btn');
const tagCards = Array.from(document.querySelectorAll('#tag-results-grid .blog-card'));
const tagStatus = document.getElementById('tag-filter-status');

if (tagCards.length > 0) {
  function applyTagFilter(tag) {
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
  }

  tagFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag || 'all';
      tagFilterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyTagFilter(tag);
    });
  });
}

// 13. Hero Showreel Video Controls
const heroVideo = document.getElementById('hero-showreel');
const heroPlayBtn = document.getElementById('hero-video-toggle');
const heroMuteBtn = document.getElementById('hero-mute-toggle');

if (heroVideo && heroPlayBtn) {
  heroPlayBtn.addEventListener('click', () => {
    if (heroVideo.paused) {
      heroVideo.play();
      heroPlayBtn.textContent = 'Pause Reel';
    } else {
      heroVideo.pause();
      heroPlayBtn.textContent = 'Play Reel';
    }
  });
}

if (heroVideo && heroMuteBtn) {
  heroMuteBtn.addEventListener('click', () => {
    heroVideo.muted = !heroVideo.muted;
    heroMuteBtn.textContent = heroVideo.muted ? 'Unmute' : 'Mute';
  });
}

// 14. Image Gallery Filtering & Native <dialog> Lightbox
const photoFilterBtns = document.querySelectorAll('.photo-filter-chip');
const photoTiles = Array.from(document.querySelectorAll('#photo-gallery-grid .photo-tile'));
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
    tile.addEventListener('click', () => {
      const img = tile.querySelector('img');
      const title = tile.querySelector('figcaption span')?.textContent || 'Campaign Photo';
      if (!img) return;
      photoDialogImg.src = img.src;
      photoDialogImg.alt = img.alt;
      if (photoDialogTitle) photoDialogTitle.textContent = title;
      photoDialog.showModal();
    });
  });

  photoDialog.addEventListener('click', (e) => {
    if (e.target === photoDialog) photoDialog.close();
  });
}

// 15. YouTube Video Gallery Filtering & Native <dialog> Player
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

  videoDialog.addEventListener('close', () => {
    videoDialogFrame.src = '';
  });

  videoDialog.addEventListener('click', (e) => {
    if (e.target === videoDialog) videoDialog.close();
  });
}

// 16. Footer Year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
