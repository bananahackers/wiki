# Plan: BananaHackers wiki → Astro

Goal: replace wiki.bananahackers.net (Wiki.js) with a static Astro site built from
Markdown in this repo. It should look like the live wiki, keep its URLs working, and
render well on KaiOS 2.5 (Gecko 48).

## Inventory (as of 2026-12-18)

- **Pages.** `wiki-export/` holds 161 pages: 155 `.md` and 6 `.adoc`.
  - The 155 `.md` files include 4 ckeditor pages (HTML inside `.md`) and 1 `code`
    page (raw HTML, `guides/test`). After merging duplicates: 3 ckeditor + 1 code.
  - Every page has a rendered `.html` twin to use as reference.
  - 8 pages are `published: false`.
- **Duplicates.** There are 13 `*.NNN.md` files (e.g. `guides/boot/edl.74.md`). Each
  has the same body as its base page and differs only in `tags`.
- **Frontmatter.** Pages use `title, description?` (66 have one),
  `published, date, dateCreated, authors[], tags[], editor, contentType, locale,
  wikijs{id,path,hash}`. One page also has `extra`.
- **Wiki.js markdown quirks.** These are markdown-it-attrs plus Wiki.js additions.
  - **Line breaks:** a single newline renders as `<br>`.
  - **Callouts:** `{.is-info|warning|success|danger}` (~165), mostly on blockquotes
    and a few on plain paragraphs, plus the old forms `{.info}` and `{.warning}`.
  - **GFM:** pipe tables (10 pages), footnotes (3) and task lists (1).
  - **Classes:** `{.small}`, `{.small-caps}`, `{.sub}`, `{.text-center}`, and
    `{.align-center|right}`, the last mostly on images (`![](x){.align-center}`).
  - **Tabs:** `{.tabset}` is used on 2 pages, and only 1 of them (gdeploy) is
    published.
  - **Other:** `{.links-list}` (1), `<kbd>` (78), `<details>` (3), YouTube iframes
    (5), and `<pre class="is-script">` button scripts (w2d only).
- **URLs are mixed-case.** Examples: `Customizations/`, `Credits`, `find-IMEI`,
  `Maxcom-MK281`. Content also links to them with other casings. Wiki.js matches
  case-insensitively.
- **Internal links.**
  - There are 475 absolute internal links. About 50 of the 117 unique targets don't
    match any page, e.g. `/docs/...`, `/development/adb`, `/devices/nokia-8110-4g`.
  - There are also ~40–50 relative links (e.g. `](temporary-root)`). Wiki.js resolves
    these against the page's own path.
  - Heading ids in Wiki.js are `uslug(text)`, with an `h-` prefix only when the slug
    starts with a digit and `-1`, `-2` suffixes for duplicates. Home's AsciiDoc ids (e.g.
    `#_donate_to_the_bananahackers_team`) are targets of nav links.
- **Assets.** Content links assets from the site root (`/devices/x.png`,
  `/bash4zip.sh`), and `assets/` mirrors those paths.
  - Two image links are broken: `/images/webide_*_mode.png` in
    `natural-sideload.md`. The files exist as `assets/webide-in-*-mode.png`.
  - Some files are unused or duplicated, e.g. `1_o.png` and `kaios_flip-phone.png`
    in two places, plus 3 `.webp` files of which only 1 is referenced.
  - `assets/` is 52 MB, with many 1–3 MB photos.
- **Current custom UI.**
  - `fix4wiki.js` and `fix4wiki.css` replace the Wiki.js UI with a lightweight
    layout: a nav sidebar, menu toggle, breadcrumbs, and a title + description
    header. **This is the design reference.**
  - `redirect-legacy-page.js` maps old device URLs to new ones. The Nokia targets
    (`/devices/nokia/argon`, etc.) are wrong; the real pages are
    `/devices/nokia/nokia-<name>`.
  - `bh-wiki.css` and `color-override.css` are theme styles.
  - `navigation.json` is the nav: links, headers, dividers, and some
    restricted-visibility items.

## Target layout

