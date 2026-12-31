// Draws the link graph as SVG from /graph.json: on wide screens (src/scripts/wide.mjs) and in the
// KaiOS app (src/pages/app.js.ts serves this file with the `export` keywords removed, before
// app-ui.js). It must stay plain ES5: no let/const, arrow functions, template literals, spread or
// newer built-ins. The build computes the map's positions (mapLayout, written to graph.json as
// `xy`), so phones don't run the big layout. No randomness: a page always gets the same picture.

/** /graph.json -> nodes with numbers as ids: { id, url, label, section, out: Set, in: Set }[] */
export function readGraph(json) {
  var nodes = json.p.map(function (p, id) { return { id: id, url: p[0], label: p[1], section: p[2], out: new Set(), in: new Set() }; });
  json.e.forEach(function (e) {
    nodes[e[0]].out.add(e[1]);
    nodes[e[1]].in.add(e[0]);
  });
  return nodes;
}

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
function short(s, n) { return s.length > n ? s.slice(0, n - 1).replace(/\s+$/, '') + '…' : s; }
function r1(n) { return Math.round(n * 10) / 10; }
function dotR(p, max) { return Math.min(max, 3.5 + Math.sqrt(p.in.size) * 1.1); }
function setList(set) { var a = []; set.forEach(function (v) { a.push(v); }); return a; }

/** Small force layout. nodes: {x,y,r,fixed?,cx?,cy?}; edges: [i,j,k?]. Mutates nodes. */
function layout(nodes, edges, o) {
  var n = nodes.length, i, j, s;
  for (s = 0; s < o.steps; s++) {
    var cool = 1 - s / o.steps, fx = [], fy = [];
    for (i = 0; i < n; i++) { fx.push(0); fy.push(0); }
    for (i = 0; i < n; i++) {
      for (j = i + 1; j < n; j++) {
        var dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
        if (!dx && !dy) { dx = 0.1 * (i - j); dy = 0.1; }
        var d = Math.sqrt(dx * dx + dy * dy);
        var min = nodes[i].r + nodes[j].r + 7;
        var f = o.push / (d * d) + (d < min ? (min - d) * 0.6 : 0);
        fx[i] += (dx / d) * f; fy[i] += (dy / d) * f;
        fx[j] -= (dx / d) * f; fy[j] -= (dy / d) * f;
      }
    }
    edges.forEach(function (e) {
      var a = e[0], b = e[1], k = e[2] === undefined ? 1 : e[2];
      var dx = nodes[b].x - nodes[a].x, dy = nodes[b].y - nodes[a].y;
      var d = Math.sqrt(dx * dx + dy * dy) || 1, f = (d - o.link) * 0.05 * k;
      fx[a] += (dx / d) * f; fy[a] += (dy / d) * f;
      fx[b] -= (dx / d) * f; fy[b] -= (dy / d) * f;
    });
    nodes.forEach(function (p, i) {
      if (p.fixed) return;
      fx[i] += (p.cx - p.x) * o.pull; fy[i] += (p.cy - p.y) * o.pull;
      var m = Math.sqrt(fx[i] * fx[i] + fy[i] * fy[i]) || 1, step = Math.min(m, 9 * cool + 0.2);
      p.x = Math.max(o.pad, Math.min(o.w - o.pad, p.x + (fx[i] / m) * step));
      p.y = Math.max(o.pad, Math.min(o.h - o.pad, p.y + (fy[i] / m) * step));
    });
  }
}

/** Stretch the laid-out nodes to fill the picture, leaving `px`/`py` around them. */
function fit(nodes, w, h, px, py) {
  [['x', w, px], ['y', h, py]].forEach(function (a) {
    var k = a[0], size = a[1], pad = a[2];
    var v = nodes.map(function (p) { return p[k]; });
    var lo = Math.min.apply(null, v), span = Math.max.apply(null, v) - lo;
    nodes.forEach(function (p) { p[k] = span < 1 ? size / 2 : pad + ((p[k] - lo) / span) * (size - 2 * pad); });
  });
}

/** Keep a centred label of `text` inside the picture. */
function labelX(x, text, w, size) {
  var half = (text.length * size * 0.56) / 2 + 6;
  return half * 2 > w ? w / 2 : Math.max(half, Math.min(w - half, x));
}

/**
 * The page and everything one link away, in either direction. Returns '' if nothing is linked.
 * The linked pages are <a data-n="page number"> in page number order.
 */
