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
  if (themeMeta) themeMeta.setAttribute('content', normalized === 'dark' ? '#141412' : '#faf9f6');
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
document.querySelectorAll('[data-lightbox-src]').forEach(button => {
  button.addEventListener('click', () => {
    const photo = document.createElement('img');
    photo.src = button.dataset.lightboxSrc;
    photo.alt = button.dataset.lightboxCaption;
    document.getElementById('lightbox-stage').replaceChildren(photo);
    document.getElementById('lightbox-caption').textContent = photo.alt;
    lightbox.showModal();
  });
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

const views = document.querySelectorAll('[data-view]');
views.forEach(button => button.addEventListener('click', () => {
  document.querySelector('.work-list').classList.toggle('is-list', button.dataset.view === 'list');
  views.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
}));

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

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        reveal.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.reveal-item').forEach(item => reveal.observe(item));

  const links = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const link = links.find(a => a.hash === '#' + entry.target.id);
      if (entry.isIntersecting) link?.setAttribute('aria-current', 'location');
      else link?.removeAttribute('aria-current');
    }
  }, { rootMargin: '-15% 0px -80% 0px' });
  document.querySelectorAll('main > section[id]').forEach(section => sections.observe(section));
}