```
astro.config.mjs
src/content.config.ts          # glob loader + zod schema
src/content/wiki/**.md         # converted pages; path = URL (lowercased)
src/data/nav.ts                # from navigation.json (json then deleted)
src/components/                # Sidebar, TreeItem, Breadcrumbs, Toc, Backlinks, LocalGraph, Browse
src/layouts/WikiPage.astro
src/plugins/remark-wikijs.mjs  # {.class} attrs, callouts, heading ids, code langs (links: step 7)
public/                        # assets/ copied to the root (paths unchanged), minus old site JS/CSS/twemoji font/unused files
public/CNAME
.github/workflows/deploy.yml   # build → GitHub Pages (+ optional rsync to SSH host)
CONTRIBUTING.md
```

The reference `.html` twins stay outside the build. They are deleted all at once
after the page-diff check passes.

## Phase 1: first version (parity + KaiOS basics)

1. **Redirects without server rules.** The site is hosted on GitHub Pages, or `dist/`
   is uploaded to a plain SSH host. GitHub Pages has no redirect rules and matches
   paths case-sensitively, so everything is done statically:
   - `src/lib/redirects.mjs` builds Astro's `redirects` config. Astro emits a
     meta-refresh stub with `rel=canonical` for each of these:
     - `/en/<page>` → `/<page>/`, one explicit entry per page. A dynamic
       `/en/[...slug]` would drop the trailing slash and cost an extra hop.
     - each original mixed-case `wikijs.path`, e.g. `/Customizations/...`
     - the legacy device map from `redirect-legacy-page.js`, re-targeted to
       `/devices/nokia/nokia-<name>`. Its old wrong targets (`/devices/nokia/argon`
       etc.) are sources too, and `nokia-2760-flip` goes to `nokia-weeknd`.
     - moved, renamed and deleted pages, plus old slugs that Wiki.js index pages and
       other sites linked to (`MOVED` in redirects.mjs), e.g. `/development/edl` (stub
       page deleted), `/install-omnisd`, `/root/recovery-mode`, `/development/adb`,
       `/guides/new-page` and `/home`
   - Stubs are rendered by `src/pages/3xx.astro` (Astro `experimental.redirectPage`).
     An inline ES5 `location.replace` keeps `?query` and `#anchor`, and the meta
     refresh is the no-JS fallback. Astro also emits a stray `/3xx.html`, which sends
     visitors home.
   - The build fails if a redirect would shadow a page or point at a missing one.
   - Mixed-case stubs would overwrite the lowercase pages on case-insensitive disks
     (macOS, Windows), so they are only emitted when the disk is case-sensitive.
     CONTRIBUTING.md should mention this. The deploy target must be case-sensitive too:
     GitHub Pages is, but check the SSH host.
   - `404.html` runs a tiny ES5 script (`fallbackScript`) as a fallback. It
     lowercases the path, strips `/index.html`, the trailing slash, the Wiki.js `/e/`,
     `/h/` and `/s/` prefixes and a 2-letter locale prefix (only when a path follows), looks the result up in a generated table and
     redirects; otherwise it shows the 404 page. Tested in
     `src/lib/redirects.test.mjs`.
   - The SSH host needs `error_page 404 /404.html` (nginx) or `ErrorDocument`
     (Apache). Otherwise the same `dist/` works on both hosts.
2. **Scaffold.**
   - Astro static output, with `site` set for canonicals.
   - Keep the default `build.format: 'directory'` and use `trailingSlash: 'ignore'`.
     On GitHub Pages only this serves both `/x` and `/x/`.
   - Use a non-`:where()` scoped style strategy (`'attribute'` or `'class'`), plus
     `vite.build.cssTarget: 'firefox48'`.
   - No prefetch and no view transitions.
   - All JS goes in `is:inline` or one prebuilt esbuild file with
     `target: firefox48`. No module scripts. (Since the redesign, extras for wide screens
     are one module script, `src/scripts/wide.mjs`; Gecko 48 skips it. See docs/design.md.)
   - esbuild only lowers syntax, so avoid post-2016 APIs such as `Array.flat`,
     `Object.fromEntries` and `Promise.finally`.
3. **Content schema.**
   - Make `description` optional and allow `extra`.
   - Strip `editor/contentType/wikijs.hash` from the files, and keep `wikijs.id/path`.
   - `wikijs`, `date` and `dateCreated` are optional, so pages created on GitHub
     need no Wiki.js metadata.
   - Unpublished pages are not built.