export function localGraph(graph, id, opts) {
  var w = (opts && opts.w) || 280, h = (opts && opts.h) || 240;
  var me = graph[id], seen = {}, ids = [];
  setList(me.out).concat(setList(me.in)).forEach(function (n) { if (!seen[n]) { seen[n] = true; ids.push(n); } });
  ids.sort(function (a, b) { return a - b; });
  if (!ids.length) return '';
  var near = ids.map(function (n) { return graph[n]; });
  var nodes = [{ x: w / 2, y: h / 2, r: 8, fixed: true }];
  near.forEach(function (p, i) {
    var a = (i / near.length) * 2 * Math.PI - Math.PI / 2;
    nodes.push({ x: w / 2 + Math.cos(a) * 80, y: h / 2 + Math.sin(a) * 70, cx: w / 2, cy: h / 2, r: dotR(p, 8) });
  });
  var cross = [], edges = [];
  near.forEach(function (p, i) {
    edges.push([0, i + 1]);
    near.forEach(function (q, j) { if (i < j && (p.out.has(q.id) || q.out.has(p.id))) cross.push([i + 1, j + 1, 0.5]); });
  });
  layout(nodes, edges.concat(cross), { w: w, h: h, pad: 22, link: near.length > 12 ? 92 : 78, push: near.length > 12 ? 420 : 900, pull: 0.004, steps: 260 });
  if (near.length > 2) fit(nodes, w, h, 34, 34);
  var X = nodes[0].x, Y = nodes[0].y;
  function line(a, b) { return '<line x1="' + r1(a.x) + '" y1="' + r1(a.y) + '" x2="' + r1(b.x) + '" y2="' + r1(b.y) + '"></line>'; }
  var s = '<svg class="graph-svg" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">';
  s += '<g>' + cross.map(function (c) { return line(nodes[c[0]], nodes[c[1]]); }).join('') + '</g>';
  s += '<g' + (near.length > 6 ? ' class="quiet"' : '') + '>' + near.map(function (p, i) {
    var n = nodes[i + 1], t = short(p.label, 34);
    var below = n.y < Y ? -n.r - 6 : n.r + 14;
    return '<a href="' + esc(p.url) + '" data-n="' + p.id + '" tabindex="-1">' + line(nodes[0], n)
      + '<circle cx="' + r1(n.x) + '" cy="' + r1(n.y) + '" r="' + r1(n.r) + '"></circle>'
      + '<text x="' + r1(labelX(n.x, t, w, 11)) + '" y="' + r1(n.y + below) + '">' + esc(t) + '</text></a>';
  }).join('') + '</g>';
  var t = short(me.label, 34);
  return s + '<g class="here"><circle cx="' + r1(X) + '" cy="' + r1(Y) + '" r="8"></circle><text x="' + r1(labelX(X, t, w, 11.5)) + '" y="' + r1(Y + 23) + '">' + esc(t) + '</text></g></svg>';
}

/** Links of the map, one per linked pair: [from, to, strength] by page number. */
function mapEdges(graph) {
  var edges = [];
  graph.forEach(function (p) {
    p.out.forEach(function (to) {
      if (!(graph[to].out.has(p.id) && to < p.id)) edges.push([p.id, to, graph[to].section === p.section ? 0.35 : 0.004]);
    });
  });
  return edges;
}

/** Where every page sits on the map, [x, y] by page number. Run at build time (graph.json `xy`). */
export function mapLayout(graph, opts) {
  var w = opts.w || 1120, h = opts.h || 820;
  var nodes = graph.map(function (p, i) {
    var c = opts.centres[p.section] || [0.5, 0.5], a = i * 2.39996, d = 20 + (i % 9) * 9;
    return { x: c[0] * w + Math.cos(a) * d, y: c[1] * h + Math.sin(a) * d, cx: c[0] * w, cy: c[1] * h, r: dotR(p, 10) };
  });
  layout(nodes, mapEdges(graph), { w: w, h: h, pad: 26, link: 50, push: 620, pull: 0.03, steps: 320 });
  fit(nodes, w, h, 44, 56);
  return nodes.map(function (p) { return [r1(p.x), r1(p.y)]; });
}

