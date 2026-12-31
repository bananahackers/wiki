// KaiOS app mode: the wiki installed as a hosted app (manifest.webapp, started with ?app=1), where
// both softkeys and the D-pad belong to the page. Served as /app.js after search-core.mjs (see
// src/pages/app.js.ts), and only loaded when the app flag is set (WikiPage.astro), so other
// visitors never download it. Plain ES5 for KaiOS 2.5 (Gecko 48).
//
// It runs in <head>: it sets the k-app class at once (src/styles/kaios.css hides the site header
// and shows the softkey bar), and builds the rest when the page is parsed. If that fails, the class
// is removed again, so the normal page is left rather than a page the keys can't move in.
// Lists are built from what each page already has: .tree, .nav-extra, .toc, .linked; the graphs
// from /graph.json (src/lib/graph-draw.mjs, which /app.js includes).
(function () {
  var html = document.documentElement;
  var BAR = 30; // height of the softkey bar
  var STEP = 130; // most a key scrolls when no link is in reach
  var SIZES = { small: '87.5%', normal: '', large: '112.5%' };
  var SIZE_NAMES = { small: 'Small', normal: 'Normal', large: 'Large' };

  function stored(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* storage off: lasts for this page */ }
  }
  function hasClass(name) { return (' ' + html.className + ' ').indexOf(' ' + name + ' ') >= 0; }
  function setClass(name, on) {
    html.className = html.className.replace(new RegExp('\\s*\\b' + name + '\\b', 'g'), '') + (on ? ' ' + name : '');
  }
  function applySize(size) {
    html.style.fontSize = SIZES[size] || '';
    setClass('k-large', size === 'large');
  }
  setClass('k-app', true);
  applySize(stored('textsize', 'normal'));

  document.addEventListener('DOMContentLoaded', function () {
    try {
      start();
    } catch (e) {
      setClass('k-app', false);
      html.style.fontSize = '';
      if (window.console) console.error(e);
    }
  });

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function el(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text) e.appendChild(document.createTextNode(text));
    return e;
  }
  function trim(s) { return (s || '').replace(/^\s+|\s+$/g, '').replace(/\s+/g, ' '); }
  function isExternal(a) { return a.hostname && a.hostname !== location.hostname; }
  /** Follow a link: external ones open in the browser, the app stays. */
  function follow(href, external) {
    if (external) window.open(href);
    else location.href = href;
  }

  function start() {
    var bar = el('div', 'softkeys');
    var lsk = el('span', 'lsk'), csk = el('span', 'csk'), rsk = el('span', 'rsk');
    bar.setAttribute('aria-hidden', 'true');
    bar.appendChild(lsk); bar.appendChild(csk); bar.appendChild(rsk);
    function keys(l, c, r) {
      lsk.textContent = l; csk.textContent = c; rsk.textContent = r;
    }

    prepareText();
    var panel = null; // the open menu, search or map, or null while reading
    var tocLinks = document.querySelectorAll('.toc a[href^="#"]');
    var mapLink = mapPage();
    restoreStop();
    if (mapLink && !currentStop()) mapLink.focus();
    document.body.appendChild(bar); // last, so a failure above leaves no bar on the normal page
    readingKeys();

    document.addEventListener('keydown', function (e) {
      var key = e.key;
      // On a computer, Ctrl + Left/Right stand in for the softkeys.
      if (e.ctrlKey && key === 'ArrowLeft') key = 'SoftLeft';
      else if (e.ctrlKey && key === 'ArrowRight') key = 'SoftRight';
      else if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.repeat && (key === 'SoftLeft' || key === 'SoftRight' || key === 'Enter')) { e.preventDefault(); return; }
      if (press(key)) e.preventDefault();
    }, true);
    function press(key) { return panel ? panel.key(key) : reading(key); }

    // In a desktop browser the labels can be clicked. Keeping mousedown from taking the focus
    // leaves the current link or the search box as it was, the same as a key press.
    bar.addEventListener('mousedown', function (e) { e.preventDefault(); });
    // A click on a picture (on a computer) opens the same viewer as Centre.
    document.addEventListener('click', function (e) {
      var a = e.target;
      while (a && a.tagName !== 'A') a = a.parentNode;
      if (!a || !isPicture(a) || panel) return;
      e.preventDefault();
      a.focus();
      openViewer(a);
    });
    bar.addEventListener('click', function (e) {
      var t = e.target, key = t === lsk ? 'SoftLeft' : t === csk ? 'Enter' : t === rsk ? 'SoftRight' : null;
      if (key && t.textContent) press(key);
    });

    // ---------- reading ----------
    function reading(key) {
      if (key === 'ArrowDown' || key === 'ArrowUp') move(key === 'ArrowDown' ? 1 : -1);
      else if (key === 'ArrowRight') toHeading(here() + 1);
      else if (key === 'ArrowLeft') previousHeading();
      else if (key === 'Enter') {
        var a = currentStop();
        if (a && a === mapLink) { openMap(); return true; }
        if (a && isPicture(a)) { openViewer(a); return true; }
        if (a) { rememberStop(a); follow(a.href, isExternal(a)); }
        else if (tocLinks.length) { openMenu('contents'); return true; }
        else return true;
      }
      else if (key === 'SoftLeft') { openSearch(); return true; }
      else if (key === 'SoftRight') { openMenu(); return true; }
      else return false; // Back leaves the page as usual; at the start it leaves the app
      readingKeys();
      return true;
    }
    function readingKeys() {
      var a = currentStop();
      keys('Search', a ? (isPicture(a) ? 'VIEW' : 'OPEN') : tocLinks.length ? 'CONTENTS' : '', 'Menu');
    }
    // Back to a page selects the link that was followed from it again.
    function rememberStop(a) {
      try { sessionStorage.setItem('bh-app-stop', location.pathname + ' ' + stops().indexOf(a)); } catch (e) { /* not kept */ }
    }
    function restoreStop() {
      var s;
      try { s = (sessionStorage.getItem('bh-app-stop') || '').split(' '); } catch (e) { return; }
      if (s[0] !== location.pathname) return;
      var a = stops()[+s[1]];
      if (a && onScreen(a)) a.focus();
    }

    // ---------- panels: menu and search ----------
    function closePanel() {
      if (!panel) return;
      document.body.removeChild(panel.node);
      setClass('k-panel-open', false);
      var back = panel.from;
      panel = null;
      if (back && back.focus) back.focus();
      readingKeys();
    }
    function showPanel(p) {
      if (panel) { p.from = panel.from; document.body.removeChild(panel.node); }
      else p.from = currentStop();
      panel = p;
      document.body.appendChild(p.node);
      setClass('k-panel-open', true);
    }

    /** A scrolling list of rows; `rows`: { label, sub, end, more, current, indent, head, run }. */
    function rowList(rows, selected) {
      var ul = el('ul', 'k-list'), links = [], at = 0;
      rows.forEach(function (r) {
        var li = el('li');
        ul.appendChild(li);
        if (r.head) {
          li.appendChild(el('div', 'k-head', r.head));
        } else {
          var a = el('a', 'k-row' + (r.current ? ' is-current' : '') + (r.indent ? ' is-3' : ''));
          a.href = r.href || '#';
          if (r.current) a.appendChild(el('span', 'k-dot'));
          var label = el('span', 'k-label');
          if (r.parts) r.parts.forEach(function (p) {
            if (p[1]) label.appendChild(el('mark', '', p[0])); else label.appendChild(document.createTextNode(p[0]));
          });
          else label.appendChild(document.createTextNode(r.label));
          if (r.sub) label.appendChild(el('span', 'k-sub', r.sub));
          a.appendChild(label);
          if (r.end !== undefined) a.appendChild(el('span', 'k-end', String(r.end)));
          if (r.more) a.appendChild(el('span', 'k-more'));
          a.row = r;
          links.push(a);
          li.appendChild(a);
        }
      });
      if (selected >= 0 && selected < links.length) at = selected;
      return {
        node: ul,
        rows: links,
        at: function () { return at; },
        row: function () { return links[at] && links[at].row; },
        select: function (i) {
          if (!links.length) return;
          if (links[at]) links[at].className = links[at].className.replace(/\s*is-focus/g, '');
          at = (i + links.length) % links.length;
          var a = links[at];
          a.className += ' is-focus';
          a.focus();
          // Keep the row in view by scrolling the list, never the page.
          var top = a.offsetTop, bottom = top + a.offsetHeight;
          if (at === 0) ul.scrollTop = 0;
          else if (top < ul.scrollTop) ul.scrollTop = top;
          else if (bottom > ul.scrollTop + ul.clientHeight) ul.scrollTop = bottom - ul.clientHeight;
        },
      };
    }

    // ---------- menu: Wiki, Contents, Linked and Graph tabs ----------
    var TABS = [['wiki', 'Wiki'], ['contents', 'Contents'], ['linked', 'Linked'], ['graph', 'Graph']];
    var wiki = readWiki();

    function openMenu(tab) {
      var node = el('div', 'k-panel'), tabs = el('div', 'k-tabs'), body = el('div', 'k-body');
      node.setAttribute('role', 'dialog');
      node.setAttribute('aria-label', 'Menu');
      node.appendChild(tabs);
      node.appendChild(body);
      var state = { wiki: { path: wiki.pathTo, at: -1 }, contents: { at: -1 }, linked: { at: 0 }, graph: { at: 0 } };
      var current = tab || 'wiki', list = null;
      var spots = null; // Graph tab: the linked pages clockwise from the top, then the map row
      var p = { node: node, key: key };
      function show() {
        tabs.innerHTML = '';
        TABS.forEach(function (t) { tabs.appendChild(el('span', t[0] === current ? 'is-on' : '', t[1])); });
        body.innerHTML = '';
        list = spots = null;
        if (current === 'graph') { graphTab(); return; }
        var rows = [], empty = '', at = state[current].at;
        if (current === 'wiki') {
          var level = state.wiki.path.length ? state.wiki.path[state.wiki.path.length - 1] : null;
          if (level) {
            rows.push({ head: level.label });
            // A folder's own page; "About this wiki" and "Display" have none.
            if (level.href) rows.push({ label: 'Overview', href: level.href, current: level.current, external: level.external });
          }
          (level ? level.kids : wiki.top).forEach(function (n) { rows.push(wikiRow(n)); });
          if (at < 0) {
            at = 0;
            var pick = state.wiki.pick || wiki.here;
            rows.filter(function (r) { return !r.head; }).forEach(function (r, i) { if (r.node === pick || (r.label === 'Overview' && pick === level)) at = i; });
          }
        } else if (current === 'contents') {
          each(tocLinks, function (a) {
            rows.push({ label: trim(a.textContent), href: a.getAttribute('href'), indent: a.parentNode.className.indexOf('toc-3') >= 0, hash: true });
          });
          empty = 'This page has no sections.';
          if (at < 0) at = Math.max(0, readingIndex());
        } else {
          each(document.querySelectorAll('.page > .linked a'), function (a) { // not the map's list of unlinked pages
            var t = a.querySelector('.linked-title'), s = a.querySelector('.linked-section');
            rows.push({ label: trim((t || a).textContent), sub: s ? trim(s.textContent) : '', href: a.href });
          });
          empty = 'No page links here yet.';
        }
        if (!rows.length) body.appendChild(el('p', 'k-empty', empty));
        list = rowList(rows, at);
        body.appendChild(list.node);
        list.select(list.at());
        state[current].at = list.at();
        menuKeys();
      }
      function wikiRow(n) {
        if (n.setting) return { label: n.label, end: n.value(), setting: n, node: n };
        return { label: n.label, href: n.href, current: n.current, end: n.kids ? n.kids.length : undefined, more: !!n.kids, node: n, external: n.external };
      }
      // The page and the pages one link away (the "Nearby pages" of wide screens). Up/Down go round
      // the linked pages, then to the full map.
      function graphTab() {
        body.appendChild(el('p', 'k-empty', 'Loading…'));
        menuKeys();
        loadGraph(function (g) {
          if (panel !== p || current !== 'graph') return;
          body.innerHTML = '';
          if (!g) { body.appendChild(el('p', 'k-empty', 'The graph couldn’t load. Check your connection.')); return; }
          var box = el('div', 'k-graph'), row = el('a', 'k-row'), label = el('span', 'k-label', 'Full map');
          row.href = withBase('/map/');
          label.appendChild(el('span', 'k-sub', 'Every page and its links'));
          row.appendChild(label);
          body.appendChild(box);
          body.appendChild(row);
          var svg = g.here >= 0 ? localGraph(g.nodes, g.here, { w: box.clientWidth || 240, h: Math.max(120, box.clientHeight) }) : '';
          spots = [];
          if (svg) {
            box.innerHTML = svg;
            var c = box.querySelector('.here circle'), X = +c.getAttribute('cx'), Y = +c.getAttribute('cy');
            each(box.querySelectorAll('a[data-n]'), function (a) {
              var d = a.querySelector('circle'), dx = +d.getAttribute('cx') - X, dy = +d.getAttribute('cy') - Y;
              spots.push({ node: a, url: g.nodes[+a.getAttribute('data-n')].url, turn: (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI) });
            });
            spots.sort(function (a, b) { return a.turn - b.turn; });
          } else box.appendChild(el('p', 'k-empty', 'No links to show for this page.'));
          spots.push({ node: row, map: true });
          graphSelect(Math.min(state.graph.at, spots.length - 1));
        });
      }
      function graphSelect(i) {
        var old = spots[state.graph.at];
        if (old) setNodeClass(old.node, old.map ? 'is-focus' : 'is-sel', false);
        state.graph.at = (i + spots.length) % spots.length;
        var s = spots[state.graph.at];
        setNodeClass(s.node, s.map ? 'is-focus' : 'is-sel', true);
        menuKeys();
      }
      function menuKeys() {
        if (current === 'graph') return keys('Search', spots ? 'OPEN' : '', 'Close');
        var r = list && list.row();
        keys('Search', !r ? '' : r.setting ? 'CHANGE' : 'OPEN', 'Close');
      }
      function key(k) {
        var r = list && list.row();
        if (current === 'graph' && (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter')) {
          var s = spots && spots[state.graph.at];
          if (!s) return true;
          if (k !== 'Enter') graphSelect(state.graph.at + (k === 'ArrowDown' ? 1 : -1));
          else if (s.map) openMap();
          else { closePanel(); follow(s.url, false); }
        } else if (k === 'ArrowDown' || k === 'ArrowUp') {
          list.select(list.at() + (k === 'ArrowDown' ? 1 : -1));
          state[current].at = list.at();
          menuKeys();
        } else if (k === 'ArrowRight' || k === 'ArrowLeft') {
          var i = 0;
          TABS.forEach(function (t, n) { if (t[0] === current) i = n; });
          current = TABS[(i + (k === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0];
          show();
        } else if (k === 'Enter') {
          if (!r) return true;
          if (r.setting) { r.setting.change(); show(); }
          else if (r.node && r.node.kids) { state.wiki.path = state.wiki.path.concat([r.node]); state.wiki.at = -1; state.wiki.pick = null; show(); }
          else if (r.hash) {
            // Scroll there directly: going through location.hash does nothing when the URL already
            // has that #, and the link selected before must not stay selected off screen.
            var target = document.getElementById(r.href.slice(1));
            panel.from = null;
            closePanel();
            if (target) window.scrollTo(0, window.pageYOffset + target.getBoundingClientRect().top - 8);
            if (history.replaceState) history.replaceState(null, '', r.href);
            readingKeys();
          }
          else { if (current === 'wiki' || current === 'linked') closePanel(); follow(r.href, r.external); }
        } else if (k === 'Backspace') {
          if (current === 'wiki' && state.wiki.path.length) {
            state.wiki.pick = state.wiki.path[state.wiki.path.length - 1];
            state.wiki.path = state.wiki.path.slice(0, -1);
            state.wiki.at = -1;
            show();
          } else closePanel();
        } else if (k === 'SoftLeft') openSearch();
        else if (k === 'SoftRight') closePanel();
        else return false;
        return true;
      }
      showPanel(p);
      show();
    }

    /** The page tree as data: { top, here, pathTo }. */
    function readWiki() {
      var here = null, pathTo = [];
      function read(ul, path) {
        var out = [];
        each(ul.children, function (li) {
          var d = null, a = null;
          each(li.children, function (c) { if (c.tagName === 'DETAILS') d = c; else if (c.tagName === 'A') a = c; });
          if (d) a = d.querySelector('summary a');
          if (!a) return;
          var n = { label: trim(a.textContent), href: a.href, current: a.getAttribute('aria-current') === 'page', external: isExternal(a) };
          if (d) {
            var sub = null;
            each(d.children, function (c) { if (c.tagName === 'UL') sub = c; });
            n.kids = sub ? read(sub, path.concat([n])) : [];
          }
          if (n.current) { here = n; pathTo = path; }
          out.push(n);
        });
        return out;
      }
      var tree = document.querySelector('.tree'), top = [];
      var home = { label: 'Home', href: document.querySelector('.site-title').href, current: location.pathname === document.querySelector('.site-title').pathname };
      top.push(home);
      if (home.current) here = home;
      if (tree) top = top.concat(read(tree, []));
      var about = { label: 'About this wiki', href: '', kids: [] };
      each(document.querySelectorAll('.nav-extra a'), function (a) {
        var n = { label: trim(a.textContent), href: a.href, current: a.getAttribute('aria-current') === 'page', external: isExternal(a) };
        if (n.current) { here = n; pathTo = [about]; }
        about.kids.push(n);
      });
      var display = { label: 'Display', href: '', kids: [
        { label: 'Dark theme', setting: true, value: function () { return hasClass('dark') ? 'On' : 'Off'; }, change: function () {
          var dark = !hasClass('dark');
          setClass('dark', dark);
          store('theme', dark ? 'dark' : 'light');
        } },
        { label: 'Text size', setting: true, value: function () { return SIZE_NAMES[stored('textsize', 'normal')] || 'Normal'; }, change: function () {
          var order = ['small', 'normal', 'large'], now = order.indexOf(stored('textsize', 'normal'));
          var next = order[(now + 1) % order.length];
          store('textsize', next);
          applySize(next);
        } },
      ] };
      top.push(about, display);
      return { top: top, here: here, pathTo: pathTo };
    }

    // ---------- search ----------
    var index = null, loading = false, failed = false, topPages = null;
    function load(url, done, fail) {
      var x = new XMLHttpRequest();
      x.open('GET', url);
      x.onload = function () {
        if (x.status !== 200) return fail();
        try { done(JSON.parse(x.responseText)); } catch (e) { fail(); }
      };
      x.onerror = fail;
      x.send();
    }
    function openSearch() {
      var node = el('div', 'k-panel'), box = el('div', 'k-search'), input = el('input', 'is-focus'), body = el('div', 'k-body');
      node.setAttribute('role', 'dialog');
      node.setAttribute('aria-label', 'Search');
      input.type = 'text';
      input.setAttribute('aria-label', 'Search the wiki');
      input.setAttribute('placeholder', 'Search');
      box.appendChild(input);
      node.appendChild(box);
      node.appendChild(body);
      var list = null, inList = false, p = { node: node, key: key };
      function results() {
        var q = trim(input.value), rows = [], note = '';
        body.innerHTML = '';
        if (!q) {
          // Before typing: the most linked pages.
          if (topPages) rows = topPages;
          else note = loading ? 'Loading…' : '';
        } else if (index) {
          var hits = bhSearch(index, q, 20);
          hits.forEach(function (h) {
            var d = index.d[h.doc];
            rows.push({ parts: bhHighlightParts(d[1], hits.terms), label: d[1], sub: d[3], href: d[0] });
          });
          if (!rows.length) note = 'No page matches “' + q + '”.';
        } else {
          // Until the index arrives (or if it can't): page titles from the tree.
          var low = q.toLowerCase();
          titles().forEach(function (n) { if (n.label.toLowerCase().indexOf(low) >= 0 && rows.length < 20) rows.push({ label: n.label, href: n.href }); });
          note = failed ? 'Search couldn’t load. Check your connection.' : 'Loading…';
        }
        if (note) body.appendChild(el('p', 'k-empty', note));
        list = rowList(rows, 0);
        body.appendChild(list.node);
        if (inList && rows.length) list.select(list.at());
        else inList = false;
        searchKeys();
      }
      function searchKeys() {
        if (inList) keys('Edit', 'OPEN', 'Menu');
        else if (input.value) keys('Cancel', list && list.rows.length ? 'RESULTS' : '', 'Clear');
        else keys('Cancel', '', '');
      }
      function toBox() {
        inList = false;
        if (list.rows[list.at()]) list.rows[list.at()].className = list.rows[list.at()].className.replace(/\s*is-focus/g, '');
        input.className = 'is-focus';
        input.focus();
        searchKeys();
      }
      function toList(i) {
        if (!list.rows.length) return;
        inList = true;
        input.className = '';
        list.select(i);
        searchKeys();
      }
      function key(k) {
        if (inList) {
          if (k === 'ArrowDown') list.select(list.at() + 1);
          else if (k === 'ArrowUp') { if (list.at() === 0) toBox(); else list.select(list.at() - 1); }
          else if (k === 'Enter') { var r = list.row(); closePanel(); follow(r.href, false); }
          else if (k === 'Backspace' || k === 'SoftLeft') toBox();
          else if (k === 'SoftRight') { closePanel(); openMenu(); }
          else return k === 'ArrowLeft' || k === 'ArrowRight';
          return true;
        }
        if (k === 'ArrowDown' || (k === 'Enter' && input.value)) { toList(0); return true; }
        if (k === 'Enter') return true;
        if (k === 'SoftLeft') { closePanel(); return true; }
        if (k === 'SoftRight') { input.value = ''; results(); return true; }
        if (k === 'Backspace' && !input.value) { closePanel(); return true; }
        if (k === 'ArrowUp') return true;
        return false; // typing, Left/Right in the text, Backspace deleting a character
      }
      input.addEventListener('input', results);
      showPanel(p);
      input.focus();
      results();
      if (!topPages) loadGraph(function (g) {
        if (!g) return;
        topPages = g.nodes.map(function (n) { return { label: n.label, sub: g.json.s[n.section] || '', href: n.url, n: n.in.size }; })
          .sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
        if (panel === p) results();
      });
      if (!index && !loading) {
        loading = true;
        load(withBase('/search-index.json'), function (json) {
          index = json; loading = false; failed = false;
          if (panel === p) results();
        }, function () {
          loading = false; failed = true;
          if (panel === p) results();
        });
      }
    }
    function titles() {
      var out = [];
      (function walk(list) { list.forEach(function (n) { if (n.href && !n.setting && !n.external) out.push(n); if (n.kids) walk(n.kids); }); })(wiki.top);
      return out;
    }
    function withBase(path) { return BH_BASE.replace(/\/+$/, '') + path; }

    // ---------- graphs ----------
    var graphData = null, graphWait = null;
    /** /graph.json, once per page: done({ json, nodes, here }), or done(null) if it can't load. */
    function loadGraph(done) {
      if (graphData) return done(graphData);
      if (graphWait) return graphWait.push(done);
      graphWait = [done];
      load(withBase('/graph.json'), function (json) {
        var nodes = readGraph(json), here = -1;
        nodes.forEach(function (n, i) { if (n.url === location.pathname) here = i; });
        graphData = { json: json, nodes: nodes, here: here };
        flush(graphData);
      }, function () { flush(null); }); // tried again next time
      function flush(g) {
        var wait = graphWait;
        graphWait = null;
        wait.forEach(function (fn) { fn(g); });
      }
    }
    /** SVG elements have no plain className. */
    function setNodeClass(node, name, on) {
      var c = (node.getAttribute('class') || '').replace(new RegExp('\\s*\\b' + name + '\\b', 'g'), '');
      node.setAttribute('class', c + (on ? ' ' + name : ''));
    }
    // On /map/ the picture needs the module script; here a link opens the map panel instead.
    function mapPage() {
      var note = document.querySelector('.graph-page .graph-note');
      if (!note) return null;
      var a = el('a', '', 'Open the map');
      a.href = '#map';
      note.innerHTML = '';
      note.appendChild(a);
      return a;
    }

    // The full map: every page at the positions the build computed (graph.json `xy`). The arrow
    // keys go to the nearest page in that direction, the view follows; the left softkey switches
    // between the whole map and a closer look, which names the selected page's links.
    var MAP_W = 1120, MAP_H = 820, CLOSE = 3;
    function openMap() {
      var node = el('div', 'k-panel'), cap = el('div', 'k-cap'), box = el('div', 'k-map');
      node.setAttribute('role', 'dialog');
      node.setAttribute('aria-label', 'Map of the wiki');
      node.appendChild(cap);
      node.appendChild(box);
      var p = { node: node, key: key }, g = null, pts, edges, dots, names, svg, at = 0, z = CLOSE, groups = [];
      showPanel(p);
      box.appendChild(el('p', 'k-empty', 'Loading…'));
      mapKeys();
      loadGraph(function (data) {
        if (panel !== p) return;
        box.innerHTML = '';
        if (!data) { box.appendChild(el('p', 'k-empty', 'The map couldn’t load. Check your connection.')); return; }
        g = data;
        var full = fullGraph(g.nodes, { centres: centres, names: {}, xy: g.json.xy, w: MAP_W, h: MAP_H, bare: true });
        pts = full.pts;
        edges = full.edges;
        box.innerHTML = full.svg.replace('</path>', '</path><path class="hot" d="M0 0"></path>').replace('</svg>', '<g class="k-names"></g></svg>');
        svg = box.firstChild;
        names = svg.lastChild;
        dots = box.querySelectorAll('circle');
        if (g.here >= 0) setNodeClass(dots[g.here], 'here', true);
        Object.keys(g.json.s).forEach(function (sec) {
          if (sec === 'home') return;
          var mine = pts.filter(function (q) { return q.section === sec; });
          if (!mine.length) return;
          groups.push({ name: g.json.s[sec], x: mine.reduce(function (a, q) { return a + q.x; }, 0) / mine.length, y: Math.min.apply(null, mine.map(function (q) { return q.y; })) });
        });
        var start = g.here;
        if (start < 0) pts.forEach(function (q, i) { if (q.url === withBase('/')) start = i; });
        select(Math.max(0, start));
        mapKeys();
      });
      function select(i) {
        if (dots[at]) setNodeClass(dots[at], 'is-sel', false);
        at = i;
        setNodeClass(dots[at], 'is-sel', true);
        var q = pts[at];
        cap.innerHTML = '';
        cap.appendChild(el('p', 'k-cap-title', q.label));
        var links = g.nodes[at].in.size, sec = g.json.s[q.section];
        var sub = (at === g.here ? 'This page · ' : '') + (links === 1 ? 'Linked from 1 page' : 'Linked from ' + links + ' pages') + (sec && sec !== q.label ? ' · ' + sec : '');
        cap.appendChild(el('p', 'k-cap-sub', sub));
        svg.querySelector('.hot').setAttribute('d', hotPath(pts, edges, at));
        view();
      }
      // The viewBox follows the selected page; dots and names keep about the same size on screen.
      function view() {
        var bw = box.clientWidth || 240, bh = box.clientHeight || 200, q = pts[at];
        var vw = Math.max(MAP_W, (MAP_H * bw) / bh) / z, vh = (vw * bh) / bw, px = vw / bw; // px: picture units per pixel
        var vx = vw >= MAP_W ? (MAP_W - vw) / 2 : Math.max(0, Math.min(MAP_W - vw, q.x - vw / 2));
        var vy = vh >= MAP_H ? (MAP_H - vh) / 2 : Math.max(0, Math.min(MAP_H - vh, q.y - vh / 2));
        svg.setAttribute('viewBox', [vx, vy, vw, vh].map(r1).join(' '));
        each(dots, function (c, i) { c.setAttribute('r', r1(((1.4 + pts[i].r * 0.3) * Math.pow(z, 0.35) + (i === at ? 2 : 0)) * px)); });
        while (names.firstChild) names.removeChild(names.firstChild);
        names.style.fontSize = r1(10 * px) + 'px';
        // A name stays inside the view and is left out where it would cover another one.
        var taken = [];
        function name(x, y, t, cls) {
          if (t.length > 24) t = t.slice(0, 23) + '…';
          var half = (t.length * 2.9 + 3) * px, top = y - 9 * px, bottom = y + 2 * px;
          x = Math.max(vx + half, Math.min(vx + vw - half, x));
          if (taken.some(function (b) { return x - half < b[2] && x + half > b[0] && top < b[3] && bottom > b[1]; })) return;
          taken.push([x - half, top, x + half, bottom]);
          var e = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          e.setAttribute('x', r1(x));
          e.setAttribute('y', r1(y));
          if (cls) e.setAttribute('class', cls);
          e.appendChild(document.createTextNode(t));
          names.appendChild(e);
        }
        if (z === 1) groups.forEach(function (s) { name(s.x, Math.max(vy + 12 * px, s.y - 8 * px), s.name, 'group'); });
        else {
          var me = g.nodes[at];
          name(q.x, q.y + 17 * px, q.label, 'is-sel');
          me.out.forEach(function (n) { name(pts[n].x, pts[n].y + 14 * px, pts[n].label); });
          me.in.forEach(function (n) { if (!me.out.has(n)) name(pts[n].x, pts[n].y + 14 * px, pts[n].label); });
        }
      }
      /** The nearest page in direction (dx, dy), favouring pages straight ahead. */
      function step(dx, dy) {
        var q = pts[at], best = -1, score = Infinity;
        pts.forEach(function (o, i) {
          var vx = o.x - q.x, vy = o.y - q.y, ahead = vx * dx + vy * dy, side = Math.abs(vx * dy - vy * dx);
          if (i === at || ahead <= 0 || side > ahead * 2) return;
          if (ahead + side * 2 < score) { score = ahead + side * 2; best = i; }
        });
        if (best >= 0) select(best);
      }
      function mapKeys() { keys(g ? (z === 1 ? 'Zoom in' : 'Zoom out') : '', g ? 'OPEN' : '', 'Close'); }
      function key(k) {
        if (k === 'SoftRight' || k === 'Backspace') { closePanel(); return true; }
        if (!g) return true;
        if (k === 'ArrowUp') step(0, -1);
        else if (k === 'ArrowDown') step(0, 1);
        else if (k === 'ArrowLeft') step(-1, 0);
        else if (k === 'ArrowRight') step(1, 0);
        else if (k === 'Enter') { closePanel(); follow(pts[at].url, false); return true; }
        else if (k === 'SoftLeft') { z = z === 1 ? CLOSE : 1; view(); }
        else return false;
        mapKeys();
        return true;
      }
    }

    // ---------- image viewer ----------
    // The pictures the build linked to their full size (scripts/images.mjs). The viewer loads the
    // largest copy of at most 1600 px rather than the original, which could be a 4000 px photo.
    function isPicture(a) { return (' ' + a.className + ' ').indexOf(' img-view ') >= 0; }
    function openViewer(a) {
      var pic = a.querySelector('img'), src = a.href, best = 0;
      ((pic && pic.getAttribute('srcset')) || '').split(',').forEach(function (c) {
        var m = c.replace(/^\s+|\s+$/g, '').match(/^(\S+)\s+(\d+)w$/);
        if (m && +m[2] > best && +m[2] <= 1600) { best = +m[2]; src = m[1]; }
      });
      var node = el('div', 'k-panel'), box = el('div', 'k-view'), note = el('p', 'k-empty', 'Loading…'), img = el('img');
      node.setAttribute('role', 'dialog');
      node.setAttribute('aria-label', 'Picture');
      img.alt = (pic && pic.alt) || '';
      box.appendChild(note);
      box.appendChild(img);
      node.appendChild(box);
      var p = { node: node, key: key }, view = null;
      showPanel(p);
      viewKeys();
      img.onload = function () {
        if (panel !== p) return;
        box.removeChild(note);
        view = imageView(box, img);
        viewKeys();
      };
      img.onerror = function () { note.textContent = 'The picture couldn’t load. Check your connection.'; };
      img.src = src;
      function viewKeys() {
        keys(view && view.canZoomOut() ? 'Zoom out' : '', view && view.canZoomIn() ? 'ZOOM IN' : '', 'Close');
      }
      function key(k) {
        if (k === 'SoftRight' || k === 'Backspace') { closePanel(); return true; }
        if (!view) return true;
        var step = Math.round(box.clientHeight / 3);
        if (k === 'Enter') view.zoom(2);
        else if (k === 'SoftLeft') view.zoom(0.5);
        else if (k === 'ArrowUp') view.pan(0, step);
        else if (k === 'ArrowDown') view.pan(0, -step);
        else if (k === 'ArrowLeft') view.pan(step, 0);
        else if (k === 'ArrowRight') view.pan(-step, 0);
        else return false;
        viewKeys();
        return true;
      }
    }

    // ---------- reading with the D-pad ----------
    function stops() {
      return Array.prototype.filter.call(document.querySelectorAll('.page-body a[href], .linked a[href]'), function (a) {
        return a.offsetWidth > 0;
      });
    }
    function onScreen(e) {
      var r = e.getBoundingClientRect(), high = window.innerHeight - BAR;
      if (r.height > high) return r.top < high / 2 && r.bottom > high / 2; // a tall image link can never fit
      return r.top >= 0 && r.bottom <= high;
    }
    function currentStop() {
      var a = document.activeElement;
      return a && stops().indexOf(a) >= 0 ? a : null;
    }
    // dir 1 = Down, -1 = Up: the next link if it is already on screen, else scroll a bit, never past it.
    function move(dir) {
      var links = stops(), at = links.indexOf(currentStop()), high = window.innerHeight - BAR, by = STEP, next = null, k, r, far;
      if (at >= 0) next = links[at + dir];
      else for (k = dir > 0 ? 0 : links.length - 1; links[k] && !next; k += dir) {
        r = links[k].getBoundingClientRect();
        if (onScreen(links[k]) || (dir > 0 ? r.bottom > high : r.top < 0)) next = links[k];
      }
      if (next && onScreen(next)) {
        next.focus();
        if (document.activeElement === next) return;
      } else if (next) {
        r = next.getBoundingClientRect();
        far = dir > 0 ? r.top : high - r.bottom;
        if (far > 0 && far < by) by = Math.max(1, Math.floor(far));
      }
      window.scrollBy(0, dir * by);
      if (at >= 0 && !onScreen(links[at])) links[at].blur();
    }
    function headings() { return document.querySelectorAll('.page-body h2[id], .page-body h3[id], .page-body h4[id]'); }
    function here() {
      var h = headings(), n = -1, k;
      for (k = 0; k < h.length; k++) if (h[k].getBoundingClientRect().top <= 40) n = k;
      return n;
    }
    /** The contents entry of the section being read. */
    function readingIndex() {
      var h = headings()[here()], i = -1;
      if (!h) return -1;
      each(tocLinks, function (a, k) { if (a.getAttribute('href') === '#' + h.id) i = k; });
      return i;
    }
    function previousHeading() {
      var n = here();
      toHeading(n >= 0 && headings()[n].getBoundingClientRect().top < 0 ? n : n - 1);
    }
    function toHeading(k) {
      var h = headings();
      if (currentStop()) currentStop().blur();
      if (k < 0) window.scrollTo(0, 0);
      else if (k >= h.length) window.scrollTo(0, document.documentElement.scrollHeight);
      else window.scrollTo(0, window.pageYOffset + h[k].getBoundingClientRect().top - 8);
    }
    // Open every <details> (their links must be reachable), and stack tables wider than the screen.
    function prepareText() {
      each(document.querySelectorAll('.page-body details'), function (d) { d.setAttribute('open', ''); });
      each(document.querySelectorAll('.page-body table'), function (t) {
        if (t.scrollWidth <= t.clientWidth + 1) return;
        var names = Array.prototype.map.call(t.querySelectorAll('thead th'), function (h) { return trim(h.textContent); });
        each(t.querySelectorAll('tbody tr'), function (row) {
          each(row.children, function (cell, i) { if (names[i] && trim(cell.textContent)) cell.setAttribute('data-label', names[i]); });
        });
        t.className += ' k-stack';
      });
    }
  }
})();
