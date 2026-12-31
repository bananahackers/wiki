# Contributing to the BananaHackers Wiki

Thanks for helping! Every change goes through a pull request (PR) on GitHub, and a maintainer
reviews it before it goes live.

## Editing a page (no setup needed)

1. Open the page on the wiki and click **Edit this page on GitHub** at the bottom.
2. Sign in to GitHub (a free account is enough). If you can't edit the repository directly,
   GitHub asks you to click **Fork this repository**, which makes your own copy.
3. Edit the Markdown and check it with the **Preview** tab. Click **Commit changes…**, then
   **Propose changes**. On the "Comparing changes" page click **Create pull request**, then
   **Create pull request** again on the form that follows.
4. A maintainer reviews it. Each PR is built and checked (broken links fail the check, and the
   PR page tells you); for your first PR a maintainer has to start the check. Once it is merged,
   the site is rebuilt and published.

GitHub's **Preview** is only approximate: the frontmatter shows up as a table, `{…}` blocks
show up as text, and single line breaks are not kept. The real site renders them properly. The PR check only
tells you whether the page builds and its links work; to see the rendered page, run `pnpm dev`
(see below).

**New page:** in your fork, open `src/content/wiki/`, choose **Add file → Create new file** and
type the path, e.g. `devices/my-phone.md` (a `/` creates a folder). Paste the frontmatter below,
write the page, then propose the change as above.

**New image:** in your fork, open the matching folder under `public/` (e.g. `public/devices/`),
choose **Add file → Upload files**, and use it as `/devices/my-phone.png` in the same PR. Please
upload images instead of linking to other sites.

**When you edit a page,** set `date` to today and add your name to `authors` if you want credit.
Both are shown at the bottom of the page, and your name links to your author page under
`/authors/`. If you appear under more than one name, add an alias in `src/data/authors.mjs`.

**What a PR should say:** for a ported page, link its archived source. For new information,
say which device and firmware you tested it on. The Wiki is English only for now, so please
don't send translations yet.

