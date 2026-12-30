// Outgoing internal links of every published page, read from the Markdown source.
// Not collected in the remark plugin: Astro caches rendered Markdown, so the plugin does not run
// for every page on every build. Covers Markdown links, reference definitions and href in raw HTML,
// resolved with the same rules as remark-links (src/lib/links.mjs).
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import { createLinkResolver, rewriteHtmlUrls } from './links.mjs';

const parser = unified().use(remarkParse).use(remarkGfm);

/** A body of only whitespace and `---`, or a "TBD" placeholder. */
export const isEmpty = (body) => /^[\s-]*(?:tbd\.?)?[\s-]*$/i.test(body ?? '');

/**
 * @param {{ id: string, body: string }[]} pages published pages
 * @returns {Map<string, string[]>} page id -> linked page ids (published pages, no duplicates,
 *   in order of first appearance; links to the page itself left out)
 */
export function pageLinks(pages, { contentDir, publicDir }) {
  const resolver = createLinkResolver({ contentDir, publicDir });
  const out = new Map();
  for (const { id, body } of pages) {
    const found = new Set();
    const add = (href, kind) => {
      const r = resolver.resolve(href, id, { kind });
      if (r && 'url' in r) {
        const target = decodeURI(r.url.replace(/[?#].*$/, '')).replace(/^\/+|\/+$/g, '');
        if (resolver.pages.has(target)) found.add(target || 'home');
      }
      return href;
    };
    const tree = parser.parse(body ?? '');
    visit(tree, ['link', 'definition'], (node) => add(node.url, 'link'));
    visit(tree, 'html', (node) => rewriteHtmlUrls(node.value.replace(/<!--[\s\S]*?-->/g, ''), (url, kind) => (kind === 'href' ? add(url, 'href') : url)));
    found.delete(id);
    out.set(id, [...found]);
  }
  return out;
}
