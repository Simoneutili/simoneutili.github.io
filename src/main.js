document.documentElement.classList.add('js');

// 1. Light / Dark Theme Toggle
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

// 2. Mobile Navigation Menu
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

// 3. About photos
const portraitStageImg = document.getElementById('hero-portrait-img');
const portraitCaption = document.getElementById('hero-portrait-caption');
const portraitButtons = [...document.querySelectorAll('[data-portrait-src]')];

if (portraitStageImg && portraitButtons.length) {
  portraitButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-portrait-src');
      const alt = btn.getAttribute('data-portrait-alt') || '';
      const caption = btn.getAttribute('data-portrait-caption') || '';
      portraitStageImg.setAttribute('src', src);
      portraitStageImg.setAttribute('alt', alt);
      if (portraitCaption) portraitCaption.textContent = caption;
      portraitButtons.forEach(other => {
        const active = other === btn;
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });
}

// 4. Card Mini Media Switcher (Video / Photo preview toggle on each card)
document.querySelectorAll('[data-switch-media]').forEach(btn => {
  btn.addEventListener('click', () => {
    const slug = btn.getAttribute('data-switch-media');
    const frame = document.querySelector(`[data-media-frame="${slug}"]`);
    if (!frame) return;

    const type = btn.getAttribute('data-media-type');
    const src = btn.getAttribute('data-media-src');
    const poster = btn.getAttribute('data-media-poster') || '';
    const caption = btn.getAttribute('data-media-caption') || '';

    document.querySelectorAll(`[data-switch-media="${slug}"]`).forEach(sibling => {
      const active = sibling === btn;
      sibling.setAttribute('aria-pressed', String(active));
    });

    const isVideo = type === 'video';
    const media = document.createElement(isVideo ? 'video' : 'img');
    media.src = src;
    if (isVideo) {
      media.muted = media.loop = media.playsInline = true;
      media.poster = poster;
      media.setAttribute('aria-label', caption);
    } else {
      media.className = 'work-image-preview';
      media.alt = caption;
    }
    frame.firstElementChild.replaceWith(media);
    if (isVideo) media.play?.().catch(() => {});
  });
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
document.querySelectorAll('[data-lightbox-src]').forEach(button => {
  button.addEventListener('click', () => {
    const group = button.closest('.snapshots, .work-drawer, .paper');
    photos = [...group.querySelectorAll('[data-lightbox-src]')];
    lightbox.querySelector('.photo-nav').hidden = photos.length < 2;
    showPhoto(photos.indexOf(button));
    lightbox.showModal();
  });
});
lightbox.querySelector('[data-previous]').addEventListener('click', () => showPhoto(photoIndex - 1));
lightbox.querySelector('[data-next]').addEventListener('click', () => showPhoto(photoIndex + 1));
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});
let swipeStart;
photoStage.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null;
});
photoStage.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const dx = event.changedTouches[0].clientX - swipeStart.clientX;
  const dy = event.changedTouches[0].clientY - swipeStart.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy))) showPhoto(photoIndex - Math.sign(dx));
  swipeStart = null;
});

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


const clock = document.querySelector('[data-clock]');
if (clock) {
  const localTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const tick = () => { clock.textContent = localTime.format(); };
  tick();
  window.setInterval(tick, 1000);
}

document.querySelectorAll('.views').forEach(group => {
  const views = group.querySelectorAll('[data-view]');
  const section = group.closest('section');
  const list = section.querySelector('.work-list');
  views.forEach(button => button.addEventListener('click', () => {
    const pinned = section.classList.contains('rail') && section.getBoundingClientRect().top < 0;
    list.classList.toggle('is-list', button.dataset.view === 'list');
    if (pinned && list.classList.contains('is-list')) section.scrollIntoView({behavior: 'instant'});
    views.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  }));
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const demo = document.querySelector('[data-demo]');
if (demo && !reducedMotion.matches) demo.play?.().catch(() => {});
document.querySelectorAll('.work-media-col').forEach(frame => {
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
  const pause = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) entry.target.querySelector('video')?.pause();
    }
  });
  document.querySelectorAll('.work-media-frame').forEach(frame => pause.observe(frame));

  const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const link = links.find(a => a.hash === '#' + entry.target.id);
      if (entry.isIntersecting) {
        links.forEach(item => item.removeAttribute('aria-current'));
        link?.setAttribute('aria-current', 'location');
      } else link?.removeAttribute('aria-current');
    }
  }, { rootMargin: '-15% 0px -80% 0px' });
  document.querySelectorAll('main > section[id]').forEach(section => sections.observe(section));
}

