# Handoff: BananaHackers Wiki redesign

For the coding agent working in `bananahackers/wiki` (Astro, static, GitHub Pages). Read `PLAN.md` and `CONTRIBUTING.md` first; their rules still apply. Written against commit `adb21f2`.

Prototype (private to the maintainer; ask them for screenshots if you can't open it): https://claude.ai/artifact/Ac6X1pdiY4RYhpa1jYmtsT

**Amended after review:** the graph pictures (nearby pages, the small map on the home page, `/map/`) are drawn in the browser by a module script from one shared `/graph.json`. Pages carry no SVG, and KaiOS 2.5 never loads any of it, because Gecko 48 skips `<script type="module">`. The other extras in section 7 only run on wide screens, which no KaiOS phone has (graphs and the contents marker from 1240 px, the tree position, tree search and link previews from 940 px), so they are in the same module script. The map page draws its picture at any width. The appendices are now the files themselves: `src/styles/wiki.css`, `src/lib/tree.mjs`, `src/lib/graph.mjs` (build) and `src/lib/graph-draw.mjs` (browser).

## 1. Goal

Make the wiki read like an Obsidian Publish vault: a page tree on the left, one readable column, and the page's links made visible (local graph, backlinks, full map). It keeps its own look and does not copy Obsidian's.

Why: the wiki has 139 published pages, but the sidebar reaches 6 of them, and 31 pages have no incoming link. A visitor can't see what exists or what is related.

## 2. Rules that must hold

1. **KaiOS 2.5 (Gecko 48, 240×320) stays a first-class target.** `pnpm check:compat` must pass. Flexbox only, no web fonts, no ES6 in classic scripts.
2. **Reading and navigating work without JavaScript**: the tree, menu, breadcrumbs, contents, "Pages that link here", the home page's section list and the map page's list of unlinked pages are static HTML made at build time. The graph pictures, link previews, search as you type, the contents marker and the tree position are extras (section 7). Extras that only run at 940 px and wider are module scripts and may use modern JavaScript; everything that runs on small screens stays ES5.
3. **Yellow means "you are here"** (`--here`): current page in the tree, current heading in the contents, current node in the graph, focus, and search matches. Never use it for decoration, buttons or warnings. Links are green (`--accent`).
4. **No URL changes.** Only navigation is regrouped. Heading ids, redirects and the 404 fallback stay as they are.
5. **Don't rewrite wiki text.** Section 9 lists content problems for the maintainer to decide.
6. All internal URLs go through `withBase()`: the test site runs under `/wiki/`.

## 3. Layout

| Width | Layout |
|---|---|
| ≥ 1240 px | Side column 288 px (sticky, full height), article max. 44rem centred in the rest, right rail 304 px (sticky): graph, then contents |
| 940–1239 px | Side column and article. The rail follows the article: contents only, no graph. "On this page" link under the title |
| < 940 px | Header bar with logo, Search, Menu. The menu opens the tree with `:target`. Order: article, "Pages that link here", edit link, contents |
| ≤ 480 px | Base size 15 px; floated images become full-width blocks; the search box becomes a link |
| ≤ 320 px | Logo only, no site name; callout text uses the full width |

There is no top bar on wide screens. The header lives in the side column. The small-screen layout will be redesigned separately; for now it only has to work and not scroll sideways.

## 4. Page skeleton

DOM order is also reading and D-pad order. Don't reorder with CSS `order`.

```html
<body id="top">
  <a class="skip-link" href="#content">Skip to content</a>
  <div class="site-body">
    <div class="site-side">
      <header id="site-header" class="site-header">
        <a class="site-title" href="/" aria-label="BananaHackers Wiki home"><img src="/logo-64.png" alt="" width="32" height="32"><span>BananaHackers Wiki</span></a>
        <!-- script inserts form.site-search and a.site-button.search-link here, as today -->
        <a class="site-button menu-button" href="#site-nav">Menu</a>
      </header>
      <nav id="site-nav" class="site-nav" aria-label="Wiki navigation">
        <ul class="tree">…</ul>
        <ul class="nav-extra">…</ul>
        <a class="nav-close" href="#top">Close menu</a>
      </nav>
      <div class="nav-foot"><!-- store, forum, Discord icons (a.site-button), then the theme button from script --></div>
    </div>
    <div class="site-main">
      <main id="content" class="content"><div class="page">
        <nav aria-label="Breadcrumb"><ol class="breadcrumbs">…</ol></nav>
        <header class="page-header">
          <h1>Recovery mode</h1>
          <p class="description">…</p>
          <p class="page-meta">Last edited <time datetime="2025-08-13">13 August 2025</time> by <a href="…">Affe Null</a> and <a href="…">Bùi Minh Đức</a></p>
          <p class="toc-jump"><a href="#toc">On this page</a></p>
        </header>
        <div class="page-body">…</div>
        <section class="linked"><h2>Pages that link here</h2><ul>
          <li><a href="…"><span class="linked-title">Partitions</span><span class="linked-section">Backup</span></a></li>
        </ul></section>
        <p class="page-edit"><a href="…">Edit this page on GitHub</a></p>
      </div></main>
      <aside class="rail" aria-label="On this page">
        <div class="graph" data-n="17"><p class="rail-title">Nearby pages</p><div class="graph-frame"><!-- drawn by script --></div><p class="graph-more"><a href="/map/">Open the full map</a></p></div>
        <nav id="toc" class="toc" aria-label="Table of contents"><p class="rail-title">On this page</p><ul><li class="toc-2"><a href="#…">…</a></li></ul></nav>
      </aside>
    </div>
  </div>
</body>
```

`.nav-foot` must directly follow `.site-nav`: the CSS shows it on small screens with `.site-nav:target + .nav-foot`.

## 5. Parts

**Page tree** (`Sidebar.astro`). Data and grouping: `src/lib/tree.mjs`. One `<li>` per page. A folder is:

```html
<li><details class="branch" open><summary><a href="/guides/boot/">Special boot modes</a></summary><ul>…</ul></details></li>
```

- `open` only on the current page's ancestors, and on the current page if it has children.
- The current page's link gets `aria-current="page"`; that alone styles it.
- The folder name is a link to the folder's own page. Gecko 48 has no `<details>`; there, closed branches stay hidden by CSS and following the link opens the branch on the next page. Keep it a link.
- Right below the Devices branch, always visible: "Device database ↗", the Notion link that is "Devices ↗" today.
- Leave out pages with an empty body (only whitespace, `---` or "TBD") and those matching `hidden`. They stay published; hidden pages stay searchable, empty ones are left out of search as before.
- `.nav-extra` holds the remaining items of `nav.mjs`: How to contribute, Authors, Map of the wiki, Credits and Targets, Donate, Accessibility, Privacy policy, W2D ↗, Hotspot ↗, Italian version ↗. Drop "Source on GitHub"; the home page and every edit link lead there. ("Map of the wiki" is new: the graph block that links to the map only shows on wide screens.)

**Breadcrumbs** follow the tree (`trail(id)`), not the URL, so they always match the open branch. Pages outside the tree keep the URL-based breadcrumbs.

**Tree path**: the labels of a page's ancestors in the tree, joined with " / ", e.g. "Special boot modes / Recovery mode". Used under "Pages that link here", in search results (the side column and `/search/`) and on author pages, where a section's own page shows "Section overview". Link previews read the target page's breadcrumbs instead (nothing for a section's own page).

