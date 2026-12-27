// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkBreaks from 'remark-breaks';
import remarkWikijs from './src/plugins/remark-wikijs.mjs';
import remarkLinks from './src/plugins/remark-links.mjs';
import { buildRedirects } from './src/lib/redirects.mjs';
import { THEMES, codeClasses } from './src/lib/code-highlight.mjs';
import { fileURLToPath } from 'node:url';

const contentDir = fileURLToPath(new URL('./src/content/wiki', import.meta.url));
const publicDir = fileURLToPath(new URL('./public', import.meta.url));
// Where the site is served. Set SITE_URL to test it under a path, e.g. on GitHub Pages before the
// DNS switch: SITE_URL=https://bananahackers.github.io/wiki/ (CI reads the repository variable).
// Links in rendered Markdown include the base and Astro caches them: after changing SITE_URL
// locally, build with `pnpm build --force`.
const siteUrl = new URL(process.env.SITE_URL || 'https://wiki.bananahackers.net/');
const base = siteUrl.pathname.replace(/\/?$/, '/'); // '/' or '/wiki/'
// Old Wiki.js URLs (/en/*, mixed case, legacy device paths, moved pages). See src/lib/redirects.mjs.
const { redirects } = buildRedirects({ contentDir, publicDir, base });

export default defineConfig({
  site: siteUrl.origin,
  base,
  output: 'static',
  // 'directory' (default) is the only format where GitHub Pages serves both /x and /x/.
  build: { format: 'directory' },
  trailingSlash: 'ignore',
  redirects,
  // Custom redirect page (src/pages/3xx.astro) that keeps ?query and #anchor of old links.
  experimental: { redirectPage: true },
  // KaiOS 2.5 = Gecko 48: no :where(), no module scripts, no prefetch/view transitions.
  scopedStyleStrategy: 'attribute',
  prefetch: false,
  vite: {
    build: { cssTarget: 'firefox48' },
  },
  markdown: {
    // Token colours as short classes (src/lib/code-highlight.mjs, src/styles/code-colors.css):
    // light by default, html.dark switches to the dark theme.
    shikiConfig: { themes: THEMES, transformers: [codeClasses] },
    // Sätteri (Astro's default) has no remark plugins; the Wiki.js quirks need remark.
    processor: unified({
      gfm: true,
      smartypants: false,
      // Wiki.js dialect first ({.attrs}, callouts, heading ids); then single newlines -> <br>.
      // remarkLinks rewrites internal links to canonical URLs and fails the build on broken ones.
      remarkPlugins: [remarkWikijs, [remarkLinks, { contentDir, publicDir, base }], remarkBreaks],
    }),
  },
});