// A bundle of elliptical paths folds into a torus as the papers pass through view.
const orbit = document.querySelector('.orbit');
if (orbit && 'IntersectionObserver' in window) {
  const ctx = orbit.getContext('2d');
  const { sin, cos, PI } = Math;
  let frame = 0;
  function paintOrbit() {
    frame = 0;
    const rect = orbit.getBoundingClientRect();
    const progress = reducedMotion.matches ? .5 : (innerHeight - rect.top) / (innerHeight + rect.height);
    const turn = progress * PI;
    const pitch = .25 + .22*sin(turn * 2);
    ctx.clearRect(0, 0, orbit.width, orbit.height);
    ctx.lineWidth = 1.65;
    for (let ring = 0; ring < 100; ring++) {
      const a = ring * PI / 50;
      const twist = 3*a + turn*2;
      ctx.strokeStyle = `rgba(145, 226, 0, ${.6 + .34*sin(a+turn)})`;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const b = i * PI / 32;
        const radius = 224 + 104*cos(b) + 32*sin(twist);
        const x = radius * cos(a);
        const z = radius * sin(a);
        const y = 95*sin(b) + 60*cos(twist);
        ctx.lineTo(420 + x*.98 + z*.14, 270 + y*cos(pitch) + z*sin(pitch) - x*.18);
      }
      ctx.stroke();
    }
  }
  function queueOrbit() {
    if (!frame) frame = requestAnimationFrame(paintOrbit);
  }
  const observeOrbit = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      queueOrbit();
      if (!reducedMotion.matches) window.addEventListener('scroll', queueOrbit, { passive: true });
    } else {
      window.removeEventListener('scroll', queueOrbit);
    }
  });
  observeOrbit.observe(orbit);
  reducedMotion.addEventListener('change', () => {
    window.removeEventListener('scroll', queueOrbit);
    observeOrbit.unobserve(orbit);
    observeOrbit.observe(orbit);
  });
}

// Drive the horizontal gallery with ordinary document scroll, including anchor jumps.
const hackathons = document.querySelector('#hackathons');
if (hackathons && 'ResizeObserver' in window) {
  const panel = hackathons.querySelector('.index-stage');
  const list = panel.querySelector('.work-list');
  const steps = [...panel.querySelectorAll('[data-step]')];
  const room = window.matchMedia('(min-height: 570px)');
  let travel = 0, distance = 0, start = 0, position = 0, frame;
  function paint() {
    frame = 0;
    if (!travel) return;
    start = hackathons.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(panel).top);
    const progress = Math.min(1, Math.max(0, (scrollY - start) / distance));
    const next = progress * travel;
    if (next === position && list.style.transform) return;
    position = next;
    list.style.transform = `translate3d(${-position}px,0,0)`;
    panel.style.setProperty('--progress', progress);
    steps[0].disabled = position < 1;
    steps[1].disabled = position > travel - 1;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function measure() {
    const active = room.matches && !reducedMotion.matches && !list.classList.contains('is-list');
    hackathons.classList.toggle('rail', active);
    travel = active ? Math.max(0, list.scrollWidth - list.clientWidth) : 0;
    distance = Math.round(travel * .86);
    hackathons.style.setProperty('--distance', distance + 'px');
    if (!travel) list.style.removeProperty('transform');
    queue();
  }
  function moveTo(x) {
    scrollTo({ top: start + Math.min(travel, Math.max(0, x)) / travel * distance, behavior: 'smooth' });
  }
  for (const step of steps) {
    step.addEventListener('click', () => moveTo(position + Number(step.dataset.step) * list.children[1].offsetLeft));
  }
  list.addEventListener('focusin', event => {
    if (!travel || !event.target.matches(':focus-visible') || event.target.closest('dialog')) return;
    const card = event.target.closest('.work-card');
    if (card && (card.offsetLeft < position-1 || card.offsetLeft + card.offsetWidth > position + list.clientWidth + 1)) {
      moveTo(card.offsetLeft);
    }
  });
  const resize = new ResizeObserver(measure);
  resize.observe(panel);
  resize.observe(list.firstElementChild);
  reducedMotion.addEventListener('change', measure);
  room.addEventListener('change', measure);
  panel.querySelector('.views').addEventListener('click', measure);
  window.addEventListener('scroll', queue, { passive: true });
  measure();
}
