import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';
import { profile, projects, publications, experience, education } from '../src/content.mjs';

const dist = resolve(import.meta.dirname, '../dist');
const pages = [
  'index.html',
  '404.html',
  ...projects.map(p => `work/${p.slug}/index.html`),
  ...publications.map(p => `publications/${p.slug}/index.html`),
];
const script = await readFile(resolve(import.meta.dirname, '../src/main.js'), 'utf8');
const documents = new Map(
  await Promise.all(
    pages.map(async page => [page, parseHTML(await readFile(resolve(dist, page), 'utf8')).document])
  )
);

test('all generated pages have usable navigation, accessible images, looping video previews, and valid internal destinations', async () => {
  for (const [page, document] of documents) {
    assert.equal(document.querySelectorAll('h1').length, 1, page);
    assert.equal(document.documentElement.lang, 'en');
    assert.ok(document.querySelector('meta[name="viewport"]'));
    assert.ok(document.querySelector('main#main'));
    const ids = [...document.querySelectorAll('[id]')].map(el => el.id);
    assert.equal(new Set(ids).size, ids.length, `Duplicate IDs: ${page}`);
    for (const img of document.querySelectorAll('img')) {
      assert.ok(img.hasAttribute('alt'), `Missing alt on ${page}`);
    }
    for (const el of document.querySelectorAll('[href], [src], [poster]')) {
      const value = el.getAttribute('href') ?? el.getAttribute('src') ?? el.getAttribute('poster');
      assert.notEqual(value, '#', `Empty destination: ${page}`);
      const url = new URL(value, `https://portfolio.test/${page}`);
      if (url.origin !== 'https://portfolio.test') continue;
      let target = decodeURIComponent(url.pathname).slice(1);
      if (!target || target.endsWith('/')) target += 'index.html';
      assert.ok((await stat(resolve(dist, target))).isFile(), `${page}: ${value}`);
      if (url.hash) {
        assert.ok(documents.get(target)?.getElementById(url.hash.slice(1)), `${page}: missing ${value}`);
      }
    }
  }

  const homeDoc = documents.get('index.html');
  const cards = homeDoc.querySelectorAll('article.work-card');
  assert.equal(cards.length, projects.length, 'Every hackathon and research project renders as an interactive card');
  for (const card of cards) {
    assert.ok(card.querySelector('video[data-preview]'), `Card ${card.id} has an animated video preview`);
    assert.ok(card.querySelector('.work-drawer'), `Card ${card.id} has an expandable description & media drawer`);
  }

  assert.equal((await readFile(resolve(dist, 'documents/simone-utili-cv.pdf'))).subarray(0, 5).toString(), '%PDF-');
  assert.equal((await readFile(resolve(dist, 'documents/aim2026-real2sim-paper.pdf'))).subarray(0, 5).toString(), '%PDF-');
});

async function interactive(page = 'index.html', clipboard = async () => {}, setup = () => ({})) {
  const { document, window } = parseHTML(await readFile(resolve(dist, page), 'utf8'));
  for (const dialog of document.querySelectorAll('dialog')) {
    for (const video of dialog.querySelectorAll('video')) video.pause = () => {};
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => {
      dialog.open = false;
      dialog.dispatchEvent(new window.Event('close'));
    };
    dialog.open = false;
  }
  const storage = new Map();
  const browser = {
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, val) => storage.set(key, String(val)),
    },
    setInterval() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    ...setup(document),
  };
  vm.runInNewContext(script, {
    document,
    window: browser,
    navigator: { clipboard: { writeText: clipboard } },
    setTimeout: () => 1,
    clearTimeout() {},
  });
  return { document, Event: window.Event, storage };
}

