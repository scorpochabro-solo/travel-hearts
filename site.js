'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const padded = number => String(number).padStart(2, '0');

function wireSwipe(element, move) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !event.target.closest('video, button, a')
      ? event.touches[0] : null;
  }, { passive: true });
  element.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) move(dx < 0 ? 1 : -1);
    start = null;
  }, { passive: true });
}

function setupCover() {
  const covers = $$('.scene');
  const descriptions = ['Striped parasols by the ocean', 'Friends by a hotel pool', 'A bedroom with a sea view', 'Drinks on a cliffside terrace'];
  const controls = $('.slider-controls');
  let current = 0;
  function change(step) {
    covers[current].classList.remove('current');
    current = (current + step + covers.length) % covers.length;
    covers[current].classList.add('current');
    $('#current').textContent = padded(current + 1);
    $('.track').style.setProperty('--offset', current * 100 + '%');
    $('#scene-status').textContent = `${current + 1} of ${covers.length}. ${descriptions[current]}.`;
  }
  change(0);
  controls.hidden = false;
  $$('button', controls).forEach((button, index) => {
    button.addEventListener('click', () => change(index ? 1 : -1));
  });
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') change(-1);
    if (event.key === 'ArrowRight') change(1);
  });
  wireSwipe($('.hero'), change);
}

function setupMenu() {
  const menu = $('.menu');
  const header = $('.masthead');
  function toggle(open) {
    header.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menu.addEventListener('click', () => {
    const open = !header.classList.contains('open');
    toggle(open);
    if (open) $('#navigation a').focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) toggle(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) toggle(false);
  });
  matchMedia('(min-width: 861px)').addEventListener('change', () => toggle(false));
}

setupCover();
setupMenu();

const team = [
  { src: 'assets/images/duo.webp', title: 'Olá from Portugal!', alt: 'Polina and Anna together on a Portuguese street' },
  { src: 'assets/images/walk.webp', title: 'Winter walks', alt: 'The two creators in matching coats and knit hats' },
  { src: 'assets/images/cinema.webp', title: 'Open-air cinema', alt: 'The two friends sitting in red deckchairs with headphones' },
  { src: 'assets/images/street.webp', title: 'A day in town', alt: 'Polina and Anna smiling in front of colourful tiled houses' },
];


$$('.services details').forEach((panel, index) => {
  panel.addEventListener('toggle', () => {
    if (!panel.open) return;
    $$('.service-visual img').forEach((image, i) => { image.hidden = i !== index; });
  });
});

const moodboard = [
  ['friends', 'hospitality', 'Poolside', 'A guest photographs a friend by a hotel swimming pool', '86% center'],
  ['village', 'travel', 'A street by the sea', 'A Portuguese street shaded by bougainvillea'],
  ['breakfast', 'lifestyle', 'First coffee', 'Portuguese custard tarts and an espresso in a sunny courtyard'],
  ['swim', 'lifestyle', 'The morning swim', 'A swimmer in a turquoise pool', 'center', 'morning'],
  ['room', 'hospitality', 'The view from bed', 'Sea views through the open balcony doors of a hotel room', '81% center'],
  ['coast', 'travel', 'Down to the sea', 'A woman in a straw hat among striped parasols', '88% center'],
  ['lunch', 'hospitality', 'Breakfast for two', 'Two friends chatting over coffee in a hotel conservatory', '64% center'],
  ['terrace', 'lifestyle', 'Golden hour', 'Two drinks on a terrace overlooking the cliffs', '93% center'],
  ['arrival', 'hospitality', 'Room for two', 'A brass room key in the palm of a guest’s hand', 'center', 'stay'],
  ['touch', 'lifestyle', 'Water, up close', 'A hand grazing the surface of a pool'],
  ['hotel', 'hospitality', 'Check-in', 'A guest follows a staircase to the hotel entrance'],
  ['harbour', 'travel', 'Out on the water', 'A boat leaving a trail of foam along the coastline', 'center', 'coast'],
].map(([file, category, title, alt, position, film]) => ({
  src: 'assets/images/' + file + '.webp', category, title, alt, position,
  video: film ? 'assets/films/' + film + '.mp4' : '', concept: true,
}));

// GitHub Pages builds the file list from the three portfolio folders at publish time.
function catalogItems(paths) {
  const groups = new Map();
  for (const path of paths) {
    const match = /^\/portfolio\/(hospitality|travel|lifestyle)\/([^/]+)\.(webp|jpe?g|avif|png|mp4|webm|vtt)$/i.exec(path);
    if (!match) continue;
    const [, category, base, ext] = match;
    const id = category + '/' + base;
    const title = base.replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim() || 'Travel story';
    const item = groups.get(id) || { category: category.toLowerCase(), title, alt: title, base };
    const source = path.slice(1).split('/').map(encodeURIComponent).join('/');
    if (/^(mp4|webm)$/i.test(ext)) item.video = source;
    else if (/^vtt$/i.test(ext)) item.captions = source;
    else item.src = source;
    groups.set(id, item);
  }
  const order = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
  return [...groups.values()].filter(item => item.src || item.video)
    .sort((a, b) => order.compare(a.base, b.base));
}

