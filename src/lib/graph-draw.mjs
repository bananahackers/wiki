// Draws the link graph as SVG in the browser (src/scripts/wide.mjs), from /graph.json.
// Plain SVG with real links. The layout uses no randomness, so a page always gets the same
// picture. Runs only as a module script, so modern JavaScript is fine; KaiOS 2.5 never loads it.

/** /graph.json -> nodes with numbers as ids: { id, url, label, section, out: Set, in: Set }[] */
export function readGraph(json) {
  const nodes = json.p.map(([url, label, section], id) => ({ id, url, label, section, out: new Set(), in: new Set() }));
  for (const [from, to] of json.e) {
    nodes[from].out.add(to);
    nodes[to].in.add(from);
  }
  return nodes;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const short = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s);
const r1 = (n) => Math.round(n * 10) / 10;
const dotR = (p, max) => Math.min(max, 3.5 + Math.sqrt(p.in.size) * 1.1);

/** Small force layout. nodes: {x,y,r,fixed?,cx?,cy?}; edges: [i,j,k?]. Mutates nodes. */
function layout(nodes, edges, { w, h, pad, link, push, pull, steps }) {
  for (let s = 0; s < steps; s++) {
    const cool = 1 - s / steps;
    const fx = nodes.map(() => 0), fy = nodes.map(() => 0);
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        let dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
        if (!dx && !dy) { dx = 0.1 * (i - j); dy = 0.1; }
        const d = Math.sqrt(dx * dx + dy * dy);
        const min = nodes[i].r + nodes[j].r + 7;
        const f = push / (d * d) + (d < min ? (min - d) * 0.6 : 0);
        fx[i] += (dx / d) * f; fy[i] += (dy / d) * f;
        fx[j] -= (dx / d) * f; fy[j] -= (dy / d) * f;
      }
    }
    for (const [i, j, k = 1] of edges) {
      const dx = nodes[j].x - nodes[i].x, dy = nodes[j].y - nodes[i].y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1, f = (d - link) * 0.05 * k;
      fx[i] += (dx / d) * f; fy[i] += (dy / d) * f;
      fx[j] -= (dx / d) * f; fy[j] -= (dy / d) * f;
    }
    nodes.forEach((n, i) => {
      if (n.fixed) return;
      fx[i] += (n.cx - n.x) * pull; fy[i] += (n.cy - n.y) * pull;
      const m = Math.sqrt(fx[i] * fx[i] + fy[i] * fy[i]) || 1, step = Math.min(m, 9 * cool + 0.2);
      n.x = Math.max(pad, Math.min(w - pad, n.x + (fx[i] / m) * step));
      n.y = Math.max(pad, Math.min(h - pad, n.y + (fy[i] / m) * step));
    });
  }
}

/** Stretch the laid-out nodes to fill the picture, leaving `px`/`py` around them. */
function fit(nodes, w, h, px, py) {
  for (const [k, size, pad] of [['x', w, px], ['y', h, py]]) {
    const v = nodes.map((n) => n[k]), lo = Math.min(...v), span = Math.max(...v) - lo;
    for (const n of nodes) n[k] = span < 1 ? size / 2 : pad + ((n[k] - lo) / span) * (size - 2 * pad);
  }
}

/** Keep a centred label of `text` inside the picture. */
const labelX = (x, text, w, size) => {
  const half = (text.length * size * 0.56) / 2 + 6;
  return half * 2 > w ? w / 2 : Math.max(half, Math.min(w - half, x));
};

/** The page and everything one link away, in either direction. Returns '' if nothing is linked. */
export function localGraph(graph, id, { w = 280, h = 240 } = {}) {
  const me = graph[id];
  const ids = [...new Set([...me.out, ...me.in])].sort((a, b) => a - b);
  if (!ids.length) return '';
  const near = ids.map((n) => graph[n]);
  const nodes = [{ x: w / 2, y: h / 2, r: 8, fixed: true }];
  near.forEach((p, i) => {
    const a = (i / near.length) * 2 * Math.PI - Math.PI / 2;
    nodes.push({ x: w / 2 + Math.cos(a) * 80, y: h / 2 + Math.sin(a) * 70, cx: w / 2, cy: h / 2, r: dotR(p, 8) });
  });
  const cross = [];
  near.forEach((p, i) => near.forEach((q, j) => { if (i < j && (p.out.has(q.id) || q.out.has(p.id))) cross.push([i + 1, j + 1, 0.5]); }));
  layout(nodes, [...near.map((_, i) => [0, i + 1]), ...cross], { w, h, pad: 22, link: near.length > 12 ? 92 : 78, push: near.length > 12 ? 420 : 900, pull: 0.004, steps: 260 });
  if (near.length > 2) fit(nodes, w, h, 34, 34);
  const { x: X, y: Y } = nodes[0];
  const quiet = near.length > 6 ? ' class="quiet"' : '';
  let s = `<svg class="graph-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">`;
  s += '<g>' + cross.map(([i, j]) => `<line x1="${r1(nodes[i].x)}" y1="${r1(nodes[i].y)}" x2="${r1(nodes[j].x)}" y2="${r1(nodes[j].y)}"></line>`).join('') + '</g>';
  s += `<g${quiet}>` + near.map((p, i) => {
    const n = nodes[i + 1], t = short(p.label, 34);
    const below = n.y < Y ? -n.r - 6 : n.r + 14;
    return `<a href="${esc(p.url)}" tabindex="-1"><line x1="${r1(X)}" y1="${r1(Y)}" x2="${r1(n.x)}" y2="${r1(n.y)}"></line>`
      + `<circle cx="${r1(n.x)}" cy="${r1(n.y)}" r="${r1(n.r)}"></circle>`
      + `<text x="${r1(labelX(n.x, t, w, 11))}" y="${r1(n.y + below)}">${esc(t)}</text></a>`;
  }).join('') + '</g>';
  const t = short(me.label, 34);
  return s + `<g class="here"><circle cx="${r1(X)}" cy="${r1(Y)}" r="8"></circle><text x="${r1(labelX(X, t, w, 11.5))}" y="${r1(Y + 23)}">${esc(t)}</text></g></svg>`;
}

