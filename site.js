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
  const descriptions = ['A walk above the valley', 'On deck overlooking a bay', 'A hotel room overlooking the hills', 'A coastal drive in a white convertible'];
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

// Keep editorial sections usable if a featured file is removed from the portfolio.
for (const image of $$('img[data-fallback]')) {
  const useFallback = () => {
    image.alt = '';
    image.src = 'assets/images/' + image.dataset.fallback + '.webp';
  };
  if (image.complete && !image.naturalWidth) useFallback();
  else image.addEventListener('error', useFallback, { once: true });
}

const team = [
  { src: 'assets/images/duo.webp', title: 'Olá from Portugal!', alt: 'Polina and Anna together on a Portuguese street' },
  { src: 'assets/images/walk.webp', title: 'Winter walks', alt: 'The two creators in matching coats and knit hats' },
  { src: 'assets/images/cinema.webp', title: 'Open-air cinema', alt: 'The two friends sitting in red deckchairs with headphones' },
  { src: 'assets/images/drive.webp', title: 'On the road', alt: 'Polina and Anna smiling together in a car before a trip' },
];


$$('.services details').forEach((panel, index) => {
  panel.addEventListener('toggle', () => {
    if (!panel.open) return;
    $$('.service-visual img').forEach((image, i) => { image.hidden = i !== index; });
  });
});

// New uploads use their filenames by default. These stories have custom crops and descriptions.
const featured = {
  'portfolio/hospitality/00-A-room-with-a-view': { alt: 'An evening reading light beside a bed and a table set by the hotel window', position: '52% 55%' },
  'portfolio/hospitality/00-A-vineyard-escape': { alt: 'A guest in a white robe beside the outdoor pool overlooking the vines', position: '52% 60%', filmLabel: 'UGC film · 1 min' },
  'portfolio/lifestyle/00-Among-the-roses': { alt: 'A guest with a glass of sparkling wine and a strawberry in a sunny rose garden', position: '50% 44%' },
  'portfolio/hospitality/00-Art-in-the-atrium': { alt: 'A suspended sculpture above sage green sofas in the hotel atrium', position: '47% 54%' },
  'portfolio/hospitality/00-Before-breakfast': { alt: 'A guest in a robe walking past the terrace garden towards the vineyards', position: '59% 79%' },
  'portfolio/hospitality/00-Dinner-at-the-hotel': { alt: 'Dinner on a speckled plate beside a wine glass in the softly lit hotel restaurant', position: '50% 79%' },
  'portfolio/travel/01-A-stop-above-the-bay': { alt: 'A traveller in red beside a white convertible overlooking the bay', position: '50% 77%' },
  'portfolio/travel/02-Under-the-arch': { alt: 'A stone arch frames a woman in white beside a green door', position: '50% 69%' },
  'portfolio/lifestyle/03-Time-on-deck': { alt: 'A guest in a red swimsuit looks out over still water from the deck of a yacht', position: '61% 58%' },
  'portfolio/hospitality/04-A-table-for-two': { alt: 'A guest in a striped top at a pavement café in the old town', position: '40% 72%', edit: 'AI-assisted retouch' },
  'portfolio/lifestyle/05-A-roadside-pause': { alt: 'A woman in a straw hat stepping out of the car on a wooded road', position: '67% 53%', edit: 'AI-assisted retouch' },
  'portfolio/hospitality/06-Hammock-with-a-view': { alt: 'A striped hammock between two trees overlooking the river valley', position: '65% 63%' },
  'portfolio/travel/07-Islands-in-the-bay': { alt: 'Pine-covered islands across a sunlit bay, seen through the branches', position: '50% 55%' },
  'portfolio/travel/08-Above-the-rooftops': { alt: 'A traveller holding her straw hat above red tiled roofs and green hills', position: '48% 50%', edit: 'AI-assisted retouch' },
  'portfolio/lifestyle/09-Strawberries-at-sea': { alt: 'A woman eating a strawberry on the bow of a sailing yacht', position: '56% 61%' },
  'portfolio/hospitality/10-On-the-roof-terrace': { alt: 'A diner smiles on a sunny rooftop terrace framed by palms', position: '47% 53%' },
  'portfolio/lifestyle/11-With-the-top-down': { alt: 'A woman in red laughing through the open roof of a convertible', position: '50% 62%' },
  'portfolio/travel/12-The-coastal-road': { alt: 'A road trip from a mountain retreat to the water', position: '50% 60%', filmLabel: 'Photo montage' },
  'portfolio/hospitality/13-Three-hilltop-cabins': { alt: 'Three timber cabins with green roofs above a misty valley', position: '50% 62%' },
  'portfolio/travel/14-Along-the-marina': { alt: 'A woman in white walks past a marina below the mountains', position: '57% 76%' },
  'portfolio/lifestyle/15-From-town-to-tide': { alt: 'A photo diary from the old town to a sailing yacht', position: '50% 52%', filmLabel: 'Photo montage' },
  'portfolio/travel/16-A-walk-in-Japan': { alt: 'A traveller in a flower-embroidered jacket exploring a narrow lane of wooden houses in Japan', position: '50% 56%' },
  'portfolio/hospitality/17-Tea-by-the-window': { alt: 'Tea and a warm pastry with ice cream at a café window overlooking the garden', position: '50% 80%' },
  'portfolio/travel/18-Maple-light': { alt: 'Sunlight through red maple leaves in a quiet park', position: '50% 27%', filmLabel: 'Short film' },
  'portfolio/hospitality/19-Apartment-at-dusk': { alt: 'A warmly lit apartment with a set dining table and a desk by the window', position: '48% 59%' },
  'portfolio/hospitality/20-A-welcome-glass': { alt: 'A chilled bottle of wine being poured at the table in a hotel room', position: '54% 56%' },
  'portfolio/travel/21-Above-the-vines': { alt: 'A traveller in a red checked jacket looking across the hillside vineyards', position: '61% 76%' },
  'portfolio/lifestyle/22-The-first-course': { alt: 'Two small starters with cucumber and microgreens served on a slate board', position: '50% 64%' },
  'portfolio/travel/23-Through-the-valley': { alt: 'A traveller in a hat walking under a spreading tree above the river', position: '60% 83%' },
  'portfolio/travel/24-Sunset-over-the-bay': { alt: 'The last light of day reflected between mountains across the bay', position: '50% 51%' },
};

