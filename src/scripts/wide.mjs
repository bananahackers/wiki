// Extras for wide screens, loaded as a module script: Gecko 48 (KaiOS 2.5) skips module scripts,
// and no KaiOS phone is 940 px wide anyway. Everything here only adds to pages that already work
// without it (docs/design.md):
//   graphs (>= 1240 px; always on /map/), contents marker (>= 1240 px), tree position, search in
//   the tree and link previews (>= 940 px).
import { readGraph, localGraph, fullGraph, hotPath, centres } from '../lib/graph-draw.mjs';
import { bhSearch, bhHighlightParts } from '../lib/search-core.mjs';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
const railWide = matchMedia('(min-width: 1240px)');
const sideWide = matchMedia('(min-width: 940px)');
const onChange = (mq, fn) => mq.addEventListener?.('change', fn);

// ---------- graphs ----------
let graphData;
const loadGraph = () => (graphData ??= fetch(base + 'graph.json').then((r) => r.json()).then((json) => ({ json, graph: readGraph(json) })));

async function drawGraphs() {
  if (document.documentElement.classList.contains('k-app')) return; // app mode draws its own (app-ui.js)
  const map = document.querySelector('.graph-page:not([data-drawn])');
  const block = railWide.matches && document.querySelector('.graph[data-n]:not([data-drawn])');
  if (!map && !block) return;
  // Marked before loading, so a second call while graph.json loads does not draw again.
  if (map) map.dataset.drawn = '';
  if (block) block.dataset.drawn = '';
  let json, graph;
  try {
    ({ json, graph } = await loadGraph());
  } catch {
    graphData = undefined; // try again next time
    map?.removeAttribute('data-drawn');
    if (block) block.removeAttribute('data-drawn');
    return;
  }
  const names = Object.fromEntries(Object.entries(json.s).filter(([s]) => s !== 'home'));
  if (block) {
    const frame = block.querySelector('.graph-frame');
    if (block.dataset.n === 'all') {
      const link = document.createElement('a');
      link.href = block.querySelector('.graph-more a').href;
      link.setAttribute('aria-hidden', 'true');
      link.tabIndex = -1;
      link.innerHTML = fullGraph(graph, { centres, names, xy: json.xy, bare: true }).svg;
      frame.appendChild(link);
    } else {
      // A graph.json cached from an older build numbers the pages differently: find this page by URL.
      let n = +block.dataset.n;
      if (graph[n]?.url !== location.pathname) n = graph.findIndex((p) => p.url === location.pathname);
      if (n >= 0) frame.innerHTML = localGraph(graph, n);
    }
  }
  if (map) {
    const { svg, pts, edges } = fullGraph(graph, { centres, names, xy: json.xy });
    map.innerHTML = svg;
    const hot = map.querySelector('.hot');
    const show = (e) => {
      // leaving: the element focus or the pointer goes to
      const el = e.type === 'focusout' || e.type === 'mouseleave' ? e.relatedTarget : e.target;
      const a = el?.closest?.('a[data-n]');
      hot.setAttribute('d', a ? hotPath(pts, edges, +a.dataset.n) : 'M0 0');
    };
    map.addEventListener('mouseover', show);
    map.addEventListener('focusin', show);
    map.addEventListener('mouseleave', show);
    map.addEventListener('focusout', show);
    panZoom(map, map.querySelector('svg'));
  }
}