You can also open an [issue](https://github.com/bananahackers/wiki/issues) to report a mistake or
suggest a page.

## Where things live

| Path | What |
|---|---|
| `src/content/wiki/<path>.md` | one file per page; the file path is the URL (`devices/nokia.md` → `/devices/nokia/`) |
| `public/` | images and downloads, served from the site root (`public/devices/x.png` → `/devices/x.png`) |
| `src/lib/tree.mjs` | the page tree in the sidebar: which section a page is in, its parent, and pages left out (`hidden`) |
| `src/data/nav.mjs` | the links below the page tree |
| `MISSING-PAGES.md` | pages still to be ported from the old wiki |

A new page shows up in the page tree by itself, under the section its path belongs to, and in
"Pages that link here" on every page it links to. Pages nothing links to are listed on
[/map/](https://wiki.bananahackers.net/map/); linking to one from a related page helps people find it.
`pnpm test` fails if a page falls outside every section of `src/lib/tree.mjs`.

Paths are lowercase. To move or rename a page, add a redirect in `src/lib/redirects.mjs`
(`MOVED`) so old links keep working.

## Page format

Each page starts with YAML frontmatter:

```yaml
---
title: Nokia 8110 4G (nokia-argon)   # required; shown as the page heading
description: One short sentence       # optional; shown under the title
published: true                       # false = draft, not built
date: "2026-12-22T00:00:00.000Z"      # last edit (optional)
dateCreated: "2026-12-22T00:00:00.000Z"
authors:
  - Your Name
tags:
  - nokia
---
```

Pages imported from Wiki.js also have a `wikijs:` block (old id and path). Leave it as it is,
because the redirects depend on it. New pages don't need it.

The body is GitHub-flavoured Markdown plus the Wiki.js extensions below. The title is already
the page's heading, so start sections at `##`.

**Line breaks count**, as on Wiki.js: a single line break inside a paragraph shows up as a line
break on the page. Write each paragraph on one line, and leave a blank line between paragraphs.

### Callouts

```markdown
> This modifies the /system partition. Use at your own risk.
{.is-warning}
```

`is-info` (blue), `is-success` (green), `is-warning` (orange, labelled WARNING) and `is-danger`
(red, labelled CAUTION).

### Classes, ids and image sizes

A `{…}` block sets classes, an id or the size of the element in front of it:

```markdown
![Phone](/devices/phone.png){.align-center width="300"}
## Specs {#device-specs}
Centered text
{.text-center}

- [Link](/somewhere)
- [Another](/elsewhere)
{.links-list}
```

Useful classes: `align-center`, `align-right`, `align-left`, `text-center`, `small`,
`small-caps`. Only `id`, `class`, `target`, `width` and `height` are allowed; anything else is
dropped.

### Links and images

- Link to other pages with absolute paths such as `[OmniSD](/guides/omnisd)`.
- Put images in `public/` and link them from the root, e.g. `![](/devices/phone.png)`. Upload them
  at full size: the build makes smaller copies for phones and links the picture to the original.
- The build fails on broken internal links, so a typo can't go live: the PR check tells you which
  link is wrong.

## Porting old pages

Pages listed in `MISSING-PAGES.md` are ported from their archived sources (Wayback Machine).
Copy the original text, convert it to Markdown and restore the links listed there. Please don't
write new content in a porting PR; improvements go in a separate PR.

Ideas for new pages are collected on [Wiki Ideas](https://wiki.bananahackers.net/wiki-ideas/).

## Working locally or in Codespaces (optional)

For bigger changes, such as several pages or new images, you can work with the whole repository,
on your own computer or in the browser.

- **Local clone:** fork the repository on GitHub, then
  `git clone https://github.com/<your-name>/wiki.git` and `cd wiki`. Commit on a branch, push it
  to your fork and open a pull request.
- **GitHub Codespaces:** on the repository page (or your fork), click **Code → Codespaces →
  Create codespace** to get an editor and terminal in the browser. Run the commands below in its
  terminal; for `pnpm dev`, open the forwarded port 4321 to see the preview. Commit and push
  from the Codespace, then open a pull request.

Either way you need Node.js 22.23.4 or newer (`node --version`; in a Codespace,
`nvm install 22` if it is older) and [pnpm](https://pnpm.io/) (`corepack enable` sets it up).

```sh
pnpm install
pnpm dev             # live preview at http://localhost:4321
pnpm build           # production build into dist/
pnpm preview         # serve dist/
pnpm test            # unit tests (remark plugins, links, redirects)
pnpm check:links     # every broken internal link (--unused: unreferenced files in public/)
pnpm check:compat    # after a build: CSS/JS that KaiOS 2.5 can't handle
```

Notes:

- After changing a remark plugin in `src/plugins/`, or the `SITE_URL` environment variable,
  run `pnpm build --force`. Astro caches rendered Markdown and doesn't notice either change.
- Redirects for the old mixed-case URLs (e.g. `/Customizations/...`) are skipped on
  case-insensitive file systems (the macOS and Windows defaults), because they would overwrite
  the lowercase pages. Builds on Linux, including the deploy build, include them.

## KaiOS compatibility

The site has to work on KaiOS 2.5 phones (Gecko 48, a Firefox 48 engine from 2016) with a
240×320 screen and D-pad navigation, often without JavaScript:

- Reading and navigating must work without JavaScript: the page tree, menu, contents and
  "Pages that link here" are plain HTML. Scripts that run on small screens must be plain ES5
  (`var`, `function`; no arrow functions, `let`/`const`, template literals or modules).
- Extras for wide screens only (graphs, link previews, search in the side column) live in the
  module script `src/scripts/wide.mjs`. Gecko 48 never loads module scripts, so these may use
  modern JavaScript, but the page must work without them.
- Yellow (`--here`) means "you are here": the current page in the tree, the current heading,
  the current dot in a graph, keyboard focus and search matches. Don't use it for anything else.
- CSS uses flexbox only: no grid, flex `gap`, `:is()`, `:where()`, `clamp()` and so on.
  `pnpm check:compat` lists what to avoid.
- The KaiOS app mode (`docs/design.md`) can be tried in a desktop browser: open any page with
  `?app=1` in a window of 240×294, use the arrow keys, Enter, Backspace to close the menu or search,
  Alt + Left for Back, and Ctrl + Left/Right for the softkeys. `?app=0` switches it off again.
- Keep pages light: no web fonts and no embedded iframes, and check the image file size.
