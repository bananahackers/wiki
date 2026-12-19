// Remark plugin reproducing the Wiki.js 2 markdown dialect (markdown-it-attrs + Wiki.js renderer).
//
// - `{.class #id key="value"}` attribute blocks:
//   - directly after an inline element (image, link, code, emphasis) -> that element
//     e.g. `![](x.png){.align-center width="30%"}`
//   - at the end of a heading -> the heading, e.g. `## Title {#anchor}`
//   - at the end of a paragraph -> the enclosing block:
//       last paragraph of a blockquote -> the blockquote (callouts: `> text\n{.is-info}`)
//       inside a list item, on its own line -> the list (`{.links-list}`)
//       inside a list item, same line -> the list item
//       otherwise -> the paragraph
//   - a paragraph that is only `{...}` -> the previous sibling block (not raw HTML)
//   Anywhere else (mid-paragraph after plain text) Wiki.js left them literal, so do we.
//   Only id, class, target, width and height are emitted (Wiki.js allowed id/class/target
//   and sanitised the rest); other keys are dropped with a build warning.
// - Old callout classes `.info` / `.warning` are normalised to `.is-info` / `.is-warning`.
// - Heading ids follow Wiki.js: uslug(text) or the explicit `{#id}`, `h-` prefix if it
//   starts with a digit, `-1`, `-2`, ... for duplicates (explicit ids included).
// - Code fence languages are lowercased (`JS` -> `js`), as Wiki.js matched them case-insensitively.
//
// Must run before remark-breaks, which would turn the `\n` before `{...}` into a <br>.
import { visit, SKIP } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';
import uslug from 'uslug';

const TOKEN = String.raw`(?:\.[\w-]+|#[\w-]+|[\w-]+=(?:"[^"]*"|'[^']*'|[^\s}]+))`;
const ATTRS = String.raw`\{\s*${TOKEN}(?:\s+${TOKEN})*\s*\}`;
const AT_START = new RegExp(`^${ATTRS}`);
const WHOLE = new RegExp(`^${ATTRS}$`);
const ONLY = new RegExp(`^\\s*${ATTRS}\\s*$`);
const INLINE_TARGETS = new Set(['image', 'link', 'inlineCode', 'emphasis', 'strong', 'delete']);
const CLASS_ALIASES = { info: 'is-info', warning: 'is-warning' };
const ALLOWED_KEYS = new Set(['target', 'width', 'height']);
// Ids remark itself emits; reserve them so headings never collide.
const RESERVED_IDS = ['footnote-label'];