// ---------- map: pan and zoom ----------
// Wheel or pinch zooms at the pointer, dragging moves, and the buttons (or +, -, 0 and the arrow
// keys while the map has focus) do the same from the keyboard. Only the viewBox changes; labels
// keep their size (--z in wiki.css) and all of them show from 2x.
function panZoom(map, svg) {
  const { width: W, height: H } = svg.viewBox.baseVal;
  const MAX = 8;
  // Dots grow more slowly than the picture, so a close view does not turn them into discs.
  // Names stay just below their dot.
  const dots = [...svg.querySelectorAll('a[data-n]')].map((a) => {
    const c = a.querySelector('circle');
    return [c, +c.getAttribute('r'), +c.getAttribute('cy'), a.querySelector('text')];
  });
  let v = { x: 0, y: 0, w: W }; // visible part; its height follows from the aspect ratio
  const apply = () => {
    v.w = Math.min(W, Math.max(W / MAX, v.w));
    const h = (v.w * H) / W;
    v.x = Math.min(W - v.w, Math.max(0, v.x));
    v.y = Math.min(H - h, Math.max(0, v.y));
    svg.setAttribute('viewBox', [v.x, v.y, v.w, h].map((n) => Math.round(n * 100) / 100).join(' '));
    const z = W / v.w;
    svg.style.setProperty('--z', z);
    const round = (n) => Math.round(n * 100) / 100;
    for (const [c, r, cy, text] of dots) {
      const shown = r / z ** 0.7;
      c.setAttribute('r', round(shown));
      text?.setAttribute('y', round(cy + shown + 12 / z));
    }
    map.classList.toggle('is-zoomed', z >= 2);
    zoomOut.disabled = reset.disabled = z <= 1.001;
    zoomIn.disabled = z >= MAX - 0.001;
  };
  /** Client coordinates -> picture coordinates. */
  const at = (cx, cy) => {
    const r = svg.getBoundingClientRect();
    return [v.x + ((cx - r.left) / r.width) * v.w, v.y + ((cy - r.top) / r.height) * ((v.w * H) / W)];
  };
  /** Zoom by `f` (> 1 = closer), keeping picture point (px, py) where it is. */
  const zoom = (f, px = v.x + v.w / 2, py = v.y + (v.w * H) / W / 2) => {
    const w = Math.min(W, Math.max(W / MAX, v.w / f)), k = w / v.w;
    v = { x: px - (px - v.x) * k, y: py - (py - v.y) * k, w };
    apply();
  };
  const pan = (dx, dy) => { v.x += dx; v.y += dy; apply(); }; // picture units

  const bar = document.createElement('div');
  bar.className = 'map-controls';
  const button = (text, label, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.title = label;
    b.addEventListener('click', fn);
    bar.append(b);
    return b;
  };
  const zoomIn = button('+', 'Zoom in', () => zoom(1.5));
  const zoomOut = button('\u2212', 'Zoom out', () => zoom(1 / 1.5));
  const reset = button('Reset', 'Show the whole map', () => { v = { x: 0, y: 0, w: W }; apply(); });
  const hint = document.createElement('span');
  hint.className = 'map-hint';
  hint.textContent = 'Scroll or pinch to zoom, drag to move';
  bar.prepend(hint);
  map.append(bar);
  svg.addEventListener('dragstart', (e) => e.preventDefault()); // links would start a drag

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; // lines -> pixels
    zoom(Math.exp(-d * 0.0015), ...at(e.clientX, e.clientY));
  }, { passive: false });

  // Dragging with one pointer, pinching with two. A drag of more than a few pixels is not a click.
  const down = new Map();
  let moved = false, pinch = 0;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    down.set(e.pointerId, [e.clientX, e.clientY]);
    if (down.size === 1) moved = false;
  });
  svg.addEventListener('pointermove', (e) => {
    const last = down.get(e.pointerId);
    if (!last) return;
    const r = svg.getBoundingClientRect(), scale = v.w / r.width;
    if (down.size === 1) {
      const dx = e.clientX - last[0], dy = e.clientY - last[1];
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!moved) { moved = true; svg.setPointerCapture(e.pointerId); map.classList.add('is-dragging'); }
      pan(-dx * scale, -dy * scale);
    } else if (down.size === 2) {
      const [a, b] = [...down.values()];
      const other = a === last ? b : a;
      const d = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      if (pinch) zoom(d / pinch, ...at((e.clientX + other[0]) / 2, (e.clientY + other[1]) / 2));
      pinch = d;
      moved = true;
    }
    down.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const up = (e) => {
    down.delete(e.pointerId);
    pinch = 0;
    if (!down.size) map.classList.remove('is-dragging');
  };
  svg.addEventListener('pointerup', up);
  svg.addEventListener('pointercancel', up);
  svg.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);

  map.addEventListener('keydown', (e) => {
    if (e.target.closest('.map-controls') && (e.key === 'Enter' || e.key === ' ')) return;
    const step = v.w / 8;
    const keys = { '+': () => zoom(1.5), '=': () => zoom(1.5), '-': () => zoom(1 / 1.5), '0': () => reset.click(),
      ArrowLeft: () => pan(-step, 0), ArrowRight: () => pan(step, 0), ArrowUp: () => pan(0, -step), ArrowDown: () => pan(0, step) };
    if (!keys[e.key] || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    keys[e.key]();
  });
  // Tabbing to a dot outside the visible part brings it into view.
  map.addEventListener('focusin', (e) => {
    const c = e.target.closest?.('a[data-n]')?.querySelector('circle');
    if (!c) return;
    const x = +c.getAttribute('cx'), y = +c.getAttribute('cy'), h = (v.w * H) / W;
    if (x < v.x || x > v.x + v.w || y < v.y || y > v.y + h) { v.x = x - v.w / 2; v.y = y - h / 2; apply(); }
  });
  apply();
}
drawGraphs();
onChange(railWide, drawGraphs);