4. **Duplicates.** Merge each `.NNN.md` file's tags into its base page, then delete the
   `.NNN.md` files.
5. **Convert the non-markdown pages.**
   - 6 AsciiDoc pages: use `downdoc`, or asciidoctor → pandoc gfm, then fix by hand.
     The home, guides and backup hub pages need a careful check.
   - ckeditor pages and the `code` page (`guides/test`, which wraps itself in its
     own `<main>` and `<h1>`): convert with turndown.
   - Compare each against its `.html` twin.
   - Turn the one published tabset (gdeploy) into ordinary headings.
   - home becomes the `/` route (map the `home` id to the index).
   - On home, give the Donate, Accessibility and Privacy sections explicit ids
     (`_donate_to_the_bananahackers_team`, etc.) so the nav links keep working.
6. **Markdown pipeline.**
   - Astro 7 defaults to the native Sätteri processor, which has no remark plugins.
     Use `processor: unified({ gfm: true, remarkPlugins: [...] })` from
     `@astrojs/markdown-remark`. GFM covers tables, footnotes and task lists. Add
     `remark-breaks`.
   - Normalise code-fence languages to lowercase (`JS`, `BASH`), and decide the
     Shiki theme(s) during the styling step.
   - Add the `remark-wikijs` plugin:
     - Parse `{...}` after images and at the end of paragraphs, blockquotes and
       headings.
     - Callouts stay `<blockquote class="is-*">`, styled in CSS. There is no component,
       since plain Markdown has no components. `.info` and `.warning` are normalised
       to `is-info` and `is-warning`.
     - Attrs placed mid-paragraph after plain text stay literal, as in Wiki.js (e.g.
       the 36 `]{.small}` in adb-and-fastboot).
     - Only `id`, `class`, `target`, `width` and `height` are emitted. Wiki.js allowed
       id, class and target; anything else, e.g. `onerror` or `style`, is dropped with
       a build warning.
     - Unit tests: `pnpm test` (src/plugins/remark-wikijs.test.mjs).
   - Astro caches rendered Markdown and does not notice plugin changes. After editing a
     remark plugin, build with `pnpm build --force` (CI always builds fresh).
     - Pass unknown classes through as plain classes.
     - Support ids, multiple classes and key=value attrs: `{#id}`,
       `{.text-center .mt-0}`, `{.align-center width="33.4%"}`, `{.object-cover
       width="100%" height="200"}`. All of these are used by the converted pages.
   - Pages that use `#` for sections get all headings shifted one level down, so the
     layout title stays the only `<h1>` (ids are unchanged).
   - Heading ids reproduce the Wiki.js algorithm (uslug, `h-` for a leading digit,
     numbered duplicates), and an explicit `{#id}` wins. 586 of 587 ids in the export
     match; the one miss is the duplicate title removed from guides/test.
   - Footnotes render with remark's markup (`h2.sr-only`, `.footnotes`), so the
     styling step needs CSS for `.sr-only`. Leave the `footnote-label` heading out of
     the TOC.
7. **Links.** `src/lib/links.mjs` holds the resolver, used by `src/plugins/remark-links.mjs`
   and `pnpm check:links`.
   - Relative links resolve as Wiki.js did: plain `x` on page `a/b` means `/a/b/x`,
     while `./x` and `../x` resolve against the page URL as siblings.
   - Absolute `wiki.bananahackers.net` URLs, `/en/` and `/e/en/` are stripped. Paths are
     lowercased, and pages get a trailing slash. Assets are matched
     case-insensitively against `public/`.
   - Covers Markdown links, images, reference definitions and `href`/`src` in raw
     HTML. A broken link fails the build; `pnpm check:links` reports all of them.
   - Fixing the 59 dead targets (116 links): old and typo paths, `/docs/` and
     legacy device slugs were rewritten. Links to pages that never existed became
     plain text. The macOS and Sparkler pages were published, and the two
     migration pages were deleted. Heading anchors (`#x`) are not checked yet.
