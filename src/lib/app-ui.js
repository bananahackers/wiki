// KaiOS app mode: the wiki installed as a hosted app (manifest.webapp, started with ?app=1), where
// both softkeys and the D-pad belong to the page. Served as /app.js after search-core.mjs (see
// src/pages/app.js.ts), and only loaded when the app flag is set (WikiPage.astro), so other
// visitors never download it. Plain ES5 for KaiOS 2.5 (Gecko 48).
//
// It runs in <head>: it sets the k-app class at once (src/styles/kaios.css hides the site header
// and shows the softkey bar), and builds the rest when the page is parsed. If that fails, the class
// is removed again, so the normal page is left rather than a page the keys can't move in.
// Lists are built from what each page already has: .tree, .nav-extra, .toc, .linked.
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
  // "frame": inside the packaged app (src/lib/app-package.mjs), which handles Back.
  var inFrame = false;
  try { inFrame = sessionStorage.getItem('bh-app') === 'frame'; } catch (e) { /* no storage */ }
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
    var panel = null; // the open menu or search, or null while reading
    var tocLinks = document.querySelectorAll('.toc a[href^="#"]');
    restoreStop();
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
        if (a) { rememberStop(a); follow(a.href, isExternal(a)); }
        else if (tocLinks.length) { openMenu('contents'); return true; }
        else return true;
      }
      else if (key === 'SoftLeft') { openSearch(); return true; }
      else if (key === 'SoftRight') { openMenu(); return true; }
      // In the packaged app, Back asks the app to go back in the frame or close (window.close()
      // only sends it a mozbrowserclose event).
      else if (key === 'Backspace' && inFrame) { window.close(); return true; }
      else return false; // Back leaves the page as usual; at the start it leaves the app
      readingKeys();
      return true;
    }
    function readingKeys() {
      keys('Search', currentStop() ? 'OPEN' : tocLinks.length ? 'CONTENTS' : '', 'Menu');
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

    // ---------- menu: Wiki, Contents and Linked tabs ----------
    var TABS = [['wiki', 'Wiki'], ['contents', 'Contents'], ['linked', 'Linked']];
    var wiki = readWiki();

    function openMenu(tab) {
      var node = el('div', 'k-panel'), tabs = el('div', 'k-tabs'), body = el('div', 'k-body');
      node.setAttribute('role', 'dialog');
      node.setAttribute('aria-label', 'Menu');
      node.appendChild(tabs);
      node.appendChild(body);
      var state = { wiki: { path: wiki.pathTo, at: -1 }, contents: { at: -1 }, linked: { at: 0 } };
      var current = tab || 'wiki', list = null;
      var p = { node: node, key: key };
      function show() {
        tabs.innerHTML = '';
        TABS.forEach(function (t) { tabs.appendChild(el('span', t[0] === current ? 'is-on' : '', t[1])); });
        body.innerHTML = '';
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
      function menuKeys() {
        var r = list && list.row();
        keys('Search', !r ? '' : r.setting ? 'CHANGE' : 'OPEN', 'Close');
      }
      function key(k) {
        var r = list && list.row();
        if (k === 'ArrowDown' || k === 'ArrowUp') {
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
    var index = null, loading = false, failed = false, graph = null;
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
          if (graph) rows = graph;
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
      if (!graph) load(withBase('/graph.json'), function (json) {
        var count = json.p.map(function () { return 0; });
        json.e.forEach(function (e) { count[e[1]]++; });
        graph = json.p.map(function (p, i) { return { label: p[1], sub: json.s[p[2]] || '', href: p[0], n: count[i] }; })
          .sort(function (a, b) { return b.n - a.n; }).slice(0, 6);
        if (panel === p) results();
      }, function () {});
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