// ---------- contents marker ----------
const tocLinks = [...document.querySelectorAll('.toc a[href^="#"]')];
const targets = tocLinks.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
let marked = null, queued = false;
function mark() {
  queued = false;
  let here = null;
  if (railWide.matches) targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < 140) here = tocLinks[i]; });
  if (here === marked) return;
  marked?.classList.remove('is-here');
  here?.classList.add('is-here');
  marked = here;
}
if (tocLinks.length) {
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  onChange(railWide, mark);
  mark();
}

// ---------- tree position: the current page in view (the column scrolls, not the window) ----------
const nav = document.querySelector('.site-nav');
const currentLink = nav?.querySelector('.tree a[aria-current="page"]');
if (sideWide.matches && currentLink) {
  const n = nav.getBoundingClientRect(), c = currentLink.getBoundingClientRect();
  if (c.top < n.top || c.bottom > n.bottom) nav.scrollTop += c.top - n.top - nav.clientHeight / 3;
}

// ---------- search in the tree ----------
const box = document.querySelector('.site-search input');
if (box && nav) {
  let index = null, loading = null;
  const list = document.createElement('ol');
  list.className = 'search-results';
  list.hidden = true;
  const status = document.createElement('p');
  status.className = 'nav-search-status';
  status.setAttribute('role', 'status');
  status.hidden = true;
  nav.prepend(status, list);
  const hideTree = (hide) => {
    for (const el of nav.querySelectorAll('.tree, .nav-extra')) el.hidden = hide;
  };
  const marked = (tag, className, text, terms) => {
    const el = document.createElement(tag);
    el.className = className;
    for (const [part, hit] of terms ? bhHighlightParts(text, terms) : [[text, false]]) {
      if (!hit) { el.append(part); continue; }
      const m = document.createElement('mark');
      m.textContent = part;
      el.append(m);
    }
    return el;
  };
  const show = () => {
    const q = box.value.trim();
    if (!q || !sideWide.matches) {
      list.hidden = status.hidden = true;
      hideTree(false);
      return;
    }
    hideTree(true);
    if (!index) {
      status.textContent = loading ? 'Loading…' : 'Search is not available right now';
      status.hidden = false;
      return;
    }
    const hits = bhSearch(index, q, 14);
    list.replaceChildren(...hits.map(({ doc }) => {
      const [url, title, , section] = index.d[doc];
      const a = document.createElement('a');
      a.href = url;
      a.append(marked('span', 'search-title', title, hits.terms));
      if (section) a.append(marked('span', 'search-section', section, null));
      const li = document.createElement('li');
      li.append(a);
      return li;
    }));
    list.hidden = !hits.length;
    status.hidden = hits.length > 0;
    status.textContent = `No page matches “${q}”`;
  };
  box.addEventListener('focus', () => {
    loading ??= fetch(base + 'search-index.json').then((r) => r.json()).then((json) => { index = json; show(); }, () => {
      loading = null; // try again on the next focus
      list.hidden = true;
      hideTree(false);
      status.textContent = 'Search is not available right now';
      status.hidden = false;
    });
  });
  box.addEventListener('input', show);
  // Arrow keys: Down from the box to the first result, Up/Down between results, Up from the first
  // (or Escape) back to the box. Enter opens a result as any link does.
  const results = () => (list.hidden ? [] : [...list.querySelectorAll('a')]);
  box.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' || e.altKey || e.ctrlKey || e.metaKey) return;
    const first = results()[0];
    if (!first) return;
    e.preventDefault();
    first.focus();
  });
  list.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const links = results(), i = links.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowDown') links[Math.min(i + 1, links.length - 1)].focus();
    else if (e.key === 'ArrowUp') (i === 0 ? box : links[i - 1]).focus();
    else if (e.key === 'Escape') box.focus();
    else return;
    e.preventDefault();
  });
  onChange(sideWide, show); // below 940 px the tree comes back
}

