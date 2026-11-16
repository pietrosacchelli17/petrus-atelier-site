// Petrus Atelier is the main site. Keystone, PS Gallery and [AT]last are separate websites.
// Change an address here if a site moves, for example to a custom domain.
const SITES = {
  keystone:  'keystone/',
  psgallery: '/psgallery',
  atlast:    'https://atlast-nu.vercel.app',
};

// Any element with data-site="keystone|psgallery|atlast" links to that site.
document.querySelectorAll('[data-site]').forEach(a => { a.href = SITES[a.dataset.site]; });

const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();

// Fade content in as it scrolls into view.
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('v'); reveal.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll('.fi').forEach(el => reveal.observe(el));

// Caption and counter follow the panel on screen.
const panels = [...document.querySelectorAll('.panel')];
const cap = document.getElementById('cap');
const count = document.getElementById('count');
if (cap && count && panels.length) {
  const current = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    cap.textContent = e.target.dataset.caption;
    count.textContent = `(${panels.indexOf(e.target) + 1}/${panels.length})`;
  }), { threshold: 0.55 });
  panels.forEach(p => current.observe(p));
  count.textContent = `(1/${panels.length})`;
}

// Menu: three lines open a full black page.
(() => {
  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const set = open => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.toggleAttribute('inert', !open);
  };
  btn.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
})();

// Photo field: photographs float at three depths. The mouse shifts them (nearer ones more), hover brings one
// forward and names it; on touch screens, one comes forward on its own every few seconds. Click opens the photo.
(() => {
  const field = document.querySelector('[data-field]');
  if (!field) return;
  const items = [...field.querySelectorAll('.fp')];
  const meta = field.querySelector('[data-meta]'), title = field.querySelector('[data-title]');
  const link = field.querySelector('[data-link]'), count = field.querySelector('[data-count]'), text = field.querySelector('[data-text]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const pad = n => String(n).padStart(2, '0');
  let cur = -1, timer = 0;
  const name = k => {
    const it = items[k];
    text.classList.add('swap');
    setTimeout(() => {
      meta.textContent = it.dataset.place; title.textContent = it.dataset.name; link.href = it.href;
      count.textContent = `${pad(k + 1)} / ${pad(items.length)}`;
      text.classList.remove('swap');
    }, 200);
  };
  const focus = k => {
    items.forEach((it, i) => it.classList.toggle('on', i === k));
    field.classList.toggle('has-focus', k >= 0);
    if (k >= 0 && k !== cur) name(k);
    cur = k;
  };
  if (hover) {
    let raf = 0, mx = 0, my = 0;
    const draw = () => {
      items.forEach(it => {
        const d = it.classList.contains('d0') ? 26 : it.classList.contains('d1') ? 14 : 6;
        it.style.setProperty('--px', (mx * d) + 'px'); it.style.setProperty('--py', (my * d) + 'px');
      });
      raf = 0;
    };
    field.addEventListener('mousemove', e => {
      const r = field.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
      if (!still && !raf) raf = requestAnimationFrame(draw);
    }, { passive: true });
    items.forEach((it, i) => it.addEventListener('mouseenter', () => focus(i)));
    field.addEventListener('mouseleave', () => focus(-1));
  } else {
    const visible = items.filter(it => getComputedStyle(it).display !== 'none');
    let k = 0;
    const step = () => { focus(items.indexOf(visible[k % visible.length])); k++; };
    step();
    if (!still) timer = setInterval(step, 3600);
    items.forEach((it, i) => it.addEventListener('touchstart', () => { clearInterval(timer); focus(i); }, { passive: true }));
  }
})();