/** Parse `{.a .b #id k="v"}` into hast properties (allowlisted keys only). */
export function parseAttrs(src, file) {
  const props = {};
  const classes = [];
  for (const [tok] of src.slice(1, -1).matchAll(new RegExp(TOKEN, 'g'))) {
    if (tok[0] === '.') classes.push(CLASS_ALIASES[tok.slice(1)] ?? tok.slice(1));
    else if (tok[0] === '#') props.id = tok.slice(1);
    else {
      const eq = tok.indexOf('=');
      const key = tok.slice(0, eq).toLowerCase();
      const value = tok.slice(eq + 1).replace(/^(["'])(.*)\1$/, '$2');
      if (ALLOWED_KEYS.has(key)) props[key] = value;
      else console.warn(`[remark-wikijs] ${file?.path ?? ''}: dropped attribute "${key}" in ${src}`);
    }
  }
  if (classes.length) props.className = classes;
  return props;
}

function addProps(node, props) {
  const data = (node.data ??= {});
  const hp = (data.hProperties ??= {});
  const { className, ...rest } = props;
  Object.assign(hp, rest);
  if (className) hp.className = [...(hp.className ?? []), ...className];
}

/**
 * Find a trailing `{...}` in a text value without regex backtracking:
 * returns { start, ws, attrs } where `ws` is the whitespace before it, or null.
 */
function matchTrailing(value) {
  const end = value.trimEnd().length;
  const open = value.lastIndexOf('{', end - 1);
  if (open < 0 || value[end - 1] !== '}') return null;
  const attrs = value.slice(open, end);
  if (!WHOLE.test(attrs)) return null;
  let start = open;
  while (start > 0 && /\s/.test(value[start - 1])) start--;
  return { start, ws: value.slice(start, open), attrs };
}

/** Strip a trailing `{...}` from the last text child; returns { props, ownLine } or null. */
function takeTrailing(node, file) {
  const last = node.children?.at(-1);
  if (last?.type !== 'text') return null;
  const m = matchTrailing(last.value);
  if (!m) return null;
  // Directly attached to a preceding inline element: handled by the inline pass.
  if (m.start === 0 && !m.ws && INLINE_TARGETS.has(node.children.at(-2)?.type)) return null;
  last.value = last.value.slice(0, m.start);
  if (!last.value) node.children.pop();
  // A hard break right before own-line attrs would leave a stray <br>.
  while (node.children.at(-1)?.type === 'break') node.children.pop();
  return { props: parseAttrs(m.attrs, file), ownLine: m.ws.includes('\n') || m.start === 0 };
}

export default function remarkWikijs() {
  return (tree, file) => {
    // 1. Inline attrs directly after an inline element.
    visit(tree, 'text', (node, index, parent) => {
      const prev = parent?.children[index - 1];
      if (!prev || !INLINE_TARGETS.has(prev.type)) return;
      const m = node.value.match(AT_START);
      if (!m) return;
      addProps(prev, parseAttrs(m[0], file));
      node.value = node.value.slice(m[0].length);
      if (!node.value) {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
    });

    // 2. Headings: trailing attrs + Wiki.js-compatible ids (explicit ids go through the same rules).
    const seen = new Set(RESERVED_IDS);
    visit(tree, 'heading', (node) => {
      const t = takeTrailing(node, file);
      const last = node.children.at(-1);
      if (last?.type === 'text') last.value = last.value.trimEnd();
      if (t) addProps(node, t.props);
      let id = node.data?.hProperties?.id ?? uslug(toString(node, { includeHtml: false, includeImageAlt: false }));
      if (/^\d/.test(id)) id = `h-${id}`;
      if (seen.has(id)) {
        let i = 1;
        while (seen.has(`${id}-${i}`)) i++;
        id = `${id}-${i}`;
      }
      addProps(node, { id });
      seen.add(id);
    });

    // 3. Paragraph attrs -> paragraph, blockquote, list or list item.
    visit(tree, 'paragraph', (node, index, parent) => {
      if (node.children.every((c) => c.type === 'text') && ONLY.test(toString(node))) {
        const prev = parent.children[index - 1];
        if (prev && prev.type !== 'html') {
          addProps(prev, parseAttrs(toString(node).trim(), file));
          parent.children.splice(index, 1);
          return [SKIP, index];
        }
        return; // nothing to attach to: leave it literal, like Wiki.js
      }
      const t = takeTrailing(node, file);
      if (!t) return;
      const last = node.children.at(-1);
      if (last?.type === 'text') last.value = last.value.replace(/\s+$/, '');
      if (parent.type === 'blockquote' && parent.children.at(-1) === node) {
        addProps(parent, t.props);
      } else if (parent.type === 'listItem' && parent.children.at(-1) === node) {
        // markdown-it-attrs: own line -> the list ("list softbreak"), same line -> the item.
        const list = t.ownLine ? listOf(tree, parent) : null;
        addProps(list ?? parent, t.props);
      } else {
        addProps(node, t.props);
      }
    });

    // 4. Lowercase code fence languages.
    visit(tree, 'code', (node) => {
      if (node.lang) node.lang = node.lang.toLowerCase();
    });

    // 5. The layout renders the page title as the only <h1>. Many Wiki.js pages use `#` for their
    //    sections, so if a page has any h1, shift all its headings down one level (max h6).
    //    Ids were assigned above and do not change.
    let hasH1 = false;
    visit(tree, 'heading', (node) => {
      if (node.depth === 1) hasH1 = true;
    });
    if (hasH1) {
      visit(tree, 'heading', (node) => {
        node.depth = Math.min(node.depth + 1, 6);
      });
    }
  };
}

function listOf(tree, item) {
  let found = null;
  visit(tree, 'list', (list) => {
    if (list.children.includes(item)) {
      found = list;
      return false;
    }
  });
  return found;
}