**Page meta** replaces the old footer lines. Date as "13 August 2025"; authors as "A", "A and B", or "A, B and C", linked as today. Leave out whichever part is missing.

**Contents**: from 3 headings, as now. If a page has only h3 headings (e.g. Temporary root), treat the highest level present as `toc-2`.

**Nearby pages**: everything one link away in either direction, plus links among those pages, drawn by `localGraph()` in `graph-draw.mjs`. The build only writes the empty block with the page's number in `/graph.json` (`data-n`), and only if the page has links; otherwise the block is left out. The frame reserves its height so nothing jumps when the picture arrives. Names always show for up to 6 neighbours, on hover above that. The SVG is `aria-hidden` with `tabindex="-1"` links because the links in the text and "Pages that link here" already carry the same information. On the home page, the block shows the full map as a small picture without names, titled "All N pages", linking to `/map/`.

**Pages that link here**: all incoming links from pages in the tree and the home page (not from hidden or empty pages), sorted by title, with the tree path underneath. None: leave out the section.

**Map** (`/map/`, new page, not in the tree): `fullGraph()` draws into `<div class="graph-page">`, no rail, `.page.page-wide` (no max-width). Title "Map of the wiki". Description "127 pages and the 276 links between them. The bigger the dot, the more pages link to it.", with counts computed. Without the script (KaiOS) the picture is replaced by a short note. Below it, the static `.linked` list "Pages nothing links to yet", with: "These 19 pages can only be found through the page tree or search. Adding a link from a related page is an easy first contribution."

