// Remark plugin reproducing the Wiki.js 2 markdown dialect (markdown-it-attrs + Wiki.js renderer).
//
// - `{.class #id key="value"}` attribute blocks:
//   - directly after an inline element (image, link, code, emphasis) -> that element
//     e.g. `![](x.png){.align-center width="30%"}`
//   - at the end of a heading -> the heading, e.g. `## Title {#anchor}`
//   - at the end of a paragraph -> the enclosing block:
//       last paragraph of a blockquote -> the blockquote (callouts: `> text\n{.is-info}`)
//       on its own line in the last item of a list -> the list (`{.links-list}`)
//       otherwise -> the paragraph
//   - a paragraph that is only `{...}` -> the previous sibling block
//   Anywhere else (mid-paragraph after plain text) Wiki.js left them literal, so do we.
// - Old callout classes `.info` / `.warning` are normalised to `.is-info` / `.is-warning`.
// - Heading ids follow Wiki.js: uslug(text), `h-` prefix if it starts with a digit,
//   `-1`, `-2`, ... for duplicates. An explicit `{#id}` wins.
// - Code fence languages are lowercased (`JS` -> `js`), as Wiki.js matched them case-insensitively.
//
// Must run before remark-breaks, which would turn the `\n` before `{...}` into a <br>.
import { visit, SKIP } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';
import uslug from 'uslug';

const TOKEN = String.raw`(?:\.[\w-]+|#[\w-]+|[\w-]+=(?:"[^"]*"|'[^']*'|[^\s}]+))`;
const ATTRS = String.raw`\{\s*${TOKEN}(?:\s+${TOKEN})*\s*\}`;
const AT_START = new RegExp(`^${ATTRS}`);
const AT_END = new RegExp(`(\\s*)(${ATTRS})\\s*$`);
const ONLY = new RegExp(`^\\s*${ATTRS}\\s*$`);
const INLINE_TARGETS = new Set(['image', 'link', 'inlineCode', 'emphasis', 'strong', 'delete']);
const CLASS_ALIASES = { info: 'is-info', warning: 'is-warning' };

/** Parse `{.a .b #id k="v"}` into hast properties. */
export function parseAttrs(src) {
  const props = {};
  const classes = [];
  for (const [tok] of src.slice(1, -1).matchAll(new RegExp(TOKEN, 'g'))) {
    if (tok[0] === '.') classes.push(CLASS_ALIASES[tok.slice(1)] ?? tok.slice(1));
    else if (tok[0] === '#') props.id = tok.slice(1);
    else {
      const eq = tok.indexOf('=');
      props[tok.slice(0, eq)] = tok.slice(eq + 1).replace(/^(["'])(.*)\1$/, '$2');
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

/** Strip a trailing `{...}` from the last text child; returns { props, ownLine } or null. */
function takeTrailing(node) {
  const last = node.children?.at(-1);
  if (last?.type !== 'text') return null;
  const m = last.value.match(AT_END);
  if (!m) return null;
  // Directly attached to a preceding inline element: handled by the inline pass.
  if (m.index === 0 && !m[1] && INLINE_TARGETS.has(node.children.at(-2)?.type)) return null;
  last.value = last.value.slice(0, m.index);
  if (!last.value) node.children.pop();
  return { props: parseAttrs(m[2]), ownLine: m[1].includes('\n') };
}

export default function remarkWikijs() {
  return (tree) => {
    // 1. Inline attrs directly after an inline element.
    visit(tree, 'text', (node, index, parent) => {
      const prev = parent?.children[index - 1];
      if (!prev || !INLINE_TARGETS.has(prev.type)) return;
      const m = node.value.match(AT_START);
      if (!m) return;
      addProps(prev, parseAttrs(m[0]));
      node.value = node.value.slice(m[0].length);
      if (!node.value) {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
    });

    // 2. Headings: trailing attrs + Wiki.js-compatible ids.
    const seen = new Set();
    visit(tree, 'heading', (node) => {
      const t = takeTrailing(node);
      const last = node.children.at(-1);
      if (last?.type === 'text') last.value = last.value.trimEnd();
      if (t) addProps(node, t.props);
      let id = node.data?.hProperties?.id;
      if (!id) {
        id = uslug(toString(node));
        if (/^\d/.test(id)) id = `h-${id}`;
        if (seen.has(id)) {
          let i = 1;
          while (seen.has(`${id}-${i}`)) i++;
          id = `${id}-${i}`;
        }
        addProps(node, { id });
      }
      seen.add(id);
    });

    // 3. Paragraph attrs -> paragraph, blockquote or list.
    visit(tree, 'paragraph', (node, index, parent) => {
      if (ONLY.test(toString(node)) && node.children.every((c) => c.type === 'text')) {
        const prev = parent.children[index - 1];
        if (prev) {
          addProps(prev, parseAttrs(toString(node).trim()));
          parent.children.splice(index, 1);
          return [SKIP, index];
        }
        return;
      }
      const t = takeTrailing(node);
      if (!t) return;
      const last = node.children.at(-1);
      if (last?.type === 'text') last.value = last.value.replace(/\s+$/, '');
      if (parent.type === 'blockquote' && parent.children.at(-1) === node) {
        addProps(parent, t.props);
      } else if (t.ownLine && parent.type === 'listItem' && parent.children.at(-1) === node) {
        const list = listOf(tree, parent);
        if (list && list.children.at(-1) === parent) addProps(list, t.props);
        else addProps(node, t.props);
      } else {
        addProps(node, t.props);
      }
    });

    // 4. Lowercase code fence languages.
    visit(tree, 'code', (node) => {
      if (node.lang) node.lang = node.lang.toLowerCase();
    });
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
