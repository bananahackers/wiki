// Builds the full-text search index at build time, so phones only look terms up and never have
// to index anything themselves. Format (see bhSearch in search-core.mjs):
//   { v: 1, d: [[url, title, snippet, section], ...], t: { term: [doc, score, doc, score, ...] } }
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { visit, SKIP } from 'unist-util-visit';
import { bhTokenize } from './search-core.mjs';

const parser = unified().use(remarkParse).use(remarkGfm);

// Nodes whose children are blocks: join those with a space so words of neighbouring
// paragraphs, headings, list items or table cells don't run together ("counterfeitBy").
const BLOCK_PARENTS = new Set(['root', 'blockquote', 'list', 'listItem', 'table', 'tableRow', 'footnoteDefinition']);
function textOf(node) {
  if ('value' in node && typeof node.value === 'string') return node.value;
  if (!node.children) return node.alt || '';
  const sep = BLOCK_PARENTS.has(node.type) ? ' ' : '';
  return node.children.map(textOf).join(sep);
}
const WEIGHT = { title: 12, heading: 5, tag: 5, description: 3, body: 1 };
const BODY_CAP = 4; // repeated words in the body count at most this often (long pages don't win)

/** Plain text, headings and sections of a Markdown body. Raw HTML keeps its text but loses its
 *  tags, scripts, styles and comments; Wiki.js {.attrs} blocks are dropped.
 *  `slugs`: the rendered heading ids in document order (Astro's headings), used as section
 *  anchors. Sections are split at top-level headings: [[anchor, heading, text], ...]. */
export function plainText(markdown, slugs = []) {
  const tree = parser.parse(markdown);
  const headings = [];
  visit(tree, (node, index, parent) => {
    if (node.type === 'html' && parent) {
      const inner = node.value
        .replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&(amp|lt|gt|quot|apos|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'" })[e])
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
      parent.children.splice(index, 1, { type: 'text', value: ` ${inner} ` });
      return [SKIP, index + 1];
    }
    if (node.type === 'heading') headings.push(textOf(node));
  });
  const clean = (s) => s.replace(/\{[.#][^{}]*\}/g, ' ').replace(/\s+/g, ' ').trim();
  // Anchors only if every heading has a rendered id (otherwise they could point at the wrong one).
  const ids = slugs.filter((s) => s !== 'footnote-label');
  const anchors = ids.length === headings.length ? ids : [];
  const sections = [];
  let current = { anchor: '', heading: '', parts: [] };
  let k = 0; // headings seen so far, nested ones included
  for (const child of tree.children) {
    if (child.type === 'heading') {
      sections.push(current);
      current = { anchor: anchors[k] || '', heading: clean(textOf(child)), parts: [] };
      k++;
      continue;
    }
    visit(child, 'heading', () => {
      k++;
    });
    current.parts.push(textOf(child));
  }
  sections.push(current);
  return {
    text: clean(textOf(tree)),
    headings: headings.map(clean),
    sections: sections
      .map((s) => [s.anchor, s.heading, clean(s.parts.join(' '))])
      .filter((s) => s[1] || s[2]),
  };
}

/**
 * Section texts for match excerpts, loaded by the browser after the index (/search-text.json):
 * { v: 1, s: [[[anchor, heading, text], ...], ...] }, one entry per page in index order.
 * @param {{ body: string, slugs?: string[] }[]} pages
 */
export function buildSearchText(pages) {
  return { v: 1, s: pages.map((p) => plainText(p.body, p.slugs || []).sections) };
}

/**
 * @param {{ url: string, title: string, description?: string, tags?: string[], section?: string, body: string }[]} pages
 */
export function buildSearchIndex(pages) {
  const docs = [];
  const terms = new Map(); // term -> Map(doc -> score)
  pages.forEach((page, doc) => {
    const { text, headings } = plainText(page.body);
    // A "REDIRECT: https://..." description is a note for editors, not a useful snippet.
    const description = /^REDIRECT:/i.test(page.description || '') ? '' : page.description;
    const snippet = description || (text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, '')}…` : text);
    docs.push([page.url, page.title, snippet, page.section || '']);
    const score = new Map();
    const count = (words, weight, cap = Infinity) => {
      const seen = new Map();
      for (const w of words) {
        const n = (seen.get(w) || 0) + 1;
        seen.set(w, n);
        if (n <= cap) score.set(w, (score.get(w) || 0) + weight);
      }
    };
    count(bhTokenize(page.title), WEIGHT.title, 1);
    count(bhTokenize(headings.join(' ')), WEIGHT.heading, 2);
    count(bhTokenize((page.tags || []).join(' ')), WEIGHT.tag, 1);
    count(bhTokenize(page.description || ''), WEIGHT.description, 1);
    count(bhTokenize(text), WEIGHT.body, BODY_CAP);
    for (const [term, s] of score) {
      if (!terms.has(term)) terms.set(term, new Map());
      terms.get(term).set(doc, Math.round(s));
    }
  });
  const t = {};
  for (const term of [...terms.keys()].sort()) {
    const postings = [];
    for (const [doc, s] of [...terms.get(term)].sort((a, b) => b[1] - a[1])) postings.push(doc, s);
    t[term] = postings;
  }
  return { v: 1, d: docs, t };
}