8. **Layout and style.** Done: `src/layouts/WikiPage.astro`, `src/components/`
   (Sidebar, Breadcrumbs, Toc), `src/styles/wiki.css` and `src/data/nav.mjs`, which
   replaces navigation.json. (Since replaced by the redesign: docs/design.md and Phase 2.)
   - It follows the live wiki (`bh-wiki.css`): a top bar, a fixed 256 px nav column from
     940 px up, a title + description header and WARNING/CAUTION labels on callouts.
     Below 940 px it uses the `fix4wiki` look: a header with a Menu link and a
     collapsible nav.
   - The menu opens via CSS `:target` (`#site-nav`), with no JS, and works with the
     D-pad. Below 480 px it is a single column with only the logo in the header.
   - Light and dark themes: an `html.dark` class set by inline ES5 scripts and stored in
     `localStorage`, light by default. Shiki uses dual themes (`github-light`/
     `github-dark`) switched by CSS variables.
   - Flexbox only, system fonts (no webfonts, twemoji dropped), plain `<kbd>`. A 64 px
     logo copy (`public/logo-64.png`) replaces the 352 KB original in the header.
   - Each page footer has its authors, last edit date and an "Edit this page on
     GitHub" link. (Since the redesign the date and authors are under the title.)
   - The 5 YouTube iframes are thumbnail links (`public/videos/<id>.jpg`, title as alt
     text). No third-party iframes are left.
   - `<details>` is always open on Gecko 48 (styled as a block).
   - The w2d page: its hidden `<pre class="is-script">` is a real ES5 `<script>`, and
     its click handler only reacts to buttons (it used to fire on any element with an id).
   - Code comments get more contrast in both themes.
9. **Assets.** Done: the maintainer decided to keep every file, including the 66 (21.7 MB)
   that no page links to, since some belong to pages still to be ported (see
   `pnpm check:links --unused`). Only lossless optimisation was applied to the 16 images over
   300 KB: jpegtran (progressive, no metadata; none had GPS or an orientation flag) and
   oxipng. Pixels are identical and the total went from 23.0 to 17.9 MB. The only `.webp` is
   no longer referenced. The broken `/images/webide_*` links were fixed in step 7.
10. **CI guard.** `pnpm check:compat` (scripts/check-compat.mjs) scans `dist/` CSS and
    inline scripts for Gecko 48 breakers: `:where(`, `:is(`, `:has(`, `:focus-visible`,
    grid, flex `gap`, `prefers-color-scheme`, `inset`, `aspect-ratio`,
    `clamp/min/max()`, nesting, `@layer`, container queries, and non-ES5 JS in classic
    scripts. Module scripts (only the wide-screen extras since the redesign) are parsed as
    modern JS, and a classic script must not load one.
11. **Contributing.** Done. The repo lives at https://github.com/bananahackers/wiki/.
    - `CONTRIBUTING.md`: editing via the GitHub web editor (fork + PR), where files live,
      frontmatter, callout and attribute syntax, links and images, the porting rule for
      `MISSING-PAGES.md`, local commands, and the KaiOS constraints.
    - The nav has a public "Contributing to the Wiki" section (How to contribute → home
      section, Source on GitHub). Since the redesign: How to contribute, below the page tree. There is no separate wiki page: the old guides for
      editors were only callout templates and an idea list.
    - Home: the Contributing, Accessibility and Privacy sections are rewritten for the
      static GitHub-hosted site (no accounts, analytics or cookies; theme in localStorage).
      The maintainers have to confirm the privacy text, especially the hosting provider
      (and name the SSH host too if the rsync mirror is used). The Donate section still says
      donations "cover the server costs"; check that once the old host is retired.
    - The repo https://github.com/bananahackers/wiki/ must be public with Issues enabled
      before cutover; until then the edit, source and issue links 404.
    - Every page has an "Edit this page on GitHub" link (step 8).
