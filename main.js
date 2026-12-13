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

// Photographs with knowledge: one photograph at a time, smaller, beside what it is, where, when and who made it.
(() => {
  const root = document.querySelector('[data-full]');
  if (!root) return;
  const imgs = [...root.querySelectorAll('[data-imgs] img')];
  const thumbs = [...root.querySelectorAll('.know-thumb')];
  const text = root.querySelector('[data-text]'), meta = root.querySelector('[data-meta]'), title = root.querySelector('[data-title]');
  const desc = root.querySelector('[data-desc]'), facts = root.querySelector('[data-facts]');
  const link = root.querySelector('[data-link]'), count = root.querySelector('[data-count]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer = 0, touchX = null;
  const pad = n => String(n).padStart(2, '0');
  const fill = im => {
    meta.textContent = `Photograph ${pad(imgs.indexOf(im) + 1)} / ${pad(imgs.length)}`;
    title.textContent = im.dataset.name;
    desc.textContent = im.dataset.about;
    const rows = [['Place', im.dataset.where], ['Year', im.dataset.year], ['Building', im.dataset.building], ['Architect', im.dataset.architect], ['Subject', im.dataset.subject]].filter(r => r[1]);
    facts.textContent = '';
    rows.forEach(([k, v]) => { const d = document.createElement('div'); const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; d.append(dt, dd); facts.appendChild(d); });
    link.href = im.dataset.go;
    count.textContent = `${pad(imgs.indexOf(im) + 1)} / ${pad(imgs.length)}`;
  };
  const show = k => {
    k = (k + imgs.length) % imgs.length;
    if (k === cur) return;
    imgs[cur].classList.remove('on'); imgs[k].classList.add('on');
    thumbs[cur].classList.remove('on'); thumbs[k].classList.add('on');
    cur = k;
    text.classList.add('swap');
    setTimeout(() => { fill(imgs[k]); text.classList.remove('swap'); }, 250);
  };
  const start = () => { clearInterval(timer); if (!still) timer = setInterval(() => show(cur + 1), 9000); };
  const go = d => { show(cur + d); start(); };
  imgs[0].classList.add('on'); thumbs[0].classList.add('on'); fill(imgs[0]);
  root.querySelector('.prev').addEventListener('click', () => go(-1));
  root.querySelector('.next').addEventListener('click', () => go(1));
  thumbs.forEach((t, i) => t.addEventListener('click', () => { show(i); start(); }));
  imgs.forEach(im => im.addEventListener('click', () => go(1)));
  root.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchX = null;
  });
  start();
})();

// Opening: the logo sits in the centre of a white page, then lifts away to reveal the photographs.
(() => {
  const sp = document.querySelector('[data-splash]');
  if (!sp) return;
  let seen = false;
  try { seen = sessionStorage.getItem('pa-splash') === '1'; sessionStorage.setItem('pa-splash', '1'); } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) { sp.remove(); return; }
  document.body.classList.add('splashing');
  const done = () => { sp.classList.add('out'); document.body.classList.remove('splashing'); setTimeout(() => sp.remove(), 1000); };
  setTimeout(done, 1900);
  sp.addEventListener('click', done);
})();