// ---------- link previews ----------
if (matchMedia('(hover: hover)').matches) {
  const pages = new Map(); // url -> Promise<{ path, title, text } | null>
  let card = null, timer = 0, over = null, hover = 0; // hover: counts hovers, so a late answer for an old one is dropped
  const read = (url) => {
    if (!pages.has(url)) {
      pages.set(url, fetch(url).then((r) => (r.ok ? r.text() : null)).then((html) => {
        if (!html) return null;
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const body = doc.querySelector('.page-body');
        const title = doc.querySelector('.page-header h1')?.textContent.trim();
        const text = [...(body?.querySelectorAll('p, li') ?? [])].map((p) => p.textContent.trim()).filter(Boolean).join(' ').replace(/\s+/g, ' ');
        if (!title || !text) return null;
        const crumbs = [...doc.querySelectorAll('.breadcrumbs li')].slice(1).map((li) => li.textContent.trim());
        return { path: crumbs.join(' / '), title, text: text.length > 230 ? text.slice(0, 229).replace(/\s+\S*$/, '') + '…' : text };
      }).catch(() => null));
    }
    return pages.get(url);
  };
  const hide = () => {
    hover++;
    clearTimeout(timer);
    over = null;
    card?.remove();
    card = null;
  };
  const internal = (a) =>
    a.origin === location.origin && a.pathname.startsWith(base) && !/\.[a-z0-9]+$/i.test(a.pathname) &&
    !(a.pathname === location.pathname && a.hash);
  document.addEventListener('mouseover', (e) => {
    const a = e.target.closest?.('.page-body a[href], .linked a[href], .browse a[href]');
    if (a === over) return;
    hide();
    if (!a || !sideWide.matches || !internal(a)) return;
    over = a;
    const mine = ++hover;
    timer = setTimeout(async () => {
      const info = await read(a.href.replace(/#.*$/, ''));
      if (!info || hover !== mine) return;
      card = document.createElement('div');
      card.className = 'preview';
      card.setAttribute('aria-hidden', 'true');
      for (const [cls, text] of [['preview-section', info.path], ['preview-title', info.title], ['preview-text', info.text]]) {
        if (!text) continue;
        const p = document.createElement('p');
        p.className = cls;
        p.textContent = text;
        card.append(p);
      }
      document.body.append(card);
      const r = a.getBoundingClientRect(), h = card.offsetHeight, w = card.offsetWidth;
      const below = r.bottom + 8 + h <= innerHeight - 12;
      card.style.top = `${below ? r.bottom + 8 : Math.max(12, r.top - 8 - h)}px`;
      card.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left))}px`;
    }, 350);
  });
  addEventListener('scroll', hide, { passive: true });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
}
