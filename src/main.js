document.documentElement.classList.add('js');

// Theme
const themeToggle = document.querySelector('[data-theme-toggle]');
const themeLabel = document.querySelector('[data-theme-label]');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme, persist = false) {
  const normalized = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = normalized;
  document.documentElement.setAttribute('data-theme', normalized);
  if (themeLabel) themeLabel.textContent = normalized === 'dark' ? 'Dark' : 'Light';
  if (themeToggle) themeToggle.setAttribute('aria-pressed', String(normalized === 'dark'));
  if (themeMeta) themeMeta.setAttribute('content', normalized === 'dark' ? '#060606' : '#ffffff');
  if (persist) {
    try {
      window.localStorage?.setItem('su-theme', normalized);
    } catch {
      // Ignore storage errors in private/sandboxed contexts
    }
  }
}

const initialTheme = document.documentElement.getAttribute('data-theme') || document.documentElement.dataset.theme || 'light';
applyTheme(initialTheme, false);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });
}

// Mobile navigation
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
if (menuButton && navigation) {
  menuButton.hidden = false;
  const closeMenu = (restoreFocus = false) => {
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    if (restoreFocus && typeof menuButton.focus === 'function') menuButton.focus();
  };
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  });
  navigation.addEventListener('click', event => {
    if (event.target.closest && event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });
  if (window.matchMedia) {
    window.matchMedia('(min-width: 841px)').addEventListener('change', event => {
      if (event.matches) closeMenu();
    });
  }
}

// Project media
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.mini-gallery-bar').forEach(bar => {
  const frame = bar.closest('.work-card').querySelector('.work-media-frame');
  const choices = [...bar.querySelectorAll('[data-switch-media]')];
  const [previous, next] = bar.querySelectorAll('.media-step');
  let active = 0;

  // Fit complete labels around the selection. Narrow screens keep both arrows.
  function fit() {
    const widths = choices.map(button => button.offsetWidth);
    const available = bar.clientWidth - 8;
    const compact = available <= 190;
    const overflow = compact || widths.reduce((sum, width) => sum + width, 0) > available;
    previous.hidden = next.hidden = !overflow;
    let left = active, right = active;
    let remaining = compact ? 0 : available - (overflow ? 64 : 0) - widths[active];
    while (widths[left - 1] <= remaining || widths[right + 1] <= remaining) {
      if (widths[left - 1] <= remaining) remaining -= widths[--left];
      if (widths[right + 1] <= remaining) remaining -= widths[++right];
    }
    choices.forEach((button, index) => {
      button.classList.toggle('outside', index < left || index > right);
    });
  }

  function select(index) {
    active = (index + choices.length) % choices.length;
    const {mediaType, mediaSrc, mediaPoster, mediaCaption} = choices[active].dataset;
    choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    fit();

    const video = mediaType === 'video';
    const media = document.createElement(video ? 'video' : 'img');
    if (video) {
      media.muted = media.loop = media.playsInline = true;
      if (active === 0) media.setAttribute('data-preview', '');
      media.poster = mediaPoster;
      media.setAttribute('aria-label', mediaCaption);
    } else {
      media.className = 'work-image-preview';
      media.alt = mediaCaption;
    }
    media.src = mediaSrc;
    frame.firstElementChild.replaceWith(media);
    if (!reducedMotion.matches) {
      media.animate?.([{opacity: .45, transform: 'scale(1.07)'}, {opacity: 1, transform: 'scale(1)'}],
        {duration: 350, easing: 'ease-out'});
    }
    if (video) media.play?.().catch(() => {});
  }

  choices.forEach((button, i) => button.addEventListener('click', () => select(i)));
  previous.addEventListener('click', () => select(active - 1));
  next.addEventListener('click', () => select(active + 1));
  bar.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(active + (event.key === 'ArrowLeft' ? -1 : 1));
    choices[active].focus({preventScroll: true});
  });
  if ('ResizeObserver' in window) {
    new ResizeObserver(fit).observe(bar);
    document.fonts.ready.then(fit);
  }
});

