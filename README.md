# BananaHackers Wiki

Guides and resources for modifying KaiOS feature phones: jailbreaking, rooting, sideloading
apps, backups, customization and development. Written by the community, for the community.

**Live site:** https://wiki.bananahackers.net/ (being tested at
https://bananahackers.github.io/wiki/ before the switch)

This repository holds the whole wiki: every page is a Markdown file in `src/content/wiki/`,
and the site is built with [Astro](https://astro.build/) into plain static pages. They work
without JavaScript, even in the old browser of KaiOS 2.5 phones.

## Contributing

Found a mistake, or know something about a KaiOS device? Please help.

- **Quick fix:** click **Edit this page on GitHub** at the bottom of any wiki page. A free
  GitHub account is enough; your change becomes a pull request that a maintainer reviews.
- **Report or suggest:** [open an issue](https://github.com/bananahackers/wiki/issues).
- **Bigger changes:** clone the repository or open it in GitHub Codespaces, then
  `pnpm install` and `pnpm dev`.

[CONTRIBUTING.md](CONTRIBUTING.md) explains the page format, the Wiki.js-style extras
(callouts, `{.class}` attributes), local commands and the KaiOS limits. Pages from the old
wikis that still have to be ported are listed in [MISSING-PAGES.md](MISSING-PAGES.md).

## History

- **2018:** BananaHackers forms around the Nokia 8110 4G ("bananaphone"). Its guides live on a
  Google Sites wiki.
- **2020–2026:** the wiki moves to [Wiki.js](https://js.wiki/) at wiki.bananahackers.net.
  Pages are converted from Google Sites and edited there by a group of contributors.
- **December 2026:** the Wiki.js content is exported and moved into this repository, to make
  the wiki easier to host and to open it to contributions through GitHub. The conversion was
  done with AI assistance (Anthropic's Claude) and reviewed and committed by the maintainers:
  - Wiki.js Markdown and AsciiDoc pages were converted to plain Markdown.
  - The Wiki.js extensions were rebuilt as remark plugins, keeping old heading anchors.
  - Broken internal links were fixed, and old URLs redirect to the new pages.
  - The layout was rebuilt to look like the old wiki and to work on KaiOS 2.5.

  The plan and every step of it are documented in [PLAN.md](PLAN.md). The git history shows
  each change.

The original Wiki.js export (rendered HTML and the old theme files) is kept in `wiki-export/`
as a reference until the migration is complete.

## Credits

The community icons in the header are from [Font Awesome Free](https://fontawesome.com) 6.7.2
by Fonticons, Inc., licensed under [CC BY 4.0](https://fontawesome.com/license/free)
(full license: [src/icons/LICENSE.txt](src/icons/LICENSE.txt)).
