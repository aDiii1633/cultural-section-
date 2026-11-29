// Shared bits for every public page: DOM helper, scroll reveal, and the one navbar + footer.
const $ = s => document.querySelector(s);
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter(k => k != null && k !== false));
  return el;
}
const toDate = s => { const d = new Date(s + 'T00:00'); return isNaN(d) ? null : d; };

const PAGES = [['/about', 'About'], ['/gallery', 'Gallery'], ['/early-bird', 'Early Bird'], ['/form', 'Join']];
const brand = () => h('a', { class: 'brand', href: '/', 'aria-label': 'Cultural Section home' },
  h('img', { src: '/logo.jpg', alt: '', width: 48, height: 48 }),
  h('span', { class: 'brand-tag' }, h('b', {}, 'CULTURAL'), h('i', {}, 'SECTION')));

(function chrome() {
  const here = location.pathname.replace(/\/$/, '').replace(/\.html$/, '');
  const nav = $('[data-nav]'), foot = $('[data-foot]');
  if (nav) nav.replaceChildren(brand(),
    h('nav', { class: 'links', 'aria-label': 'Sections' },
      PAGES.map(([href, label]) => h('a', { href, 'aria-current': here === href ? 'page' : false }, label))));
  if (foot) foot.replaceChildren(h('div', { class: 'wrap' }, brand(),
    h('nav', { 'aria-label': 'Footer' }, PAGES.map(([href, label]) => h('a', { href }, label))),
    h('small', {}, '© ' + new Date().getFullYear() + ' Cultural Section')));
})();

// ---- shared content blocks: photo grid + lightbox (#gallery-grid) and form cards (#form-cards) ----
const asset = src => '/' + String(src).replace(/^\//, '');
function renderGallery(photos, limit = Infinity) {
  const grid = $('#gallery-grid');
  if (!grid) return;
  if (!photos.length) return grid.replaceChildren(h('p', { class: 'empty' }, 'Photos are coming soon.'));
  const list = photos.slice(0, limit);
  let current = 0;
  const box = h('dialog', { class: 'lightbox', 'aria-label': 'Photo viewer' },
    h('div', { class: 'lb-bar' }, h('button', { class: 'btn btn-saffron', type: 'button', 'data-close': true }, 'Close')),
    h('button', { class: 'btn btn-line lb-nav lb-prev', type: 'button', 'data-step': -1, 'aria-label': 'Previous photo' }, '‹ Prev'),
    h('button', { class: 'btn btn-line lb-nav lb-next', type: 'button', 'data-step': 1, 'aria-label': 'Next photo' }, 'Next ›'),
    h('img', { alt: '' }));
  const open = i => {
    current = (i + list.length) % list.length;
    const img = box.querySelector('img');
    img.src = asset(list[current].src); img.alt = list[current].caption || 'Club photo';
    box.querySelectorAll('.lb-nav').forEach(b => b.hidden = list.length < 2);
    if (!box.open) box.showModal();
  };
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('[data-close]')) box.close();
    const step = e.target.closest('[data-step]');
    if (step) open(current + Number(step.dataset.step));
  });
  box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') open(current + 1); if (e.key === 'ArrowLeft') open(current - 1); });
  document.body.append(box);
  grid.replaceChildren(...list.map((p, i) => h('figure', {},
    h('button', { type: 'button', 'aria-label': 'Open photo ' + (i + 1), onclick: () => open(i) },
      h('img', { src: asset(p.src), alt: p.caption || 'Club photo', loading: 'lazy', decoding: 'async', style: 'object-position:' + (p.pos || '50% 30%') })))));
  const more = $('#gallery-more');
  if (more) more.hidden = photos.length <= limit;
}

function renderForms(forms) {
  const box = $('#form-cards');
  if (!box) return;
  if (!forms.length) return box.replaceChildren(h('p', { class: 'empty' }, 'No open forms right now. Check the Early Bird board!'));
  box.replaceChildren(...forms.map(f =>
    h('a', { class: 'form-tile reveal', href: '/form?f=' + f.id },
      h('h3', { class: 'display' }, f.title),
      f.description && h('p', {}, f.description),
      h('div', { class: 'go' }, h('small', {}, `${f.questions} questions · ~${Math.max(1, Math.round(f.questions * 0.3))} min`), h('span', {}, 'Start →')))));
}

// One fetch per page. onData lets a page render its own bit (e.g. announcements).
function loadSite(onData, { galleryLimit } = {}) {
  return fetch('/api/site').then(r => r.json()).then(d => {
    renderGallery(d.photos, galleryLimit); renderForms(d.forms);
    if (onData) onData(d);
    reveal();
  }).catch(() => {
    for (const id of ['#gallery-grid', '#form-cards', '#news-list']) { const el = $(id); if (el) el.replaceChildren(h('p', { class: 'empty' }, 'Could not load content. Please refresh the page.')); }
  });
}

const io = 'IntersectionObserver' in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 })
  : null;
const reveal = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));
reveal();