12. **Deploy.** Done: `.github/workflows/deploy.yml`.
    - Every PR and push runs `pnpm install --frozen-lockfile`, `test`, `check:links`, `build` and
      `check:compat` on Ubuntu, so the build is case-sensitive and includes the mixed-case
      redirects. Pushes to `main` deploy `dist/` to GitHub Pages (upload-pages-artifact +
      deploy-pages); PRs are only checked.
    - Optional SSH mirror: the `ssh` job rsyncs `dist/` when the repository variable
      `SSH_DEPLOY` is `true`. It needs the secrets `SSH_PRIVATE_KEY`, `SSH_KNOWN_HOSTS` and
      `SSH_TARGET`, a server that serves 404.html, and a case-sensitive file system.
    - One-time repository settings (the repo must be public first):
      - Settings → Pages → Source: **GitHub Actions**, *before* the first push to `main`.
        Otherwise the pages job fails, and you re-run it via Actions → Build and deploy →
        Run workflow. The custom domain goes on the same page; with an Actions deploy no
        `CNAME` file is needed.
      - Settings → Actions → General → fork pull request workflows: "Require approval for
        first-time contributors who are new to GitHub". Fork PRs get a read-only token and
        no secrets.
      - Optional: a ruleset on `main` requiring the "build" check, with "Repository admin"
        in the bypass list so maintainers can still push directly.
      - SSH mirror only: an environment `ssh-mirror` limited to `main`, holding the three
        SSH secrets, plus the variable `SSH_DEPLOY=true`.
    - Node 22 (latest 22.x, at least 22.23.4) and pnpm from `packageManager` (12.9.0, also
      recorded in pnpm-lock.yaml). Verified by running the same steps in a fresh clone.
13. **Cutover.**
    - Freeze Wiki.js (read-only).
    - Re-export, and diff the export against the repo to catch edits made since
      2026-12-13.
    - Test first at https://bananahackers.github.io/wiki/. The build asks GitHub Pages for the
      site URL (`actions/configure-pages`), so until a custom domain is set every link, asset,
      redirect and the 404 fallback get the `/wiki` prefix automatically (`astro.config.mjs`
      `base`, `src/lib/url.mjs`), and pages are `noindex`. The repository variable `SITE_URL`
      overrides this if needed.
    - Set the custom domain `wiki.bananahackers.net` in Settings → Pages (and delete a
      `SITE_URL` variable if one was set), then re-run the workflow: setting the domain does
      not rebuild the site, and the new build drops the `/wiki` prefix. Switch DNS
      to `wiki CNAME bananahackers.github.io.` (remove the old A/AAAA records).
      Optionally verify the domain in the org's Pages settings to prevent takeover.
    - Wait for the GitHub Pages certificate, then enable "Enforce HTTPS".
    - Retire the old host.

**Done when:**
- Every published page builds with no broken internal links.
- The nav and callouts match the reference.
- Old URLs resolve, including `/en/...`, other casings and legacy device paths.
- Pages are usable on a KaiOS 2.5 device.

## Phase 2

- **Tags.**
  - Build `/tags/` and `/tags/[tag]/`.
  - Normalise tags (lowercase, merge duplicates).
  - Most pages have no tags yet, so a tagging pass is part of this.
- **Search.** Done, full text (maintainer's choice). The phone only looks terms up, and the
  browser code (`src/lib/search-core.mjs`, `search-ui.js`) is hand-written ASCII ES5, one
  closure, checked by acorn in `pnpm check:compat` and `pnpm test`.
  - **Index:** the build writes an inverted index, `/search-index.json`
    (`src/lib/search-index.mjs`, `search-pages.ts`): 137 non-empty pages, about 6,000
    terms, 257 KB raw or 79 KB gzipped.
    - Weights: title 12, headings and tags 5, description 3, body 1 per occurrence (capped
      at 4).
    - Raw HTML keeps its text; scripts, styles and comments don't.
    - Section labels are the page's path in the page tree (the nearest ancestor page's title
      for pages outside it). `REDIRECT:` descriptions are
      not used as snippets.
  - **Matching:**
    - Filler words (to, how, the, …) are dropped when the query has other words.
    - A word matches exactly, as a prefix from 3 characters or, from 5 letters and without
      digits, with one typo or swapped pair of letters. "6310" never matches "6300".
    - Pages with all words come first. If none has them all, pages with the most words are
      shown with a notice, which covers natural-language and non-English queries.
  - **Excerpts:** `/search-text.json` (page text by section, about 460 KB raw or 154 KB
    gzipped) loads in parallel. For the first 15 results it shows the section with the most
    query words: its heading, a ~160-character excerpt around the match, and a link to the
    heading's anchor. Anchors come from the rendered heading ids; all of them were checked
    against the built pages. Until the file arrives, or when only a heading matched, the page
    snippet is shown.
  - **Highlighting:** matched words, including prefix and typo matches, get `<mark>`.
  - **UI:** a `/search/` page that searches as you type and keeps the query in `#q=`, which
    is never sent to the server (`?q=` links still work). There's also a header box, or a
    Search link below 480 px. Both are inserted by script, so without JS there is no search,
    as the maintainer decided. `/search.js` is about 14 KB (5 KB gzipped).
  - **Not MiniSearch:** it uses `\p{…}` regexes, `flatMap` and `Object.fromEntries`, which
    Gecko 48 can't run. Pagefind needs WebAssembly (Firefox 52).