// The brain: Petrus in the centre, three disciplines around it, and what each one touches.
// Hover (or tap) a node and its connections light up; photography leads to PS Gallery and systems to Keystone.
(() => {
  const host = document.querySelector('[data-brain]');
  if (!host) return;
  const NS = 'http://www.w3.org/2000/svg';
  const nodes = [
    { id: 'petrus', label: 'Petrus', kind: 'core' },
    { id: 'photo', label: 'Photography', kind: 'pillar', site: 'psgallery', hub: 0 },
    { id: 'sys', label: 'Systems', kind: 'pillar', site: 'keystone', hub: 1 },
    { id: 'arch', label: 'Architecture', kind: 'pillar', hub: 2 },
    { id: 'archive', label: 'Archive', parent: 'photo' }, { id: 'light', label: 'Light', parent: 'photo' }, { id: 'research', label: 'Research', parent: 'photo' },
    { id: 'software', label: 'Software', parent: 'sys' }, { id: 'tech', label: 'Technology', parent: 'sys' }, { id: 'stone', label: 'Stone and joinery', parent: 'sys' },
    { id: 'design', label: 'Design', parent: 'arch' }, { id: 'interiors', label: 'Interiors', parent: 'arch' },
    { id: 'construction', label: 'Construction', parent: 'arch' }, { id: 'materials', label: 'Materials', parent: 'arch' },
  ];
  const cross = [['photo', 'arch'], ['sys', 'arch'], ['photo', 'sys'], ['research', 'design'], ['archive', 'interiors'], ['software', 'construction'], ['stone', 'materials'], ['light', 'materials']];
  const by = Object.fromEntries(nodes.map(n => [n.id, n]));
  const mkEdges = tall => [...nodes.filter(n => n.kind === 'pillar').map(n => ['petrus', n.id]), ...nodes.filter(n => n.parent).map(n => [n.parent, n.id]), ...(tall ? cross.slice(0, 3) : cross)];
  let edges = mkEdges(false);
  const SITES_ = { keystone: 'keystone/', psgallery: '/psgallery' };
  const el = (name, attrs = {}, parent) => { const e = document.createElementNS(NS, name); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (parent) parent.appendChild(e); return e; };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const layout = tall => {
    const W = tall ? 420 : 1200, H = tall ? 540 : 640, cx = W / 2, cy = H / 2;
    const R1 = tall ? 100 : 190, R2 = tall ? 80 : 150;
    const pos = { petrus: [cx, cy] };
    const ang = [-90, 30, 150].map(a => a * Math.PI / 180);
    nodes.filter(n => n.kind === 'pillar').forEach(n => { const a = ang[n.hub]; pos[n.id] = [cx + R1 * Math.cos(a), cy + R1 * Math.sin(a)]; });
    nodes.filter(n => n.parent).forEach(n => {
      const p = by[n.parent], siblings = nodes.filter(x => x.parent === n.parent), i = siblings.indexOf(n);
      const base = ang[p.hub], spread = siblings.length === 4 ? 1.9 : 1.5;
      const a = base + (i - (siblings.length - 1) / 2) * (spread / (siblings.length - 1 || 1));
      pos[n.id] = [pos[p.id][0] + R2 * 1.25 * Math.cos(a), pos[p.id][1] + R2 * Math.sin(a)];
    });
    return { W, H, pos };
  };

  let tall = null, linkEls = {}, nodeEls = {}, active = null;
  const light = id => {
    active = id;
    const on = new Set(id ? [id] : []);
    if (id) edges.forEach(([a, b]) => { if (a === id) on.add(b); if (b === id) on.add(a); });
    host.classList.toggle('has-active', !!id);
    Object.entries(nodeEls).forEach(([k, g]) => g.classList.toggle('on', on.has(k)));
    Object.entries(linkEls).forEach(([k, l]) => { const [a, b] = k.split('|'); l.classList.toggle('on', !!id && (a === id || b === id)); });
  };
  const build = () => {
    const wantTall = host.clientWidth < 620;
    if (wantTall === tall) return;
    tall = wantTall;
    edges = mkEdges(tall);
    host.textContent = '';
    const { W, H, pos } = layout(tall);
    const svg = el('svg', { viewBox: tall ? `-48 0 ${W + 96} ${H}` : `0 0 ${W} ${H}`, class: 'brain-svg', role: 'img', 'aria-label': 'Network of Petrus Atelier disciplines' }, host);
    if (!tall) {
      const rings = el('g', { class: 'brain-rings' }, svg);
      [[130, ''], [270, '4 8'], [410, '2 10']].forEach(([r, d]) => el('circle', { cx: W / 2, cy: H / 2, r, class: 'ring', 'stroke-dasharray': d }, rings));
    }
    const gl = el('g', {}, svg), gn = el('g', {}, svg);
    linkEls = {}; nodeEls = {};
    edges.forEach(([a, b]) => {
      const l = el('line', { x1: pos[a][0], y1: pos[a][1], x2: pos[b][0], y2: pos[b][1], class: 'brain-link' }, gl);
      linkEls[a + '|' + b] = l;
    });
    nodes.forEach((n, i) => {
      const [x, y] = pos[n.id];
      const wrap = n.site ? el('a', { href: SITES_[n.site], class: 'brain-a', 'aria-label': n.label + (n.site === 'keystone' ? ', Keystone' : ', PS Gallery') }, gn) : el('g', { class: 'brain-a' }, gn);
      const g = el('g', { class: 'brain-node ' + (n.kind || 'leaf'), style: still ? '' : `animation-delay:${-i * 1.3}s`, tabindex: '0' }, wrap);
      const r = n.kind === 'core' ? 9 : n.kind === 'pillar' ? 6 : 3.5;
      el('circle', { cx: x, cy: y, r: r + 14, class: 'hit' }, g);
      el('circle', { cx: x, cy: y, r, class: 'dot' }, g);
      const t = el('text', { x, y: y + (n.kind === 'core' ? -20 : n.kind === 'pillar' ? -16 : 20), 'text-anchor': 'middle', class: 'lbl' }, g);
      t.textContent = n.label;
      if (n.site) { const s = el('text', { x, y: y + 24, 'text-anchor': 'middle', class: 'go' }, g); s.textContent = n.site === 'keystone' ? 'Keystone →' : 'PS Gallery →'; }
      nodeEls[n.id] = g;
      g.addEventListener('mouseenter', () => light(n.id));
      g.addEventListener('focus', () => light(n.id));
      g.addEventListener('touchstart', () => light(n.id), { passive: true });
      g.addEventListener('mouseleave', () => light(null));
      g.addEventListener('blur', () => light(null));
    });
    light(null);
  };
  build();
  addEventListener('resize', build);
})();
