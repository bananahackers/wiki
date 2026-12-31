# Site design

How the wiki's layout, navigation and KaiOS app mode work, and why. Page content and how to edit it:
`CONTRIBUTING.md`.

## Rules

- **KaiOS 2.5 (Gecko 48, 240×320) is a first-class target.** Flexbox only, no web fonts, ES5 in
  every classic script; `pnpm check:compat` checks the build.
- **Reading and navigating work without JavaScript.** The page tree, menu (`:target`), breadcrumbs,
  contents, "Pages that link here", the home page's section list and the map page's list of
  unlinked pages are static HTML.
- **Yellow (`--here`) means "you are here"**: the current page in the tree, the current heading, the
  current graph dot, focus and search matches. Nothing else is yellow; links are green.
- Internal URLs go through `withBase()`; the test site runs under `/wiki/`.

## Layout

| Width | Layout |
|---|---|
| ≥ 1240 px | Side column (logo, search, page tree), article, rail with the nearby-pages graph and the contents |
| 940–1239 px | Side column and article; the contents follow the article |
| < 940 px | Header bar with Search and Menu; the menu opens the tree. Contents after the article |

DOM order is reading and D-pad order; nothing is reordered with CSS.

## Navigation

- **Page tree** (`src/lib/tree.mjs`, `Sidebar.astro`): every published page, grouped into sections.
  A page's parent comes from its path, unless `parents` says otherwise. Empty pages and those matching
  `hidden` stay published and searchable, but are not in the tree. A folder is a `<details>` whose
  name links to the folder's own page, because Gecko 48 has no `<details>`. `pnpm test` fails if a
  page falls outside every section.
- **Breadcrumbs** follow the tree; the **tree path** ("Special boot modes / Recovery mode") labels
  pages in "Pages that link here", search results and author pages.
- **Links between pages** are read from the Markdown sources (`src/lib/page-links.mjs`), not in the
  remark plugin, because Astro caches rendered Markdown. `src/lib/site.ts` loads pages, tree and
  link graph once per build.
- **Graphs**: the nearby-pages graph, the small map on the home page and `/map/` (pan and zoom) are
  drawn in the browser from `/graph.json` by the module script `src/scripts/wide.mjs`, with
  `src/lib/graph-draw.mjs`. Gecko 48 never loads module scripts, so the pages carry no SVG and work
  without it. The build lays out the map once and writes the positions to `/graph.json` (`xy`);
  `graph-draw.mjs` is plain ES5, because the KaiOS app draws the graphs with it too. The same
  script adds search in the side column, link previews and the contents marker on wide screens.
- **Images**: after `astro build`, `scripts/images.mjs` makes copies 480, 960 and 1600 px wide in
  `/_img/` (WebP as JPEG or PNG, which Gecko 48 can show) and gives each picture in the text
  `srcset`, `sizes` and its own width and height, so a phone loads the small copy. Pictures bigger
  than 480 px are linked to the original (`a.img-view`): a viewer with zoom and moving opens
  (`src/scripts/viewer.mjs`, a module script; pan and zoom in `src/lib/image-view.mjs`, ES5), and
  without it the link opens the file. Copies are cached in `node_modules/.cache/bh-images`.

## KaiOS app mode

In the KaiOS browser the softkeys belong to the browser and the D-pad moves a pointer. Installed as a
hosted app (`/manifest.webapp`, no `cursor` entry), both belong to the page, so the wiki gets a
softkey bar, D-pad reading, a menu (Wiki, Contents, Linked, Graph; About this wiki; Display), search
and a map.
Source: https://developer.kaiostech.com/docs/design-guide/hosted-app/

- **Installing**: KaiOS 2.5 refuses to install apps from websites (`navigator.mozApps.install` gives
  `INSTALL_FROM_DENIED` for any site but KaiOS's own, whatever the manifest says), so readers sideload a
  small packaged app, `/app/bananahackers-wiki.zip`, that just opens the wiki address in app mode (a
  privileged app showing the wiki in a `mozbrowser` frame was tried; Back on the first page didn't leave
  it). OmniSD takes the zip as it is; for WebIDE, unpack the `application.zip` inside it
  (`src/lib/app-package.mjs`). In the KaiOS browser a banner and a "Get the app" link above the page
  tree offer the download, with a link to the Sideloading page (OmniSD no longer works from 2.5.2.2).
  For development, WebIDE "Open Hosted App" with `/manifest.webapp` also works; it must be served as
  `application/x-web-app-manifest+json`, which `astro preview` doesn't do.
- **Switching on**: the app starts at `/?app=1`, which sets a `sessionStorage` flag (`?app=0` clears
  it; not `localStorage`, so a shared link can't trap a normal browser). With the flag, `/app.js`
  (`src/lib/app-ui.js`) loads in `<head>` and sets the `k-app` class; if it fails, the normal page
  stays. Styles: `src/styles/kaios.css`.
- **Keys**: Down/Up step through links without scrolling past one, Left/Right jump between headings,
  Centre opens (external links with `window.open`), Back is the system's Back. The softkey labels
  always say what the key does now. On a computer: a 240×294 window, `?app=1`, Ctrl + Left/Right
  for the softkeys.
- **Graphs**: the menu's Graph tab shows the nearby pages; Down/Up go round them clockwise, then to
  "Full map". The map (also from "Open the map" on `/map/`) opens close to the current page: the
  D-pad goes to the nearest page in that direction and the view follows, the left softkey switches
  to the whole map and back. In app mode `wide.mjs` leaves the graphs alone, so desktop testing
  shows what the phone does.
- **Pictures**: Centre ("VIEW") on a picture opens the viewer with the 1600 px copy, not the
  original: Centre zooms in, the left softkey out, the D-pad moves, Back closes.
- **Phone test** (`/app-test/`, not linked): a key log and checks for what the documentation leaves
  open. Install `/app-test.webapp` (`launch_path`) and `/app-test-start.webapp` (`start_url`) and
  note which starts; then check both softkeys (pressed, held, `keyup`), the right softkey while
  typing, Back after `preventDefault`, `window.open` and Back, `sessionStorage` across pages, canvas
  speed, the window size, and starting without a connection.

## Open

- Phone test results beyond installing: the sideloaded app opens the wiki with working softkeys, and
  Back on the first page leaves it. The other checks on `/app-test/` are still open.
- Home page Privacy text: mention the app flag, the text size and the dismissed install banner.
  `development/your-first-app` may need correcting (`start_url` vs `launch_path`). Both are wiki text:
  the maintainer decides.
- `public/app-112.png` is the 64 px logo scaled up; needs a sharp original.
- Content questions the tree shows (maintainer's call): unclear titles (`backup/dump-all-partitions`
  is "backup"; `list-files`, `keys`, `toaster`, …), typos ("webAcitivity-snippets", twice;
  "Javscript"), empty published pages (`devices/cat-b35`, `install-omnisd/enable-adb-devtools`,
  `install-omnisd/temporary-root`), three overlapping pages on removing pre-installed apps, and
  published leftovers (`archive/*`, `templates/*`, `wiki-ideas`, `needed-wiki-js-improvements`).