async function loadWork() {
  const response = await fetch('portfolio/index.json', { signal: AbortSignal.timeout?.(10000) });
  if (!response.ok) throw new Error('Cannot load the portfolio.');
  const raw = await response.text();
  if (raw.startsWith('---') && ['localhost', '127.0.0.1'].includes(location.hostname)) return [];
  const paths = JSON.parse(raw);
  if (!Array.isArray(paths)) throw new Error('Invalid portfolio list.');
  return catalogItems(paths);
}

function createViewer() {
  const viewer = $('#viewer');
  const media = $('.media', viewer);
  let items = [];
  let index = 0;
  let kind = '';

  function showItem() {
    const item = items[index];
    const asset = document.createElement(item.video ? 'video' : 'img');
    asset.addEventListener('error', () => {
      const problem = document.createElement('p');
      problem.textContent = 'This file could not be loaded. Please try another item.';
      asset.replaceWith(problem);
    });
    if (item.video) {
      asset.controls = true;
      asset.playsInline = true;
      if (item.src) asset.poster = item.src;
      asset.setAttribute('aria-label', item.title);
      if (item.captions) {
        const track = document.createElement('track');
        track.kind = 'captions';
        track.label = 'English';
        track.srclang = 'en';
        track.src = item.captions;
        asset.append(track);
      }
    } else asset.alt = item.alt;
    $('video', media)?.pause();
    media.replaceChildren(asset);
    asset.src = item.video || item.src;
    const label = item.concept ? (item.video ? 'Mood film · AI stills' : 'AI moodboard') : kind;
    $('.item-info', viewer).textContent = label + ' · ' + padded(index + 1) + ' / ' + padded(items.length);
    $('h3', viewer).textContent = item.title;
    $$('.viewer-foot button', viewer).forEach(button => { button.disabled = items.length < 2; });
    if (item.video) asset.play().catch(() => { /* Native controls remain available if playback needs a tap. */ });
  }

  function move(step) {
    if (items.length < 2) return;
    index = (index + step + items.length) % items.length;
    showItem();
  }

  $('.prev', viewer).addEventListener('click', () => move(-1));
  $('.next', viewer).addEventListener('click', () => move(1));
  viewer.addEventListener('keydown', event => {
    if (event.target.tagName === 'VIDEO') return;
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
  wireSwipe(viewer, move);
  viewer.addEventListener('close', () => {
    $('video', media)?.pause();
    media.replaceChildren();
  });
  return (collection, selected, title) => {
    items = collection;
    index = selected;
    kind = title;
    viewer.showModal();
    showItem();
  };
}

function createTile(item, onClick) {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.className = 'tile frame';
  tile.setAttribute('aria-label', (item.video ? 'Watch ' : 'View ') + item.title);
  const preview = document.createElement(item.src ? 'img' : 'video');
  if (item.src) {
    preview.loading = 'lazy';
    preview.alt = item.alt;
    preview.src = item.src;
  } else {
    preview.muted = true;
    preview.playsInline = true;
    preview.preload = 'metadata';
    preview.setAttribute('aria-hidden', 'true');
    preview.src = item.video + '#t=0.1';
  }
  preview.addEventListener('error', () => {
    const message = document.createElement('span');
    message.textContent = item.title;
    preview.replaceWith(message);
  });
  if (item.position) tile.style.setProperty('--position', item.position);
  const caption = document.createElement('span');
  caption.className = 'tile-copy';
  caption.textContent = item.title;
  tile.append(preview, caption);
  if (item.video) {
    const play = document.createElement('span');
    play.className = 'play';
    tile.append(play);
  }
  tile.addEventListener('click', onClick);
  return tile;
}

async function setupGallery() {
  const open = createViewer();
  $$('[data-team]').forEach(button => button.addEventListener('click', () => {
    open(team, Number(button.dataset.team), 'Polina & Anna');
  }));

  const grid = $('#gallery');
  const filters = $$('[data-filter]');
  // A slow catalogue can change the destination halfway through a native anchor scroll.
  const pending = new AbortController();
  const listener = { signal: pending.signal, passive: true };
  let destination = location.hash;
  window.addEventListener('hashchange', () => { destination = location.hash; }, listener);
  for (const event of ['wheel', 'touchmove', 'pointerdown', 'keydown']) {
    window.addEventListener(event, () => { destination = ''; }, listener);
  }
  let collection = [];
  try {
    collection = await loadWork();
  } catch {
    $('#gallery-intro').textContent = 'Portfolio temporarily unavailable. Showing an AI-generated moodboard.';
  } finally {
    pending.abort();
  }
  if (!collection.length) {
    collection = moodboard;
    $('#gallery-intro').hidden = false;
  }
  const matches = (item, key) => key === 'all' || key === item.category || key === (item.video ? 'video' : 'photography');
  function render(key) {
    const selected = collection.filter(item => matches(item, key));
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === key));
    $('#result-count').textContent = selected.length + (selected.length === 1 ? ' story' : ' stories');
    grid.replaceChildren(...selected.map((item, index) =>
      createTile(item, () => open(selected, index, 'Visual stories'))));
  }
  filters.forEach(button => {
    button.hidden = !collection.some(item => matches(item, button.dataset.filter));
    button.addEventListener('click', () => render(button.dataset.filter));
  });
  $('.gallery-controls').hidden = false;
  render('all');
  if (destination === '#collaborate' || destination === '#contact') {
    $(destination).scrollIntoView();
  }
}