**`/graph.json`**: built by `src/pages/graph.json.ts` from `linkGraph()`: `{ v: 1, s: { section: name }, p: [[url, label, section], …], e: [[from, to], …] }`, pages in id order, `e` the directed links between them. About 3 KB gzipped, cached by the browser for every page.

**Callouts**: same `blockquote.is-*` markup; no plugin change. Icons and the words "Warning" and "Caution" come from CSS.

**Code**: keep the copy script and its `.code-block` wrapper. The new CSS fixes a bug on the live site: next to a floated image, the Copy button sits outside the code box (see `/guides/boot/recovery/`).

**Home**: same text, new order: photo, starter links, warning, **All sections**, **About KaiOS and BananaHackers** (the three history paragraphs), then Contributing, Donate, Accessibility and Privacy unchanged with their explicit ids. "All sections" is generated where `<!-- all-sections -->` stands in `home.md`: per section its name, page count and its 4 most-linked pages.

```html
<ul class="browse"><li><h3><a href="/devices/">Devices</a></h3><p>33 pages</p><ul><li><a href="…">Nokia 800 Tough</a></li></ul></li></ul>
```

**Search, 404, author pages** use the same shell without rail or backlinks.

## 6. Where to change what

| File | Change |
|---|---|
| `src/styles/wiki.css` | Replaced (was appendix A) |
| `src/lib/tree.mjs` | New (was appendix B) |
| `src/lib/graph.mjs` | New, build only: `linkGraph()` and the `/graph.json` data |
| `src/lib/graph-draw.mjs` | New, browser only: `localGraph()` and `fullGraph()` (were appendix C), the map hover |
| `src/lib/page-links.mjs` | New: `pageLinks()`, the outgoing internal links of each published page, and `isEmpty()`. Reuses `createLinkResolver` from `links.mjs` and covers Markdown links, reference links and raw-HTML `href`s. Doesn't collect links in the remark plugin: Astro caches rendered Markdown, so the plugin doesn't run for every page |
| `src/lib/site.ts` | New: loads the pages once per build and returns the tree, the graph and tree paths |
| `src/layouts/WikiPage.astro` | New shell (section 4) |
| `src/components/Sidebar.astro`, `Breadcrumbs.astro`, `Toc.astro` | As in section 5 |
| `src/components/LocalGraph.astro`, `Backlinks.astro`, `Browse.astro` | New |
| `src/components/CommunityLinks.astro` | One variant left: icons in `.nav-foot` |
| `src/scripts/wide.mjs` | New module script: graph, contents marker, tree position, tree search, link preview |
| `src/pages/map.astro`, `src/pages/graph.json.ts` | New. `/map/` is a `generated` nav item, so `[...slug].astro` checks that no wiki page hides it |
| `src/data/nav.mjs` | Keep only the `.nav-extra` items |
| `scripts/check-compat.mjs` | Module scripts (`<script type="module">`, `dist/_astro/*.js`) are parsed as modules, everything else still as ES5 |
| `src/content/wiki/home.md` | Reorder, plus the `<!-- all-sections -->` placeholder |
| `CONTRIBUTING.md`, `PLAN.md` | Document the tree, the map and the yellow rule |

## 7. Scripts

Classic ES5, needed on small screens too:

1. **Theme button, search box, copy buttons**: keep. Insert the theme button into `.nav-foot`.

