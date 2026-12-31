// Image viewer for the pictures in the text (the <a class="img-view"> links that
// scripts/images.mjs adds): the picture over the whole window, with zoom (wheel, pinch, double
// click, + and -) and moving (drag, arrow keys). Loaded as a module script, so Gecko 48 (KaiOS 2.5)
// skips it and the link opens the picture itself; the KaiOS app has its own viewer (app-ui.js).
// Back on a phone, Escape, the close button or a click beside the picture close it.
import { imageView } from '../lib/image-view.mjs';

const app = () => document.documentElement.classList.contains('k-app');

document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a.img-view');
  if (!a || app() || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  open(a);
});

function open(a) {
  const pic = a.querySelector('img');
  const label = pic?.getAttribute('alt') || pic?.getAttribute('title') || '';
  const node = document.createElement('div');
  node.className = 'viewer';
  node.setAttribute('role', 'dialog');
  node.setAttribute('aria-modal', 'true');
  node.setAttribute('aria-label', label ? `Picture: ${label}` : 'Picture');
  const box = document.createElement('div');
  box.className = 'viewer-box';
  box.tabIndex = -1; // takes the focus on a click, so the keys keep working
  const note = document.createElement('p');
  note.className = 'viewer-note';
  note.textContent = 'Loading…';
  const img = document.createElement('img');
  img.alt = label;
  box.append(note, img);
  const bar = document.createElement('div');
  bar.className = 'viewer-bar';
  const caption = document.createElement('p');
  caption.className = 'viewer-caption';
  caption.textContent = label;
  bar.append(caption);
  const button = (text, name, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.title = name;
    b.setAttribute('aria-label', name);
    b.addEventListener('click', fn);
    bar.append(b);
    return b;
  };
  const out = button('−', 'Zoom out', () => { view?.zoom(1 / 1.6); update(); });
  const inn = button('+', 'Zoom in', () => { view?.zoom(1.6); update(); });
  const fit = button('Fit', 'Fit to the window', () => { view?.reset(); update(); });
  const full = document.createElement('a');
  full.href = a.href;
  full.textContent = 'Original';
  const size = a.dataset.size?.replace('x', ' × ');
  if (size) full.title = `The original file, ${size} pixels`;
  bar.append(full);
  const close = button('×', 'Close', () => done());
  close.className = 'viewer-close';
  node.append(box, bar);

  let view = null;
  const update = () => {
    out.disabled = fit.disabled = !view?.canZoomOut();
    inn.disabled = !view?.canZoomIn();
    node.classList.toggle('is-zoomed', !!view?.canZoomOut());
  };
  update();
  img.addEventListener('load', () => {
    note.remove();
    view = imageView(box, img);
    update();
  });
  img.addEventListener('error', () => { note.textContent = 'The picture couldn’t load.'; });
  img.src = a.href;

  const root = document.documentElement, scroll = root.style.overflow;
  root.style.overflow = 'hidden';
  document.body.append(node);
  close.focus();

  // Back (phones) closes the viewer: it gets its own history entry.
  history.pushState({ viewer: true }, '');
  let closed = false;
  const onPop = () => done(true);
  addEventListener('popstate', onPop);
  addEventListener('resize', onResize);
  function onResize() { view?.reset(); update(); }
  function done(popped) {
    if (closed) return;
    closed = true;
    removeEventListener('popstate', onPop);
    removeEventListener('resize', onResize);
    node.remove();
    root.style.overflow = scroll;
    a.focus();
    if (!popped) history.back();
  }

  node.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') { e.preventDefault(); done(); return; }
    if (e.key === 'Tab') { // stay inside the viewer
      const stops = [...bar.querySelectorAll('button:not(:disabled), a')];
      const i = stops.indexOf(document.activeElement);
      e.preventDefault();
      stops[(i + (e.shiftKey ? stops.length - 1 : 1)) % stops.length].focus();
      return;
    }
    if (!view || (e.target.closest('.viewer-bar') && (e.key === 'Enter' || e.key === ' '))) return;
    const step = Math.max(box.clientWidth, box.clientHeight) / 8;
    const keys = { '+': () => view.zoom(1.6), '=': () => view.zoom(1.6), '-': () => view.zoom(1 / 1.6), '0': () => view.reset(),
      ArrowLeft: () => view.pan(step, 0), ArrowRight: () => view.pan(-step, 0), ArrowUp: () => view.pan(0, step), ArrowDown: () => view.pan(0, -step) };
    if (!keys[e.key]) return;
    e.preventDefault();
    keys[e.key]();
    update();
  });

  const at = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  box.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (!view) return;
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; // lines -> pixels
    view.zoom(Math.exp(-d * 0.002), ...at(e));
    update();
  }, { passive: false });
  box.addEventListener('dblclick', (e) => {
    if (!view) return;
    if (view.canZoomOut()) view.reset();
    else view.zoom(2.5, ...at(e));
    update();
  });

  // One pointer drags, two pinch. A press that doesn't move, beside the picture, closes.
  const down = new Map();
  let moved = false, pinch = 0, beside = false;
  box.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    down.set(e.pointerId, [e.clientX, e.clientY]);
    if (down.size === 1) { moved = false; beside = e.target === box; box.focus({ preventScroll: true }); }
    box.setPointerCapture(e.pointerId); // after this, every event's target is the box
  });
  box.addEventListener('pointermove', (e) => {
    const last = down.get(e.pointerId);
    if (!last || !view) return;
    if (down.size === 1) {
      const dx = e.clientX - last[0], dy = e.clientY - last[1];
      if (!moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      moved = true;
      node.classList.add('is-dragging');
      view.pan(dx, dy);
    } else if (down.size === 2) {
      const other = [...down.entries()].find(([id]) => id !== e.pointerId)[1];
      const d = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      const r = box.getBoundingClientRect();
      if (pinch) view.zoom(d / pinch, (e.clientX + other[0]) / 2 - r.left, (e.clientY + other[1]) / 2 - r.top);
      pinch = d;
      moved = true;
      update();
    }
    down.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const up = (e) => {
    if (!down.delete(e.pointerId)) return;
    pinch = 0;
    if (down.size) return;
    node.classList.remove('is-dragging');
    if (!moved && beside && e.type === 'pointerup') done();
  };
  box.addEventListener('pointerup', up);
  box.addEventListener('pointercancel', up);
  img.addEventListener('dragstart', (e) => e.preventDefault());
}
