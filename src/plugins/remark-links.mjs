// Rewrites internal links/images to canonical URLs and fails the build on broken ones.
// Covers markdown links, images, reference definitions and href/src/srcset in raw HTML.
// Drafts (published: false) only get warnings, since they are not part of the site.
import { visit } from 'unist-util-visit';
import { createLinkResolver, rewriteHtmlUrls } from '../lib/links.mjs';

export default function remarkLinks({ contentDir, publicDir, base = '/' }) {
  let resolver;
  return (tree, file) => {
    resolver ??= createLinkResolver({ contentDir, publicDir, base });
    if (!resolver.isContentFile(file.path)) return;
    const pageId = resolver.pageIdOf(file.path);
    const broken = [];
    let rescanned = false;
    const fix = (href, kind) => {
      let r = resolver.resolve(href, pageId, { kind });
      // The dev server keeps running while files are added or removed: rescan once before failing.
      if (r && 'error' in r && !rescanned) {
        resolver.rescan();
        rescanned = true;
        r = resolver.resolve(href, pageId, { kind });
      }
      if (!r) return href;
      if ('error' in r) {
        broken.push(r.error);
        return href;
      }
      return r.url;
    };

    visit(tree, ['link', 'image', 'definition'], (node) => {
      node.url = fix(node.url, node.type === 'image' ? 'image' : 'link');
    });
    visit(tree, 'html', (node) => {
      node.value = rewriteHtmlUrls(node.value, fix);
    });

    if (!broken.length) return;
    const isDraft = resolver.drafts.has(pageId === 'home' ? '' : pageId);
    const message = `Broken internal links in ${pageId}:\n  ${broken.join('\n  ')}\nRun \`pnpm check:links\` for a full report.`;
    if (isDraft) console.warn(`[remark-links] (draft) ${message}`);
    else file.fail(message);
  };
}