/**
 * Every page, grouped by section. `centres`: section -> [x, y] in 0..1; `names`: section -> name.
 * `bare`: dots and lines only, no names or links (the small picture on the home page).
 * Returns { svg, edges }; edges are [from, to] by page number, one per linked pair.
 */
export function fullGraph(graph, { centres, names, w = 1120, h = 820, labelFrom = 6, bare = false }) {
  const list = graph;
  const nodes = list.map((p, i) => {
    const [cx, cy] = centres[p.section] ?? [0.5, 0.5], a = i * 2.39996;
    return { x: cx * w + Math.cos(a) * (20 + (i % 9) * 9), y: cy * h + Math.sin(a) * (20 + (i % 9) * 9), cx: cx * w, cy: cy * h, r: dotR(p, 10) };
  });
  const edges = [];
  for (const p of list) for (const to of p.out) if (!(list[to].out.has(p.id) && to < p.id)) edges.push([p.id, to, list[to].section === p.section ? 0.35 : 0.004]);
  layout(nodes, edges, { w, h, pad: 26, link: 50, push: 620, pull: 0.03, steps: 320 });
  fit(nodes, w, h, 44, 56);
  const pts = list.map((p, i) => ({ id: p.id, url: p.url, label: p.label, section: p.section, x: r1(nodes[i].x), y: r1(nodes[i].y), r: r1(nodes[i].r), named: false, links: p.in.size }));
  const path = `<path class="all" d="${edges.map(([i, j]) => `M${pts[i].x} ${pts[i].y}L${pts[j].x} ${pts[j].y}`).join('')}"></path>`;
  if (bare) {
    return { svg: `<svg class="graph-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${path}${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${p.r}"></circle>`).join('')}</svg>`, edges: [] };
  }
  // Section names first, then page names from the most linked page down; a name that would cover
  // another name is left out (it still shows on hover).
  const boxes = [];
  const claim = (x, y, t, size) => {
    const b = [x - t.length * size * 0.3, y - size, x + t.length * size * 0.3, y + 4];
    if (boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false;
    boxes.push(b);
    return true;
  };
  const heads = Object.entries(names).flatMap(([sec, name]) => {
    const mine = pts.filter((p) => p.section === sec);
    if (!mine.length) return [];
    const x = labelX(mine.reduce((a, p) => a + p.x, 0) / mine.length, name, w, 16);
    const half = name.length * 5;
    let y = Math.min(...mine.map((p) => p.y)) - 18;
    while (y > 24 && pts.some((p) => Math.abs(p.x - x) < half + p.r && p.y > y - 18 && p.y < y + 8 + p.r)) y -= 4;
    y = Math.max(24, y);
    claim(x, y, name, 16);
    return [`<text class="group" x="${r1(x)}" y="${r1(y)}">${esc(name)}</text>`];
  });
  for (const p of [...pts].sort((a, b) => b.links - a.links)) {
    if (p.links >= labelFrom || p.section === 'home') p.named = claim(labelX(p.x, p.label, w, 10), p.y + p.r + 12, short(p.label, 34), 10);
  }
  let s = `<svg class="graph-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Map of all pages and the links between them">`;
  s += path;
  s += '<path class="hot" d="M0 0"></path>'; // set on hover, see hotPath()
  for (const named of [false, true]) {
    s += pts.filter((p) => p.named === named).map((p) => {
      const t = short(p.label, 34);
      return `<a href="${esc(p.url)}" data-n="${p.id}"${named ? '' : ' class="quiet"'}><circle cx="${p.x}" cy="${p.y}" r="${p.r}"></circle><text x="${r1(labelX(p.x, t, w, 10))}" y="${r1(p.y + p.r + 12)}">${esc(t)}</text></a>`;
    }).join('');
  }
  s += heads.join('');
  return { svg: s + '</svg>', edges: edges.map(([i, j]) => [i, j]), pts };
}

/** Path data for the links of page `n` on the map. */
export function hotPath(pts, edges, n) {
  return edges.filter(([i, j]) => i === n || j === n).map(([i, j]) => `M${pts[i].x} ${pts[i].y}L${pts[j].x} ${pts[j].y}`).join('') || 'M0 0';
}

/** Where the sections sit on the map (0..1). */
export const centres = { home: [0.36, 0.52], devices: [0.17, 0.3], root: [0.45, 0.2], sideloading: [0.4, 0.8], boot: [0.53, 0.5], backup: [0.12, 0.82], guides: [0.75, 0.8], development: [0.8, 0.26] };
