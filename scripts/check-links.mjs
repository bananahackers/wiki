// Report every broken internal link across all pages (the build stops at the first failing page).
// Uses the same parse pipeline and resolver as the build. Drafts are reported as warnings.
// Usage: pnpm check:links [--unused]
//   --unused also lists files in public/ that no page (published or draft) references from
//   Markdown. It cannot see references from layouts or CSS, so double-check before deleting.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import remarkWikijs from '../src/plugins/remark-wikijs.mjs';
import { createLinkResolver, frontmatterOf, rewriteHtmlUrls } from '../src/lib/links.mjs';

const contentDir = fileURLToPath(new URL('../src/content/wiki', import.meta.url));
const publicDir = fileURLToPath(new URL('../public', import.meta.url));
const resolver = createLinkResolver({ contentDir, publicDir });
const pipeline = unified().use(remarkParse).use(remarkGfm).use(remarkWikijs);

const used = new Set();
let errors = 0;
let warnings = 0;
const ids = [...resolver.pages, ...resolver.drafts].sort();
for (const id of ids) {
  const draft = resolver.drafts.has(id);
  const pageId = id || 'home';
  const text = readFileSync(`${contentDir}/${pageId}.md`, 'utf8');
  const fm = frontmatterOf(text);
  const body = fm ? text.slice(text.indexOf(fm) + fm.length).replace(/^\r?\n---\r?\n/, '') : text;
  const tree = pipeline.runSync(pipeline.parse(body));
  const broken = [];
  const check = (href, kind) => {
    const r = resolver.resolve(href, pageId, { kind });
    if (r && 'error' in r) broken.push(r.error);
    else if (r) used.add(decodeURI(r.url.replace(/[?#].*$/, '')).toLowerCase());
    return href;
  };
  visit(tree, ['link', 'image', 'definition'], (n) => check(n.url, n.type === 'image' ? 'image' : 'link'));
  visit(tree, 'html', (n) => rewriteHtmlUrls(n.value, check));
  if (broken.length) {
    if (draft) warnings += broken.length;
    else errors += broken.length;
    console.log(`${pageId}${draft ? ' (draft, warning only)' : ''}\n  ${broken.join('\n  ')}`);
  }
}
console.log(
  `\n${errors} broken internal link(s) in ${resolver.pages.size} published pages; ` +
    `${warnings} in ${resolver.drafts.size} drafts.`,
);

if (process.argv.includes('--unused')) {
  const unused = [...resolver.assets.entries()].filter(([lc]) => !used.has(lc)).map(([, real]) => real).sort();
  console.log(
    `\n${unused.length} file(s) in public/ not referenced from any page's Markdown ` +
      `(layouts/CSS not checked):\n  ${unused.join('\n  ')}`,
  );
}
process.exitCode = errors ? 1 : 0;