setupGallery();

function setupContact() {
  const form = $('#brief');
  const status = $('#form-status');
  const submit = $('button[type=submit]', form);
  const label = $('#submit-label');
  const reply = $('#reply');
  const draft = $('textarea', reply);
  const copyStatus = $('#copy-status');
  const configured = /^[a-z0-9]{6,32}$/i.test(agency.formspreeId);
  const address = /^[^@\s?]+@[^@\s?]+\.[a-z]+$/i.test(agency.email) ? agency.email : '';
  const instagram = agency.instagram.replace(/^@/, '');
  const links = [];
  if (address) links.push(['Email', 'mailto:' + address]);
  if (/^[\w.]{1,30}$/.test(instagram)) links.push(['Instagram', 'https://www.instagram.com/' + instagram + '/']);
  $$('.contacts').forEach(group => {
    group.hidden = !links.length;
    for (const [text, url] of links) {
      const link = document.createElement('a');
      link.textContent = text;
      link.href = url;
      group.append(link);
    }
  });
  if (configured) {
    label.textContent = 'Send an inquiry';
    const privacy = document.createElement('a');
    privacy.href = 'privacy.html';
    privacy.textContent = 'Privacy Policy';
    $('#form-note').replaceChildren('We use your details to respond to this inquiry. ', privacy);
  }
  function prepareReply(values) {
    const sender = values.get('name');
    const company = values.get('company');
    const detail = [
      values.get('collaboration') && 'Collaboration — ' + values.get('collaboration'),
      values.get('website') && 'Website / Instagram — ' + values.get('website'),
    ].filter(Boolean);
    draft.value = [
      'Hi Polina and Anna,',
      `I’m ${sender}${company ? ' from ' + company : ''}. I’d love to discuss a collaboration.`,
      values.get('message'),
      detail.join('\n'),
      `Best,\n${sender}\n${values.get('email')}`,
    ].filter(Boolean).join('\n\n');
    copyStatus.textContent = '';
    reply.showModal();
  }
  function report(message, state) {
    status.dataset.state = state;
    status.textContent = message;
    if (state !== 'sending') status.focus({ preventScroll: true });
  }
  $$('input,textarea,select', form).forEach(field => {
    field.addEventListener('input', () => {
      field.setCustomValidity('');
      if (!submit.disabled) status.textContent = '';
    });
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const values = new FormData(form);
    if (values.get('_gotcha')) {
      report('We couldn’t validate this form. Please try again.', 'error');
      return;
    }
    for (const [key, value] of values) {
      const field = form.elements.namedItem(key);
      if (field.required && !value.trim()) {
        field.setCustomValidity('Please fill in this field.');
        field.reportValidity();
        return;
      }
      values.set(key, value.trim());
    }
    if (!configured) {
      prepareReply(values);
      return;
    }
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    report('Sending your inquiry…', 'sending');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('https://formspree.io/f/' + agency.formspreeId, {
        method: 'POST', body: values, headers: { Accept: 'application/json' },
        signal: controller.signal, credentials: 'omit',
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error('Unconfirmed submission');
      form.reset();
      report('Thank you. Your inquiry has been sent to our team.', 'success');
    } catch {
      report('Delivery couldn’t be confirmed. Your details are still here. Please try again or reply to our email.', 'error');
    } finally {
      clearTimeout(timer);
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
  $('#copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      copyStatus.textContent = 'Copied. Paste the draft into your email reply.';
    } catch {
      draft.focus();
      draft.select();
      copyStatus.textContent = 'Select Copy on your device, then paste the draft into your email reply.';
    }
  });
  reply.addEventListener('close', () => { draft.value = ''; });
  form.hidden = false;
}

$$('dialog').forEach(dialog => {
  $('.close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });
});
setupContact();