- **Authors.** Done. `/authors/` lists everyone alphabetically with their page count (no
  ranking, the maintainer's choice), and `/authors/<name>/` lists their pages. The names on
  each page link there. `src/data/authors.mjs` merges name variants (`cyan2048` → `Cyan`)
  and hides accounts that aren't people (`Administrator`). Names come from frontmatter only;
  git stats could come later. 18 authors.
- **External links.** Done. `.github/workflows/external-links.yml` runs lychee (settings in
  `lychee.toml`) every Monday on the page sources and never blocks anything. Broken links go
  into one issue, "Broken external links", which is updated on each run and closed when all
  links work. Bot-blocking answers (403, 429) count as working. The first local run found 99
  broken links out of about 800, mostly old MDN, KaiOS developer and KaiOS Store pages.
- **Redesign.** Done, see `docs/design.md`: a page tree in the side column (`src/lib/tree.mjs`),
  breadcrumbs from the tree, "Pages that link here", a nearby-pages graph and `/map/` drawn
  in the browser from `/graph.json`, and an "All sections" list on the home page. Links are
  read from the Markdown sources (`src/lib/page-links.mjs`). At `adb21f2`: 127 pages in the
  tree, 276 links, 19 pages nothing links to. Still to do: a small-screen design, and a test
  on a real KaiOS 2.5 phone.
- **KaiOS polish.** Test on a real device, with focus and softkey ergonomics and
  page-weight budgets.

## How the work gets done (agents)

- **Scripts do the bulk** conversion and checks: frontmatter, duplicate diffs,
  heading ids, links.
- **Cheaper models (haiku/sonnet)** handle what's left:
  - Hand-fixing converted pages
  - Comparing pages against their `.html` twin
  - Tag suggestions and alt text
  - They work in batches by directory and never edit the same files at once.
- **Review.** Opus and Fable each review every phase's diff on their own, focusing on
  the remark plugin, redirects and the Gecko 48 output.
- **Commits.** Agents never commit. Each change is handed to the maintainer with a
  proposed commit message, and the maintainer reviews and commits.
- **Humans decide:** unpublished pages, legacy redirect targets, tag
  taxonomy, and the final look.

## Decisions

- **Hosting.** GitHub Pages, or upload of the static `dist/` to an SSH host. The
  repo is https://github.com/bananahackers/wiki/.
- **Editing.** Contributors use GitHub's built-in editor through each page's "Edit
  this page on GitHub" link. GitHub forks the repo and opens a PR automatically for
  anyone without write access, so there's no CMS and no extra infrastructure.
- **Devices.** The database stays on Notion, behind the external "Device database" link right below Devices in the page tree.
- **Italian wiki.** Stays an external nav link.
- **Donation links.** Postponed; tracked in issue #1. The home page keeps them as
  they are for now (the LiberaPay link is known to be wrong).

## Future (not planned yet)

- Port the missing pages listed in `MISSING-PAGES.md` from their archived sources (port the
  original text, write nothing new), then restore the links listed there.
- Mirror or integrate the Notion devices database.
- i18n, and merging in the Italian wiki.
- A form-based CMS, only if contributors ask for one. It would be Decap or Sveltia
  with open authoring, which still produces fork-and-PR, plus a small OAuth worker.