document.querySelectorAll('[data-bibtex-toggle]').forEach(button => {
  button.addEventListener('click', () => {
    const panel = document.getElementById(button.dataset.bibtexToggle);
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
  });
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.querySelector('[data-close], [data-lightbox-close]').addEventListener('click', () => dialog.close());
});

document.querySelectorAll('[data-drawer-toggle]').forEach(button => {
  const panel = document.getElementById(button.dataset.drawerToggle);
  button.addEventListener('click', () => {
    panel.showModal();
    panel.scrollTop = 0;
    button.setAttribute('aria-expanded', 'true');
  });
  panel.addEventListener('close', () => {
    panel.querySelectorAll('video').forEach(video => video.pause());
    button.setAttribute('aria-expanded', 'false');
  });
});

const lightbox = document.getElementById('media-lightbox');
const photoStage = document.getElementById('lightbox-stage');
let photos = [], photoIndex = 0;
function showPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  const source = photos[photoIndex].dataset;
  const photo = document.createElement('img');
  photo.src = source.lightboxSrc;
  photo.alt = source.lightboxCaption;
  photoStage.replaceChildren(photo);
  document.getElementById('lightbox-caption').textContent = photo.alt;
  lightbox.querySelector('[data-position]').textContent = `${photoIndex + 1} / ${photos.length}`;
}
function openGallery(button) {
  const group = button.closest('.snapshots, .work-drawer, .paper');
  photos = [...group.querySelectorAll('[data-lightbox-src]')];
  lightbox.querySelector('.photo-nav').hidden = photos.length < 2;
  showPhoto(photos.indexOf(button));
  lightbox.showModal();
}
document.querySelectorAll('.work-drawer [data-lightbox-src], .paper [data-lightbox-src]').forEach(button => {
  button.addEventListener('click', () => openGallery(button));
});
lightbox.querySelector('[data-previous]').addEventListener('click', () => showPhoto(photoIndex - 1));
lightbox.querySelector('[data-next]').addEventListener('click', () => showPhoto(photoIndex + 1));
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});
function onSwipe(stage, move) {
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) {
      if (event.cancelable) event.preventDefault();
      move(-Math.sign(dx));
    }
    start = null;
  });
}
onSwipe(photoStage, step => showPhoto(photoIndex + step));

const portraits = document.querySelector('.portraits');
if (portraits) {
  const stack = portraits.querySelector('.snapshots');
  const cards = [...stack.querySelectorAll('button')];
  const caption = portraits.querySelector('figcaption span');
  let current = 0;
  function select(index) {
    current = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.dataset.slot = (i - current + cards.length) % cards.length;
      card.setAttribute('aria-label', (i === current ? 'Enlarge ' : 'Select ') + card.dataset.label);
    });
    caption.textContent = cards[current].dataset.label;
  }
  portraits.querySelector('[data-portrait-prev]').addEventListener('click', () => select(current - 1));
  portraits.querySelector('[data-portrait-next]').addEventListener('click', () => select(current + 1));
  portraits.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (stack.contains(event.target)) cards[current].focus({preventScroll: true});
  });
  onSwipe(stack, step => select(current + step));
  cards.forEach((card, index) => {
    card.addEventListener('click', () => {
      if (current === index) openGallery(card);
      else select(index);
    });
  });
  lightbox.addEventListener('close', () => {
    if (photos[0] !== cards[0]) return;
    select(photoIndex);
    cards[current].focus({preventScroll: true});
  });
}

// Copy citation reference
let toastTimer;
function notify(message) {
  const toast = document.querySelector('.toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3500);
}

document.querySelectorAll('.copy-reference').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(button.dataset.citation);
      notify('Reference copied.');
    } catch {
      const reference = document.querySelector('.reference-block p');
      if (reference && window.getSelection && document.createRange) {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(reference);
        selection.removeAllRanges();
        selection.addRange(range);
        if (typeof reference.scrollIntoView === 'function') {
          reference.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
      }
      notify('Select and copy the reference below.');
    }
  });
});