// GitHub Pages builds the file list from the three portfolio folders at publish time.
function catalogItems(paths) {
  const groups = new Map();
  for (const path of paths) {
    const match = /^\/portfolio\/(hospitality|travel|lifestyle)\/([^/]+)\.(webp|jpe?g|avif|png|mp4|webm|vtt)$/i.exec(path);
    if (!match) continue;
    const [, category, base, ext] = match;
    const id = category + '/' + base;
    const title = base.replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g, ' ').trim() || 'Travel story';
    const item = groups.get(id) || { category: category.toLowerCase(), title, alt: title, base, ...featured['portfolio/' + id] };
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
  if (raw.startsWith('---') && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    return catalogItems(Object.keys(featured).flatMap(path => featured[path].filmLabel
      ? ['/' + path + '.webp', '/' + path + '.mp4'] : ['/' + path + '.webp']));
  }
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
      asset.muted = true;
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
    const label = (item.video ? item.filmLabel : item.edit) || kind;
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
    if (viewer.open) return;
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
    play.setAttribute('aria-hidden', 'true');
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
    $('#gallery-intro').textContent = 'The full collection is temporarily unavailable.';
    $('#gallery-intro').hidden = false;
    const photos = $$('img[data-fallback]').map(image => image.getAttribute('src'))
      .filter(path => path.startsWith('portfolio/')).map(path => '/' + path);
    collection = catalogItems(photos);
  } finally {
    pending.abort();
  }
  if (!collection.length) {
    $('#gallery-intro').textContent = 'Please contact us for a selection of our work.';
    $('#gallery-intro').hidden = false;
  }
  const films = collection.filter(item => item.video);
  const stay = films.findIndex(item => item.base === '00-A-vineyard-escape' && item.category === 'hospitality');
  if (stay !== -1) {
    const watch = $('#watch-stay');
    watch.hidden = false;
    watch.addEventListener('click', () => open(films, stay, 'Visual stories'));
  }

  const showAll = $('#show-all');
  const previewSize = 12;
  let expanded = collection.length <= previewSize;
  const matches = (item, key) => key === 'all' || key === item.category || key === (item.video ? 'video' : 'photography');
  function render(key) {
    const selected = collection.filter(item => matches(item, key));
    const preview = !expanded && key === 'all';
    const visible = preview ? selected.slice(0, previewSize) : selected;
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === key));
    showAll.hidden = !preview;
    showAll.textContent = `View all ${collection.length} stories`;
    $('#result-count').textContent = preview ? `${visible.length} of ${selected.length} stories`
      : selected.length + (selected.length === 1 ? ' story' : ' stories');
    grid.replaceChildren(...visible.map((item, index) =>
      createTile(item, () => open(selected, index, 'Visual stories'))));
  }
  showAll.addEventListener('click', () => {
    expanded = true;
    render('all');
    grid.children[previewSize].focus();
  });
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
