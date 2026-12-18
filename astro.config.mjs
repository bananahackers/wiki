// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkBreaks from 'remark-breaks';
import remarkWikijs from './src/plugins/remark-wikijs.mjs';

export default defineConfig({
  site: 'https://wiki.bananahackers.net',
  output: 'static',
  // 'directory' (default) is the only format where GitHub Pages serves both /x and /x/.
  build: { format: 'directory' },
  trailingSlash: 'ignore',
  // KaiOS 2.5 = Gecko 48: no :where(), no module scripts, no prefetch/view transitions.
  scopedStyleStrategy: 'attribute',
  prefetch: false,
  vite: {
    build: { cssTarget: 'firefox48' },
  },
  markdown: {
    // Sätteri (Astro's default) has no remark plugins; the Wiki.js quirks need remark.
    processor: unified({
      gfm: true,
      smartypants: false,
      // Wiki.js dialect first ({.attrs}, callouts, heading ids); then single newlines -> <br>.
      remarkPlugins: [remarkWikijs, remarkBreaks],
    }),
  },
});
