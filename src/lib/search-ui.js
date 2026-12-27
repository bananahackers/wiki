// Search page UI. Served as /search.js after search-core.mjs (see src/pages/search.js.ts).
// Plain ES5 for KaiOS 2.5: var/function only, XMLHttpRequest, no modules.
(function () {
  var root = document.getElementById('search');
  if (!root) return;
  var form = root.getElementsByTagName('form')[0];
  var input = root.getElementsByTagName('input')[0];
  var status = document.getElementById('search-status');
  var list = document.getElementById('search-results');
  var index = null;
  var sections = null; // /search-text.json, arrives after the index
  var sectionsLoading = false;
  var loading = false;
  var timer = null;

  // The query lives in the URL fragment (#q=...), which browsers never send to the server.
  // ?q= is still read for old or shared links.
  function param(name) {
    var m = new RegExp('[#&]' + name + '=([^&]*)').exec(location.hash) ||
      new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
  }

  // Element with `content` as text; words in `terms` are wrapped in <mark>.
  function text(tag, className, content, terms) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (!content) return el;
    var parts = terms ? bhHighlightParts(content, terms) : [[content, false]];
    for (var i = 0; i < parts.length; i++) {
      if (parts[i][1]) {
        var mark = document.createElement('mark');
        mark.appendChild(document.createTextNode(parts[i][0]));
        el.appendChild(mark);
      } else {
        el.appendChild(document.createTextNode(parts[i][0]));
      }
    }
    return el;
  }

  function render(query) {
    while (list.firstChild) list.removeChild(list.firstChild);
    if (!query.replace(/\s+/g, '')) { status.textContent = ''; return; }
    var hits = bhSearch(index, query, 51);
    var more = hits.length > 50;
    if (more) hits.length = 50; // keeps hits.terms
    status.textContent = !hits.length
      ? 'No pages found. Try other or shorter words.'
      : hits[0].all
        ? hits.length + (more ? '+' : '') + ' result' + (hits.length === 1 ? '' : 's')
        : 'No page contains all of these words; showing pages that contain most of them.';
    for (var i = 0; i < hits.length; i++) {
      var doc = index.d[hits[i].doc];
      // Sections only for the first results: scanning page text is slow on KaiOS phones.
      var place = i < 15 ? matchIn(hits[i].doc, hits.terms) : null;
      // The whole result is the link: a bigger target for the KaiOS cursor and D-pad.
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = doc[0] + (place && place.anchor ? '#' + place.anchor : '');
      a.appendChild(text('span', 'search-title', doc[1], hits.terms));
      var label = doc[3];
      if (place && place.heading && place.heading !== doc[1]) label = (label ? label + ' \u203a ' : '') + place.heading;
      if (label) a.appendChild(text('span', 'search-section', label, hits.terms));
      var snippet = (place && place.excerpt) || doc[2];
      if (snippet) a.appendChild(text('span', 'search-snippet', snippet, hits.terms));
      li.appendChild(a);
      list.appendChild(li);
    }
  }

  // The section of a page with the most different query words in its heading and text
  // (earliest on ties): { anchor, heading, excerpt }. The excerpt is null when only the heading
  // matched; then the page's own snippet is shown. null if no section matched.
  function matchIn(doc, terms) {
    if (!sections) return null;
    var secs = sections.s[doc] || [];
    var best = null, bestCount = 0;
    for (var i = 0; i < secs.length; i++) {
      var count = bhCountWords(secs[i][1] + ' ' + secs[i][2], terms);
      if (count > bestCount) { best = secs[i]; bestCount = count; }
    }
    if (!best) return null;
    return { anchor: best[0], heading: best[1], excerpt: bhExcerpt(best[2], terms, 160) };
  }

  // Is the keyboard/D-pad focus on one of the results? Then don't rebuild the list under it.
  function focusInResults() {
    for (var el = document.activeElement; el; el = el.parentNode) if (el === list) return true;
    return false;
  }

  function loadSections() {
    if (sections || sectionsLoading) return;
    sectionsLoading = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', root.getAttribute('data-text'), true);
    xhr.onload = function () {
      sectionsLoading = false;
      if (xhr.status < 200 || xhr.status >= 300) return; // keep the page snippets
      try { sections = JSON.parse(xhr.responseText); } catch (e) { return; }
      if (index && !focusInResults()) {
        try { render(input.value); } catch (e) { status.textContent = 'Search failed: ' + e.message; }
      }
    };
    xhr.onerror = function () { sectionsLoading = false; };
    xhr.send();
  }

  function run() {
    var query = input.value;
    if (window.history && history.replaceState) {
      history.replaceState(null, '', location.pathname + (query ? '#q=' + encodeURIComponent(query) : ''));
    }
    if (index) {
      try { render(query); } catch (e) { status.textContent = 'Search failed: ' + e.message; }
      return;
    }
    if (loading) return;
    loading = true;
    status.textContent = 'Loading the search index\u2026';
    loadSections(); // in parallel; results show page snippets until it arrives
    var xhr = new XMLHttpRequest();
    xhr.open('GET', root.getAttribute('data-index'), true);
    xhr.onload = function () {
      if (xhr.status < 200 || xhr.status >= 300) { status.textContent = 'Could not load the search index.'; loading = false; return; }
      try { index = JSON.parse(xhr.responseText); } catch (e) { status.textContent = 'Could not read the search index.'; loading = false; return; }
      try { render(input.value); } catch (e) { status.textContent = 'Search failed: ' + e.message; }
    };
    xhr.onerror = function () { status.textContent = 'Could not load the search index (offline?).'; loading = false; };
    xhr.send();
  }

  form.onsubmit = function () { run(); return false; };
  input.oninput = function () {
    if (timer) clearTimeout(timer);
    timer = setTimeout(run, 250);
  };
  // A new #q= while on this page (e.g. header box, browser back/forward).
  window.onhashchange = function () {
    var q = param('q');
    if (q && q !== input.value) { input.value = q; run(); }
  };
  input.value = param('q');
  if (input.value) run();
  else input.focus(); // with a query, leave the keyboard closed so the results are visible
})();