document.querySelectorAll('.views').forEach(group => {
  const views = group.querySelectorAll('[data-view]');
  const list = group.closest('section').querySelector('.work-list');
  views.forEach(button => button.addEventListener('click', () => {
    list.classList.toggle('is-list', button.dataset.view === 'list');
    views.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  }));
});

// Keep the description outside the playing preview and clear of the sticky header.
const header = document.querySelector('.site-header');
let activeTip;
function positionTip() {
  if (!activeTip) return;
  const card = activeTip.parentElement;
  const {top, bottom, left, width} = card.getBoundingClientRect();
  const spaceAbove = top - header.offsetHeight;
  const spaceBelow = window.innerHeight - bottom;
  const below = spaceAbove < activeTip.offsetHeight + 16 && spaceBelow > spaceAbove;
  const section = card.closest('section');
  const row = (below ? section.nextElementSibling : section).querySelector('.section-header');
  const half = activeTip.offsetWidth / 2;
  const center = left + width / 2;
  const controls = row.firstElementChild.nextElementSibling;
  const min = row.firstElementChild.getBoundingClientRect().right + half + 14;
  const max = (controls ? controls.getBoundingClientRect().left - 14 : row.getBoundingClientRect().right) - half;

  // Use the gap beside the heading only if the pointer can still touch its card.
  const limit = width / 2 + half - 28;
  const target = min <= max ? Math.min(max, Math.max(min, center)) : center;
  const shift = Math.min(limit, Math.max(-limit, target - center));
  const x = Math.max(half + 10, Math.min(center + shift, window.innerWidth - half - 10));
  activeTip.style.setProperty('--shift', (x - center) + 'px');
  activeTip.classList.toggle('below', below);
}
function hideTip() {
  activeTip?.classList.remove('visible');
  activeTip = null;
}
document.querySelectorAll('.project-tip').forEach(tip => {
  const card = tip.parentElement;
  function show() {
    if (card.closest('.is-list') || card.querySelector('dialog[open]')) return;
    hideTip();
    activeTip = tip;
    positionTip();
    tip.classList.add('visible');
  }
  function hide() {
    if (activeTip === tip) hideTip();
  }
  card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') show();
  });
  card.addEventListener('pointerleave', hide);
  card.addEventListener('focusin', event => {
    if (event.target.matches('a[aria-describedby]:focus-visible')) show();
  });
  card.addEventListener('focusout', hide);
  card.addEventListener('click', hide);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') hideTip();
});
document.addEventListener('scroll', positionTip);
window.addEventListener?.('resize', positionTip);

const demo = document.querySelector('[data-demo]');
if (demo && !reducedMotion.matches) demo.play?.().catch(() => {});
document.querySelectorAll('.work-media-frame').forEach(frame => {
  frame.addEventListener('pointerenter', event => {
    const preview = frame.querySelector('video');
    if (preview && !reducedMotion.matches && event.pointerType === 'mouse') {
      preview.play().catch(() => {});
    }
  });
  frame.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') frame.querySelector('video')?.pause();
  });
});

if ('IntersectionObserver' in window) {
  if (!CSS.supports('animation-timeline: view(block 0)')) {
    const entrance = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting || reducedMotion.matches) continue;
        target.animate([{opacity: .3, transform: 'translateY(32px) scale(.96)'}, {opacity: 1, transform: 'none'}],
          {duration: 500, easing: 'ease-out'});
      }
    });
    document.querySelectorAll('.section-header, .work-card, .pub-card, .position').forEach(item => entrance.observe(item));
  }

  const pause = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) entry.target.querySelector('video')?.pause();
    }
  });
  document.querySelectorAll('.work-media-frame').forEach(frame => pause.observe(frame));

  const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-15% 0px -80% 0px' });
  document.querySelectorAll('main > section[id]').forEach(section => sections.observe(section));
}