Module script (`src/scripts/wide.mjs`), modern JavaScript, never run by KaiOS 2.5:

2. **Graphs**: at ≥ 1240 px (always on `/map/`), load `/graph.json` once and draw the nearby-pages graph or the small map into `.graph-frame`. If the window grows past 1240 px later, draw then.
3. **Contents marker**: on scroll, add `is-here` to the contents link of the last heading above 140 px from the top. Throttle it. Only ≥ 1240 px.
4. **Tree position**: on load, scroll `.site-nav` (never the window) so the current page is visible. Only ≥ 940 px.
5. **Search in the tree**: ≥ 940 px, typing in the side column search replaces the tree and `.nav-extra` with `ol.search-results`, using the existing `search-core.mjs` and index (load the index on first focus). Up to 14 results: title with `<mark>`, tree path below. Empty box: the tree returns. Enter goes to `/search/#q=…` as today. No match: `No page matches “…”`.
6. **Link preview**: after 350 ms on an internal link in `.page-body`, `.linked` or `.browse`, show `.preview` with tree path, title and about 230 characters of text. Load the target page once and read it from there, so there is no extra file. Below the link, or above it when space is short; keep 12 px from the edges. Hide on mouse out, scroll or Escape. Only when `matchMedia('(hover: hover)')` matches and ≥ 940 px. No preview for missing or empty pages.
7. **Map**: hovering or focusing a dot sets `path.hot` to that page's links. Pan and zoom (up to 8x): the wheel or a pinch zooms at the pointer, dragging moves (a drag is not a click), and the +, − and Reset buttons or the +, -, 0 and arrow keys do the same from the keyboard. Names and lines keep their size on screen, dots grow more slowly than the picture, and every name shows from 2x. Tabbing to a dot outside the view brings it into view.

## 8. Done when

- [ ] `pnpm test`, `check:links`, `build` and `check:compat` pass.
- [ ] At commit `adb21f2` the map has 127 pages and 276 links, with 19 pages nothing links to. Temporary root has 22 incoming links, ADB and WebIDE 19. (A one-time check; the tests check that the numbers are computed, not their values.)
- [ ] The graph layout uses no randomness, so a page always gets the same picture.
- [ ] Every tree link is a published page (fail the build otherwise), and exactly one link per page has `aria-current`.
- [ ] With JavaScript off, every page can be reached from the home page by tree links alone, except the hidden ones.
- [ ] No sideways page scroll at 240, 320, 390, 768, 940, 1240 and 1440 px. Tables and code scroll inside their own box.
- [ ] D-pad/Tab: the focused element is always visible, and the Menu opens, moves and closes at 240×320.
- [ ] Text contrast is at least 4.5:1 in both themes (measured for the tokens: lowest 5.0). Code colours rechecked on the new code background.
- [ ] The tree adds a few KB gzipped per page; the graph adds nothing to the page itself.
- [ ] Checked on a real KaiOS 2.5 phone or Firefox 48. **The design has not been tested on one yet.**

## 9. Content problems the tree makes visible

For the maintainer; don't change without asking.

- Unclear titles: `backup/dump-all-partitions` is called "backup"; `list-files`, `rename a file`, `update file`, `keys`, `toaster`, `notification`.
- Typos: "webAcitivity-snippets" (two pages with that name), "Javscript" in `minifying-files`.
- Published but empty: `devices/cat-b35`, `install-omnisd/enable-adb-devtools`, `install-omnisd/temporary-root`. Other pages link to `enable-adb-devtools`.
- Three pages on removing pre-installed apps could be merged: `guides/removing-preinstalled-apps`, `…-nokia-2780` and `guides/test`.
- Published leftovers: `archive/*`, `templates/*`, `wiki-ideas`, `needed-wiki-js-improvements`.

## Map section centres

Used by `fullGraph()` (in `graph-draw.mjs`):

```js
{ home: [.36, .52], devices: [.17, .3], root: [.45, .2], sideloading: [.4, .8], boot: [.53, .5], backup: [.12, .82], guides: [.75, .8], development: [.8, .26] }
```