/**
 * Every page, grouped by section. `centres`: section -> [x, y] in 0..1; `names`: section -> name;
 * `xy`: positions from mapLayout (computed here if missing, e.g. a graph.json from an older build).
 * `bare`: dots and lines only, no names or links (the small picture on the home page).
 * Returns { svg, edges, pts }; edges are [from, to] by page number, one per linked pair.
 */
export function fullGraph(graph, opts) {
  var w = opts.w || 1120, h = opts.h || 820, labelFrom = opts.labelFrom || 6, names = opts.names;
  var xy = opts.xy && opts.xy.length === graph.length ? opts.xy : mapLayout(graph, { centres: opts.centres, w: w, h: h });
  var edges = mapEdges(graph).map(function (e) { return [e[0], e[1]]; });
  var pts = graph.map(function (p, i) {
    return { id: p.id, url: p.url, label: p.label, section: p.section, x: xy[i][0], y: xy[i][1], r: r1(dotR(p, 10)), named: false, links: p.in.size };
  });
  var path = '<path class="all" d="' + edges.map(function (e) { return 'M' + pts[e[0]].x + ' ' + pts[e[0]].y + 'L' + pts[e[1]].x + ' ' + pts[e[1]].y; }).join('') + '"></path>';
  if (opts.bare) {
    return { svg: '<svg class="graph-svg" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true" focusable="false">' + path
      + pts.map(function (p) { return '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + p.r + '"></circle>'; }).join('') + '</svg>', edges: edges, pts: pts };
  }
  // Section names first, then page names from the most linked page down; a name that would cover
  // another name is left out (it still shows on hover).
  var boxes = [];
  function claim(x, y, t, size) {
    var b = [x - t.length * size * 0.3, y - size, x + t.length * size * 0.3, y + 4];
    if (boxes.some(function (o) { return b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]; })) return false;
    boxes.push(b);
    return true;
  }
  var heads = [];
  Object.keys(names).forEach(function (sec) {
    var name = names[sec], mine = pts.filter(function (p) { return p.section === sec; });
    if (!mine.length) return;
    var x = labelX(mine.reduce(function (a, p) { return a + p.x; }, 0) / mine.length, name, w, 16);
    var half = name.length * 5;
    var y = Math.min.apply(null, mine.map(function (p) { return p.y; })) - 18;
    while (y > 24 && pts.some(function (p) { return Math.abs(p.x - x) < half + p.r && p.y > y - 18 && p.y < y + 8 + p.r; })) y -= 4;
    y = Math.max(24, y);
    claim(x, y, name, 16);
    heads.push('<text class="group" x="' + r1(x) + '" y="' + r1(y) + '">' + esc(name) + '</text>');
  });
  pts.slice().sort(function (a, b) { return b.links - a.links; }).forEach(function (p) {
    if (p.links >= labelFrom || p.section === 'home') p.named = claim(labelX(p.x, p.label, w, 10), p.y + p.r + 12, short(p.label, 34), 10);
  });
  var s = '<svg class="graph-svg" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Map of all pages and the links between them">';
  s += path;
  s += '<path class="hot" d="M0 0"></path>'; // set on hover, see hotPath()
  [false, true].forEach(function (named) {
    s += pts.filter(function (p) { return p.named === named; }).map(function (p) {
      var t = short(p.label, 34);
      return '<a href="' + esc(p.url) + '" data-n="' + p.id + '"' + (named ? '' : ' class="quiet"') + '><circle cx="' + p.x + '" cy="' + p.y + '" r="' + p.r + '"></circle><text x="' + r1(labelX(p.x, t, w, 10)) + '" y="' + r1(p.y + p.r + 12) + '">' + esc(t) + '</text></a>';
    }).join('');
  });
  s += heads.join('');
  return { svg: s + '</svg>', edges: edges, pts: pts };
}

/** Path data for the links of page `n` on the map. */
export function hotPath(pts, edges, n) {
  return edges.filter(function (e) { return e[0] === n || e[1] === n; }).map(function (e) {
    return 'M' + pts[e[0]].x + ' ' + pts[e[0]].y + 'L' + pts[e[1]].x + ' ' + pts[e[1]].y;
  }).join('') || 'M0 0';
}

/** Where the sections sit on the map (0..1). */
export var centres = { home: [0.36, 0.52], devices: [0.17, 0.3], root: [0.45, 0.2], sideloading: [0.4, 0.8], boot: [0.53, 0.5], backup: [0.12, 0.82], guides: [0.75, 0.8], development: [0.8, 0.26] };
