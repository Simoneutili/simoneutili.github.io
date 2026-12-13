import { profile, projects, experience, publications, education } from './content.mjs';

export const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const e = escapeHtml;

function formatAuthors(authorsStr = '') {
  return e(authorsStr).replace(/\*\*([^*]+)\*\*/g, '<strong class="author-self">$1</strong>');
}

const icons = {
  arrowUpRight: '<svg class="icon icon-ext" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronRight: '<svg class="icon icon-chevron-right" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  chevronDown: '<svg class="icon chevron-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun: '<svg class="icon icon-sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.75"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>',
  code: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>',
  paper: '<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5M9 13h6M9 17h6" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>',
  web: '<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.75"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg>',
  moon: '<svg class="icon icon-moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

const external = (href, text, cls = 'nv-link', icon = icons.arrowUpRight) =>
  `<a class="${cls}" href="${e(href)}" target="_blank" rel="noopener noreferrer"><span>${e(text)}</span>${icon}<span class="sr-only"> (opens in a new tab)</span></a>`;

function proseBody(s) {
  const paragraphs = [].concat(s.text || []).map(t => `<p>${e(t)}</p>`).join('');
  const points = (s.points || []).map(pt => `<li>${pt.term ? `<strong>${e(pt.term)}.</strong> ` : ''}${e(pt.text || pt)}</li>`).join('');
  return paragraphs + (points ? `<ul class="prose-points">${points}</ul>` : '');
}

function header(prefix, home) {
  const anchor = id => `${home ? '' : `${prefix}index.html`}#${id}`;
  return `<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header" id="site-header">
    <div class="header-inner container">
      <a class="wordmark" href="${prefix}index.html" aria-label="Simone Utili home">
        <svg viewBox="0 0 63 32" width="52" height="32" fill="currentColor" aria-hidden="true">
          <path transform="translate(5 0) skewX(-10)" d="M29 0H12C-1 0-3 17 10 18H17Q21 18 20 21Q20 23 16 23H3V30H18C31 30 33 12 20 12H12Q8 12 9 9Q9 7 13 7H29ZM31 0V18Q31 31 44 31T57 18V0H49V18Q49 24 44 24T39 18V0Z"/>
        </svg>
      </a>
      <nav class="main-nav" id="main-nav" aria-label="Section navigation">
        <a href="${anchor('projects')}">Projects</a>
        <a href="${anchor('publications')}">Publications</a>
        <a href="${anchor('hackathons')}">Hackathons</a>
        <a href="${anchor('about')}">About</a>
        <a href="${anchor('experience')}">Experience</a>
      </nav>
      <div class="header-controls">
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Toggle dark mode">
          ${icons.sun}${icons.moon}<span hidden data-theme-label>Light</span>
        </button>
        <a class="contact-link" href="mailto:${e(profile.email)}">Get in touch ${icons.arrowUpRight}</a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" hidden>
          <span>Menu</span>
        </button>
      </div>
    </div>
    ${home ? '<div class="reading-line" aria-hidden="true"></div>' : ''}
  </header>`;
}

function footer(prefix) {
  return `<footer class="site-footer" id="contact">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-bio">
          <a class="sign-off" href="mailto:${e(profile.email)}">Get in touch ${icons.arrowUpRight}</a>
        </div>
        <div class="footer-links-col">
          <a class="nv-link" href="mailto:${e(profile.email)}"><span>${e(profile.email)}</span>${icons.arrowUpRight}</a>
          <div class="footer-pills">
            ${external(profile.github, 'GitHub', 'nv-link')}
            ${external(profile.linkedin, 'LinkedIn', 'nv-link')}
            ${external(profile.scholar, 'IEEE AIM 2026', 'nv-link')}
            <a class="nv-link" href="${prefix}${e(profile.cv)}" download><span>CV (PDF)</span>${icons.arrowUpRight}</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Simone Utili · Delft, Netherlands</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </div>
  </footer>
  <dialog class="lightbox" id="media-lightbox" aria-label="Media viewer">
    <div class="lightbox-content">
      <div class="photo-tools">
        <button data-lightbox-close aria-label="Close media viewer">×</button>
        <div class="photo-nav" hidden>
          <button data-previous aria-label="Previous photo">${icons.chevronRight}</button>
          <span data-position></span>
          <button data-next aria-label="Next photo">${icons.chevronRight}</button>
        </div>
      </div>
      <div class="lightbox-stage" id="lightbox-stage"></div>
      <p class="lightbox-caption" id="lightbox-caption" aria-live="polite"></p>
    </div>
  </dialog>
  <div class="toast" role="status" aria-live="polite" aria-atomic="true"></div>`;
}

function documentShell({ title, description, prefix = '', body, home = false, bodyClass = '' }) {
  const themeInitScript = `(function(){try{var q=new URLSearchParams(window.location.search).get('theme');var saved=localStorage.getItem('su-theme');var t=(q==='dark'||q==='light')?q:(saved==='dark'?'dark':'light');document.documentElement.dataset.theme=t;document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.dataset.theme='light';}})();`;
  return `<!doctype html>
<html lang="en" id="top" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" content="#ffffff">
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary_large_image">
  <meta property="og:image" content="https://simoneutili.github.io/assets/media/liminal-award-team.jpg">
  <meta name="author" content="Simone Utili">
  <link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
  <link rel="preload" href="${prefix}assets/fonts/sf-pro-display-600.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${prefix}assets/fonts/sf-pro-text-400.woff2" as="font" type="font/woff2" crossorigin>
  <script>${themeInitScript}</script>
  <link rel="stylesheet" href="${prefix}styles.css">
  <script src="${prefix}main.js" defer></script>
  ${home ? '<script type="module" src="arm.js"></script>' : ''}
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
  ${header(prefix, home)}
  <main id="main">${body}</main>
  ${footer(prefix)}
</body>
</html>`;
}

function renderProjectCard(p) {
  const galleryItems = p.gallery;
  const drawerId = `drawer-${p.slug}`;
  return `<article class="work-card" id="card-${e(p.slug)}">
    <div class="work-media-col">
      <div class="work-media-frame" data-media-frame="${e(p.slug)}">
        <video muted loop playsinline preload="none" poster="${e(p.cover || p.image)}" data-preview aria-label="${e(p.title)} preview">
          <source src="${e(p.videoPreview)}" type="video/mp4">
        </video>
        ${p.award && p.category === 'hackathon' ? `<span class="rank">${e(p.award)}</span>` : ''}
        <a class="media-overlay-link" href="work/${e(p.slug)}/" aria-label="Open ${e(p.name)}"></a>
      </div>
      ${galleryItems.length > 1 ? `
        <div class="mini-gallery-bar" role="group" aria-label="Switch media preview for ${e(p.title)}">
          ${galleryItems.slice(0, 5).map((item, idx) => `
            <button type="button" class="mini-media-btn"
              data-switch-media="${e(p.slug)}"
              data-media-type="${e(item.type)}"
              data-media-src="${e(item.src)}"
              data-media-poster="${e(item.poster || p.image)}"
              data-media-caption="${e(item.caption)}"
              aria-pressed="${idx === 0 ? 'true' : 'false'}"
              title="${e(item.label)}">
              <span class="sr-only">${e(item.label)}</span>
            </button>
          `).join('')}
        </div>
      ` : ''}
    </div>
    <div class="work-caption">
      <div>
        <h3><a href="work/${e(p.slug)}/">${e(p.name)} ${icons.arrowUpRight}</a></h3>
        <p>${e(p.focus)}</p>
      </div>
      <button type="button" class="more" aria-expanded="false" aria-controls="${drawerId}" data-drawer-toggle="${drawerId}" aria-label="Details and media for ${e(p.name)}"></button>
    </div>
    <dialog class="work-drawer" id="${drawerId}" aria-label="${e(p.name)}">
      <div class="drawer-header">
        <h3>${e(p.name)}</h3>
        <button class="more" aria-label="Close project" data-close></button>
      </div>
      <div class="work-meta-top">${e(p.institution)} · ${e(p.period)}
        ${p.award ? `<span class="award-badge">${e(p.award)}</span>` : ''}
      </div>
      <p>${e(p.summary)}</p>
      <div class="work-links-inline">
        <a class="nv-link" href="work/${e(p.slug)}/"><span>Project Page</span>${icons.chevronRight}</a>
        ${p.repo ? external(p.repo, 'Code', 'nv-link') : ''}
        ${p.website ? external(p.website, 'Website', 'nv-link') : ''}
        ${p.modelUrl ? external(p.modelUrl, p.modelLabel || 'Model', 'nv-link') : ''}
        ${p.paperUrl ? external(p.paperUrl, 'Paper', 'nv-link') : ''}
        ${p.pdfUrl ? `<a class="nv-link" href="${e(p.pdfUrl)}" target="_blank" rel="noopener"><span>${e(p.pdfLabel || 'PDF')}</span>${icons.arrowUpRight}</a>` : ''}
        ${p.video ? external(p.video, 'Video', 'nv-link') : ''}
        ${p.event ? external(p.event, 'Event', 'nv-link') : ''}
      </div>
      <div class="drawer-gallery-grid">
        ${galleryItems.map(item => renderGalleryItem(item, p, '')).join('')}
      </div>
    </dialog>
  </article>`;
}

function renderPublicationCard(pub) {
  const venue = pub.shortVenue || pub.venue;
  const bibId = `bibtex-${pub.slug}`;
  return `<article class="pub-card" id="pub-${e(pub.slug)}">
    <div class="pub-body">
      <div class="work-meta-top">
        <span>${e(venue)}</span>
        ${venue.includes(pub.year) ? '' : `<span aria-hidden="true">·</span><span>${e(pub.year)}</span>`}
      </div>
      <h3><a href="publications/${e(pub.slug)}/">${e(pub.title)}</a></h3>
      <div class="work-actions">
        <button type="button" class="drawer-toggle-btn" data-bibtex-toggle="${e(bibId)}" aria-expanded="false" aria-controls="${e(bibId)}">
          <span>BibTeX</span>
          ${icons.chevronDown}
        </button>
        <div class="work-links-inline">
          <a class="nv-link" href="publications/${e(pub.slug)}/"><span>Paper Details</span>${icons.chevronRight}</a>
          ${external(pub.url, pub.linkText, 'nv-link')}
          ${pub.pdf ? `<a class="nv-link" href="${e(pub.pdf)}" target="_blank" rel="noopener"><span>PDF</span>${icons.arrowUpRight}</a>` : ''}
          ${pub.repo ? external(pub.repo, 'Code', 'nv-link') : ''}
        </div>
      </div>
      <div class="bibtex-drawer" id="${e(bibId)}" hidden>
        <pre><code>${e(pub.bibtex)}</code></pre>
      </div>
    </div>
  </article>`;
}

const count = items => String(items.length).padStart(2, '0');

function renderIndex(id, title, items) {
  const titleId = id === 'projects' ? 'work' : 'hackathons-title';
  return `<section class="container section" id="${id}" aria-labelledby="${titleId}">
    <div class="index-stage">
      <div class="section-header">
        <h2 id="${titleId}"><span>${title}</span><sup>${count(items)}</sup></h2>
        <div class="views" role="group" aria-label="${title} layout">
          <button type="button" data-view="grid" aria-pressed="true" aria-label="Gallery view">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M1 1h8v8H1zm10 0h8v8h-8zM1 11h8v8H1zm10 0h8v8h-8z"/></svg>
          </button>
          <button type="button" data-view="list" aria-pressed="false" aria-label="List view">
            <svg viewBox="0 0 20 20" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 4h18M1 10h18M1 16h18"/></svg>
          </button>
        </div>
      </div>
      <div class="work-list">${items.map(renderProjectCard).join('')}</div>
      ${id === 'hackathons' ? `
        <div class="rail-controls">
          <div class="rail-meter" aria-hidden="true"></div>
          <button data-step="-1" aria-label="Previous hackathon">${icons.chevronRight}</button>
          <button data-step="1" aria-label="Next hackathon">${icons.chevronRight}</button>
        </div>` : ''}
    </div>
    </section>`;
}

export function renderHome() {
  const first = profile.portraits[0];
  return documentShell({
    title: 'Simone Utili · Robotics & Embodied AI',
    description: 'Robotics projects and publications by Simone Utili, Embodied AI Engineer at Motion1 and MSc Robotics student at TU Delft.',
    home: true,
    body: `
    <div class="story">
      <div class="stage">
        <section class="hero container" aria-labelledby="hero-title">
          <div class="intro">
            <div class="hero-meta">
              <div class="snapshots" role="group" aria-label="Robotics field photos">
                ${profile.portraits.map(photo => `
                  <button type="button" data-lightbox-src="${photo.src}" data-lightbox-caption="${e(photo.caption)}" aria-label="Enlarge photo: ${e(photo.caption)}">
                    <img src="${photo.src}" alt="${e(photo.alt)}" width="100" height="114">
                  </button>`).join('')}
              </div>
              <div class="location">Delft, NL <time data-clock></time></div>
            </div>
            <h1 id="hero-title">${e(profile.name)}<span>.</span></h1>
            <p>Embodied AI Engineer at <strong>Motion1</strong><br>MSc Robotics at <strong>TU Delft</strong></p>
            <div class="hero-links">
              <a class="primary" href="#projects">View work
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7"/></svg>
              </a>
              <a href="${e(profile.github)}" target="_blank" rel="noopener" aria-label="GitHub">${icons.code}</a>
              <a href="${e(profile.linkedin)}" target="_blank" rel="noopener" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M2 3.5Q2 2 3.5 2h17Q22 2 22 3.5v17q0 1.5-1.5 1.5h-17Q2 22 2 20.5ZM5 9h3v10H5Zm1.5-5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6ZM10 9v10h3v-5q0-2.5 1.8-2.5 1.7 0 1.7 2.5v5h3v-5.7q0-4.6-3.5-4.6-2 0-3.1 1.7V9Z"/></svg>
              </a>
              <a href="${e(profile.cv)}" target="_blank" rel="noopener" class="cv">CV ${icons.arrowUpRight}</a>
            </div>
          </div>
          <div class="study">
            <svg viewBox="0 0 600 500" fill="none" aria-hidden="true" class="guides">
              <path d="M32 65h12m-6-6v12m510-6h12m-6-6v12M32 440h12m-6-6v12m510-6h12m-6-6v12" stroke="currentColor"/>
              <ellipse cx="371" cy="428" rx="157" ry="38" stroke="currentColor" stroke-dasharray="2 5"/>
            </svg>
            <canvas id="arm" width="1200" height="1000" tabindex="0" role="img" aria-label="Articulated robot arm. Drag or use the arrow keys to rotate. Home resets the view."></canvas>
            <span class="hint"><svg width="24" height="16" viewBox="0 0 26 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M10 12C-4 11 0 3 13 3s17 8 3 9m2-3-3 3 3 3"/></svg>Drag to rotate</span>
            <div class="motion-controls">
              <button data-reset hidden>Reset view</button>
              <button data-pause aria-label="Pause animation">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <path class="stop" d="M4 3h2.5v10H4zm5.5 0H12v10H9.5z"/>
                  <path class="start" d="M4 2l9 6-9 6z"/>
                </svg>
              </button>
            </div>
          </div>
        </section>
        <a class="scroll-cue" href="#projects"><span></span>Scroll to explore</a>
      </div>
    </div>
    ${renderIndex('projects', 'Projects', projects.filter(p => p.category === 'research'))}
    <section class="section" id="publications" aria-labelledby="publication-title">
      <div class="container papers">
        <div class="paper-intro">
          <h2 id="publication-title">Publications<sup>${count(publications)}</sup></h2>
          <canvas width="840" height="540" class="orbit" aria-hidden="true"></canvas>
        </div>
        <div class="paper-index">${publications.map(renderPublicationCard).join('')}</div>
      </div>
    </section>
    ${renderIndex('hackathons', 'Hackathons', projects.filter(p => p.category === 'hackathon'))}
    <section class="section container bio" id="about">
      <figure>
        <img id="hero-portrait-img" loading="lazy" src="${first.src}" alt="${e(first.alt)}">
        <figcaption id="hero-portrait-caption">${e(first.caption)}</figcaption>
        <div class="portraits">
          ${profile.portraits.map((photo,i) => `<button data-portrait-src="${photo.src}" data-portrait-caption="${e(photo.caption)}" data-portrait-alt="${e(photo.alt)}" aria-pressed="${i===0}">
            <img src="${photo.src}" alt="${e(photo.alt)}" loading="lazy">
          </button>`).join('')}
        </div>
      </figure>
      <div>
        <h2>About me</h2>
        <p>I’m Simone, a robotics engineer based in Delft. I build control systems and teach robots to handle objects, from picking flowers to sorting medication.</p>
        <p>At Motion1, I train humanoid robots using human demonstrations and simulation. At TU Delft, I study how robots plan and move.</p>
        <a class="nv-link" href="mailto:${e(profile.email)}">Open to MSc thesis projects in early 2027 ${icons.arrowUpRight}</a>
      </div>
    </section>
    <section class="section container" id="experience">
      <div class="section-header">
        <h2>Experience &amp; education</h2>
        <a class="nv-link" href="${profile.cv}" download>Download CV ${icons.arrowUpRight}</a>
      </div>
      ${[...experience, ...education].map(item => `<div class="timeline-card">
        <span>${e(item.period)}</span><strong>${e(item.role || item.degree)}</strong><span>${e(item.organization || item.institution)}</span>
      </div>`).join('')}
    </section>`
  });
}

function renderPaperFigure(fig, prefix) {
  return `<figure class="paper-figure paper-figure-${e(fig.size || fig.layout)}">
    <button type="button" class="paper-figure-btn" data-lightbox-src="${prefix}${e(fig.src)}" data-lightbox-caption="${e(fig.caption)}" aria-label="View full size: ${e(fig.label || fig.caption)}">
      <img src="${prefix}${e(fig.src)}" alt="${e(fig.caption)}" loading="lazy">
    </button>
    <figcaption>${fig.label ? `<strong>${e(fig.label)}.</strong> ` : ''}${e(fig.caption)}</figcaption>
  </figure>`;
}

function renderPaperSection(s, prefix) {
  // Photos and small figures sit beside the text; diagrams and plots follow it at full width.
  const aside = s.figure && ['medium', 'small'].includes(s.figure.size || s.figure.layout);
  const figure = s.figure ? renderPaperFigure(s.figure, prefix) : '';
  return `<section class="paper-section">
    <div class="paper-text${aside ? ' has-aside' : ''}">
      <h2>${e(s.heading || s.title)}</h2>
      ${aside ? figure : ''}
      ${proseBody(s)}
    </div>
    ${aside ? '' : figure}
    ${s.table ? renderPaperTable(s.table) : ''}
  </section>`;
}

function renderPaperTable(t) {
  const row = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${e(c)}</${tag}>`).join('')}</tr>`;
  return `<figure class="paper-table">
    <table>
      <thead>${row(t.head, 'th')}</thead>
      <tbody>${t.rows.map(r => row(r, 'td')).join('')}</tbody>
    </table>
    <figcaption>${e(t.caption)}</figcaption>
  </figure>`;
}

function renderGalleryItem(item, p, prefix) {
  const poster = `${prefix}${e(item.poster || p.image)}`;
  const media = item.type === 'video' ? `
    <video controls playsinline preload="none" poster="${poster}" aria-label="${e(item.caption)}">
      <source src="${prefix}${e(item.src)}" type="video/mp4">
    </video>` : item.type === 'pdf' ? `
    <a class="paper-gallery-btn" href="${prefix}${e(item.src)}" target="_blank" rel="noopener" aria-label="Open PDF: ${e(item.label)}">
      <img src="${poster}" alt="${e(item.caption)}" loading="lazy">
    </a>` : `
    <button type="button" class="paper-gallery-btn" data-lightbox-src="${prefix}${e(item.src)}" data-lightbox-caption="${e(item.caption)}" aria-label="View full size: ${e(item.label)}">
      <img src="${prefix}${e(item.src)}" alt="${e(item.caption)}" loading="lazy">
    </button>`;
  return `<figure class="paper-gallery-item">
    <div class="paper-gallery-media${item.fit === 'contain' ? ' is-contain' : ''}">${media}</div>
    <figcaption><strong>${e(item.label)}.</strong> ${e(item.caption)}</figcaption>
  </figure>`;
}

export function renderProject(p) {
  const prefix = '../../';
  const related = publications.find(pub => pub.slug === p.relatedPublication);
  const isHackathon = p.category === 'hackathon';
  const siblings = projects.filter(other => other.category === p.category);
  const index = siblings.indexOf(p);
  const previous = siblings.at(index - 1);
  const next = siblings[(index + 1) % siblings.length];

  // The gallery only shows media that is not already on the page.
  const shown = new Set([p.demo, p.demoPoster, ...p.sections.filter(s => s.figure).map(s => s.figure.src)]);
  const galleryItems = (p.gallery || []).filter(item => !shown.has(item.src));

  const button = (href, label, icon, internal = false) =>
    `<a class="paper-btn" href="${internal ? prefix : ''}${e(href)}"${internal ? '' : ' target="_blank" rel="noopener noreferrer"'}>${icon}<span>${e(label)}</span></a>`;
  const buttons = [
    p.paperUrl && button(p.paperUrl, 'IEEE Xplore', icons.web),
    p.pdfUrl && button(p.pdfUrl, p.pdfLabel || 'PDF', icons.paper, true),
    p.repo && button(p.repo, 'Code', icons.code),
    p.video && button(p.video, 'Video', icons.play),
    p.website && button(p.website, 'Project site', icons.web),
    p.modelUrl && button(p.modelUrl, p.modelLabel || 'Model', icons.web),
    p.event && button(p.event, 'Event', icons.web)
  ].filter(Boolean);

  return documentShell({
    title: `${p.title} · Simone Utili`,
    description: p.summary,
    prefix,
    bodyClass: 'paper-page',
    body: `<article class="paper${isHackathon ? ' paper-story' : ''}">
      <header class="paper-header">
        <a class="back-link" href="../../index.html#${isHackathon ? 'hackathons' : 'projects'}">← All ${isHackathon ? 'hackathons' : 'projects'}</a>
        <p class="paper-venue">
          <span>${e(p.institution)}</span>
          <span class="work-meta-dot" aria-hidden="true">·</span>
          <span>${e(p.period)}</span>
          ${p.award ? `<span class="award-badge">${e(p.award)}</span>` : ''}
        </p>
        <h1>${e(p.title)}</h1>
        ${p.subtitle ? `<p class="paper-tagline">${e(p.subtitle)}</p>` : ''}
        ${p.authors ? `<p class="paper-authors">${formatAuthors(p.authors)}</p>` : ''}
        ${buttons.length ? `<div class="paper-links">${buttons.join('')}</div>` : ''}
      </header>

      <figure class="paper-teaser">
        ${p.demo ? `
          <video controls muted loop playsinline data-demo preload="metadata" poster="${prefix}${e(p.demoPoster || p.image)}"${p.demoAspect ? ` style="aspect-ratio: ${e(p.demoAspect)}"` : ''} aria-label="${e(p.title)} demonstration video">
            <source src="${prefix}${e(p.demo)}" type="video/mp4">
          </video>
        ` : `<img src="${prefix}${e(p.image)}" alt="${e(p.imageAlt)}">`}
        <figcaption>${e(p.demo ? p.demoCaption || p.summary : p.imageAlt)}</figcaption>
      </figure>

      <section class="paper-section">
        <div class="paper-text">
          ${isHackathon ? '' : '<h2>Overview</h2>'}
          ${proseBody({ text: p.overview || p.summary })}
          <ul class="paper-tags" aria-label="Methods and tools">
            ${p.tags.map(t => `<li>${e(t)}</li>`).join('')}
          </ul>
        </div>
      </section>

      ${p.highlights ? `
        <ul class="paper-stats" aria-label="Key results">
          ${p.highlights.map(h => `<li><strong>${e(h.value)}</strong><span>${e(h.label)}</span></li>`).join('')}
        </ul>
      ` : ''}

      ${p.sections.map(s => renderPaperSection(s, prefix)).join('')}

      ${galleryItems.length ? `
        <section class="paper-section">
          <div class="paper-text"><h2>${isHackathon ? 'Photos and clips' : 'Gallery'}</h2></div>
          <div class="paper-gallery${galleryItems.length <= 2 || galleryItems.length === 4 ? ' paper-gallery-few' : ''}">
            ${galleryItems.map(item => renderGalleryItem(item, p, prefix)).join('')}
          </div>
        </section>
      ` : ''}

      ${related?.bibtex ? `
        <section class="paper-section">
          <div class="paper-text">
            <h2>Citation</h2>
            <pre class="paper-bibtex"><code>${e(related.bibtex)}</code></pre>
            <button class="drawer-toggle-btn copy-reference" type="button" data-citation="${e(related.bibtex)}" hidden>Copy BibTeX</button>
          </div>
        </section>
      ` : ''}

      <nav class="paper-pager" aria-label="More ${isHackathon ? 'hackathons' : 'research'}">
        <a href="../${e(previous.slug)}/"><span>← Previous</span><strong>${e(previous.title)}</strong></a>
        <a href="../${e(next.slug)}/"><span>Next →</span><strong>${e(next.title)}</strong></a>
      </nav>
    </article>`
  });
}

export function renderPublication(p) {
  const prefix = '../../';
  const related = projects.find(project => project.relatedPublication === p.slug);
  return documentShell({
    title: `${p.title} · Simone Utili`,
    description: p.description,
    prefix,
    body: `<article class="publication-detail container">
      <a class="back-link" href="../../index.html#publications">← Back to Publications</a>
      <div class="publication-detail-layout">
        <div>
          <p class="nv-kicker">${e(p.kind)} · ${e(p.year)}</p>
          <h1>${e(p.title)}</h1>
          ${p.subtitle ? `<p class="case-deck" lang="it">${e(p.subtitle)}</p>` : ''}
          <p class="work-authors">${formatAuthors(p.authors || '')}</p>
          <p class="publication-detail-description">${e(p.description)}</p>
          <p>${e(p.contribution)}</p>
          <div class="work-actions">
            <button class="drawer-toggle-btn copy-reference" type="button" data-citation="${e(p.citation)}" hidden>Copy Reference</button>
            <div class="work-links-inline">
              ${external(p.url, p.linkText, 'nv-link')}
              ${p.pdf ? `<a class="nv-link" href="${prefix}${e(p.pdf)}" target="_blank" rel="noopener"><span>Download PDF</span>${icons.arrowUpRight}</a>` : ''}
              ${p.repo ? external(p.repo, 'GitHub Repository', 'nv-link') : ''}
            </div>
          </div>
        </div>
        <aside class="publication-facts">
          <div><span>Venue</span><p>${e(p.venue)}</p></div>
          <div><span>Year</span><p>${e(p.year)}</p></div>
          <div><span>Status</span><p>${e(p.status)}</p></div>
          ${related ? `<a class="nv-link" href="../../work/${e(related.slug)}/"><span>Project &amp; Videos</span>${icons.chevronRight}</a>` : ''}
        </aside>
      </div>
      <section class="reference-block">
        <h2>Citation Reference</h2>
        <p>${e(p.citation)}</p>
        ${p.bibtex ? `<pre><code>${e(p.bibtex)}</code></pre>` : ''}
      </section>
    </article>`
  });
}

export function renderNotFound() {
  return documentShell({
    title: 'Page not found · Simone Utili',
    description: 'Return to Simone Utili’s robotics portfolio.',
    prefix: '/',
    body: `<section class="not-found container">
      <p class="nv-kicker">404</p>
      <h1>Page not found.</h1>
      <a class="btn-apple-primary" href="/">Return Home</a>
    </section>`
  });
}