test('light and dark theme toggle updates data-theme, label, meta theme-color, and localStorage', async () => {
  const { document, storage } = await interactive();
  const toggle = document.querySelector('[data-theme-toggle]');
  const label = document.querySelector('[data-theme-label]');
  assert.equal(document.documentElement.getAttribute('data-theme'), 'light');
  assert.equal(label.textContent, 'Light');

  toggle.click();
  assert.equal(document.documentElement.getAttribute('data-theme'), 'dark');
  assert.equal(label.textContent, 'Dark');
  assert.equal(toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(storage.get('su-theme'), 'dark');

  toggle.click();
  assert.equal(document.documentElement.getAttribute('data-theme'), 'light');
  assert.equal(label.textContent, 'Light');
  assert.equal(toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(storage.get('su-theme'), 'light');
});

test('the opening profile provides the CV, background and thesis contact', async () => {
  const { document } = await interactive();
  const intro = document.querySelector('#about');
  assert.equal(intro.querySelector('.tagline').textContent, profile.tagline);
  assert.deepEqual([...intro.querySelectorAll('.intro p:not(.tagline)')].map(p => p.textContent),
    profile.bio.map(text => text.replaceAll('**', '')));
  for (const name of ['TU Delft', 'Motion1', 'University of Bologna', profile.currentStatus.timing]) {
    assert.ok(intro.textContent.includes(name));
  }
  assert.equal(intro.querySelector('.primary').getAttribute('href'), profile.cv);
  intro.querySelector('.opportunity').click();
  const thesis = document.getElementById('thesis');
  assert.ok(thesis.open);
  assert.ok(thesis.textContent.includes(profile.currentStatus.text));
  assert.ok(thesis.querySelector('a').href.startsWith('mailto:' + profile.email));
  thesis.querySelector('[data-close]').click();
  assert.equal(thesis.open, false);
});

test('roles and education show dates, locations and work with expandable skills or courses', async () => {
  const { document } = await interactive();
  const positions = [...document.querySelectorAll('#experience .position')];
  const entries = [...experience, ...education];
  assert.equal(positions.length, entries.length);
  positions.forEach((position, index) => {
    const item = entries[index];
    for (const field of [item.role || item.degree, item.organization || item.institution,
      item.period, item.location, item.description || item.detail]) {
      assert.ok(position.textContent.includes(field), field);
    }
    const skills = [...position.querySelectorAll('details li')].map(li => li.textContent);
    assert.deepEqual(skills, item.tags || item.coursework);
  });
});

test('all selected portraits open from the hero and cycle in both directions', async () => {
  const { document } = await interactive();
  const items = [...document.querySelectorAll('.hero [data-lightbox-src]')];
  assert.deepEqual(items.map(item => item.dataset.lightboxSrc), profile.portraits.map(p => p.src));
  assert.equal(document.querySelector('#about canvas, script[src$="arm.js"]'), null);
  const viewer = document.getElementById('media-lightbox');
  const current = () => document.querySelector('.snapshots [data-slot="0"]');
  const label = document.querySelector('.portraits figcaption span');
  assert.equal(current(), items[0]);
  document.querySelector('[data-portrait-next]').click();
  assert.equal(current(), items[1]);
  assert.equal(label.textContent, profile.portraits[1].label);
  document.querySelector('[data-portrait-prev]').click();
  assert.equal(current(), items[0]);
  items.at(-1).click();
  assert.equal(viewer.open, false);
  assert.equal(current(), items.at(-1));
  assert.equal(label.textContent, profile.portraits.at(-1).label);
  current().click();
  assert.ok(viewer.open);
  viewer.querySelector('[data-next]').click();
  assert.equal(viewer.querySelector('img').src, profile.portraits[0].src);
  viewer.querySelector('[data-previous]').click();
  assert.equal(viewer.querySelector('img').src, profile.portraits.at(-1).src);
  viewer.querySelector('[data-previous]').click();
  viewer.querySelector('[data-lightbox-close]').click();
  assert.equal(current(), items[1]);
});

test('projects, publications and hackathons keep independent sections and layouts', async () => {
  const { document } = await interactive();
  assert.equal(document.querySelector('[data-filter]'), null);
  assert.equal(document.querySelector('#projects .section-desc'), null);
  assert.ok(document.querySelector('#projects #work'));
  const sections = [...document.querySelectorAll('main > section[id]')].map(section => section.id);
  assert.deepEqual(sections.slice(0, 5), ['about', 'projects', 'publications', 'hackathons', 'experience']);
  assert.equal(document.querySelectorAll('#publications .pub-card').length, publications.length);
  const covers = [...document.querySelectorAll('#publications .paper-cover img')];
  assert.deepEqual(covers.map(img => img.src), publications.map(p => p.cover));
  for (const [id, category] of [['projects', 'research'], ['hackathons', 'hackathon']]) {
    const section = document.getElementById(id);
    assert.ok(document.querySelector(`.main-nav a[href="#${id}"]`));
    const list = section.querySelector('.work-list');
    const cards = [...list.querySelectorAll('.work-card:not([hidden])')];
    const expected = projects.filter(item => item.category === category);
    assert.deepEqual(cards.map(card => card.id), expected.map(item => `card-${item.slug}`));
    section.querySelector('[data-view="list"]').click();
    assert.ok(list.classList.contains('is-list'));
    assert.equal(document.querySelectorAll('.work-list.is-list').length, 1);
    section.querySelector('[data-view="grid"]').click();
    assert.equal(list.classList.contains('is-list'), false);
  }
});

test('compact and detailed previews share labelled controls for every project and hackathon', async () => {
  const { document } = await interactive();
  for (const project of projects) {
    const card = document.getElementById('card-' + project.slug);
    const frame = card.querySelector('.work-media-frame');
    const choices = [...card.querySelectorAll('[data-switch-media]')];
    const [prev, next] = card.querySelectorAll('.media-step');
    const files = [...new Set([project.videoPreview, ...project.gallery.map(item => item.src)])];
    assert.deepEqual(choices.map(button => button.dataset.mediaSrc), files);
    assert.ok(choices.every(button => button.textContent.trim() && button.getAttribute('aria-label')));
    const tip = card.querySelector('[role=tooltip]');
    assert.equal(tip.querySelector('strong').textContent, project.previewTitle);
    assert.equal(tip.querySelector('span').textContent, project.summary);
    assert.ok(project.summary && project.summary !== project.focus);
    assert.match(tip.querySelector('path').getAttribute('d'), /^M/);
    for (const link of card.querySelectorAll('.media-overlay-link, h3 a')) {
      assert.equal(link.getAttribute('aria-describedby'), tip.id);
    }
    assert.equal(card.querySelector('p.short-name').textContent, project.focus);
    assert.equal(card.querySelector('p.list-only').textContent, project.summary);
    prev.click();
    assert.equal(frame.firstElementChild.src, files.at(-1));
    card.closest('section').querySelector('[data-view=list]').click();
    assert.equal(choices.at(-1).getAttribute('aria-pressed'), 'true');
    next.click();
    assert.equal(frame.firstElementChild.src, project.videoPreview);
    assert.equal(choices[0].getAttribute('aria-pressed'), 'true');
    assert.equal(card.querySelectorAll('.mini-media-btn[aria-pressed=true]').length, 1);
    card.closest('section').querySelector('[data-view=grid]').click();
  }
});

test('project dialogs, mini media switcher, and lightbox modal operate interactively', async () => {
  const { document } = await interactive();
  const liminalToggle = document.querySelector('[data-drawer-toggle="drawer-liminal"]');
  const liminalDrawer = document.getElementById('drawer-liminal');
  assert.equal(liminalDrawer.open, false);

  liminalToggle.click();
  assert.equal(liminalDrawer.open, true);
  assert.equal(liminalToggle.getAttribute('aria-expanded'), 'true');

  const mediaButtons = [...document.querySelectorAll('[data-switch-media="liminal"]')];
  assert.ok(mediaButtons.length > 1);
  const photoButton = mediaButtons.find(b => b.getAttribute('data-media-type') === 'image');
  photoButton.click();
  const frame = document.querySelector('[data-media-frame="liminal"]');
  assert.ok(frame.querySelector('img.work-image-preview'));
  assert.equal(photoButton.getAttribute('aria-pressed'), 'true');

  const bartenderCard = document.getElementById('card-mobile-manipulator');
  assert.ok(bartenderCard.querySelector('a[href="documents/barista-motion-planning-report.pdf"]'));
  assert.equal(document.querySelector('[data-switch-media="mobile-manipulator"][data-media-type="pdf"]'), null);

  const lightboxTrigger = liminalDrawer.querySelector('[data-lightbox-src]');
  const lightbox = document.getElementById('media-lightbox');
  assert.equal(lightbox.open, false);
  lightboxTrigger.click();
  assert.equal(lightbox.open, true);
  assert.equal(lightbox.querySelector('img').getAttribute('src'), lightboxTrigger.dataset.lightboxSrc);
  lightbox.querySelector('[data-lightbox-close]').click();
  assert.equal(lightbox.open, false);
  assert.equal(liminalDrawer.open, true);
  liminalDrawer.querySelector('[data-close]').click();
  assert.equal(liminalDrawer.open, false);
  assert.equal(liminalToggle.getAttribute('aria-expanded'), 'false');
});

test('mobile menu opens and closes on navigation, Escape and outside click', async () => {
  const { document, Event } = await interactive();
  const toggle = document.querySelector('.menu-toggle');
  assert.equal(toggle.hidden, false);
  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  document.querySelector('.main-nav a').click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  toggle.click();
  const escape = new Event('keydown');
  escape.key = 'Escape';
  document.dispatchEvent(escape);
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  toggle.click();
  document.body.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
});

test('publication reference is readable without JS and copy works with feedback', async () => {
  let copied;
  const page = 'publications/real2sim/index.html';
  assert.ok(documents.get(page).querySelector('.reference-block p').textContent.includes('Real2Sim'));
  const { document } = await interactive(page, async value => { copied = value; });
  document.querySelector('.copy-reference').click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(copied, document.querySelector('.reference-block p').textContent);
  assert.equal(document.querySelector('.toast').textContent, 'Reference copied.');
  const fallback = await interactive(page, async () => { throw new Error('Not allowed'); });
  fallback.document.querySelector('.copy-reference').click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(fallback.document.querySelector('.toast').textContent, 'Select and copy the reference below.');
});
