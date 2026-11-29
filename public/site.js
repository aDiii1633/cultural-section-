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

const io = 'IntersectionObserver' in window
  ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 })
  : null;
const reveal = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));
reveal();
