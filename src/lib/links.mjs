// Internal link resolution shared by the remark plugin and scripts/check-links.mjs.
//
// Normalises Wiki.js-era hrefs to canonical site URLs and checks that the target exists:
// - `https://wiki.bananahackers.net/x` -> `/x`
// - relative links, as Wiki.js + browsers resolved them on page `a/b` (URL without trailing slash):
//     plain link `x` (no dot)            -> `/a/b/x`   (Wiki.js rewrote these under the page)
//     `./x`, `../x`, `x.png`, images, src -> `/a/x`, `/x`   (left to the browser: siblings)
// - `/en/x`, `/e/en/x` (editor URL) -> `/x`
// - paths are lowercased (pages were moved to lowercase paths); pages get a trailing slash
// - assets are matched case-insensitively against public/ and rewritten to the real file name
// - drafts (published: false) are valid targets only from other drafts
// - with a `base` (site served under a path, e.g. /wiki/), returned URLs get that prefix
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE_ORIGIN = /^https?:\/\/wiki\.bananahackers\.net(?=[/?#]|$)/i;
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/** Frontmatter block of a markdown file (CRLF-safe), or '' if none. */
export const frontmatterOf = (text) => text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)?.[1] ?? '';
export const isDraft = (text) => /^published:\s*false\s*$/m.test(frontmatterOf(text));

/**
 * Rewrite href/src/srcset attribute values inside HTML tags (not in text or other attribute values).
 * `fix(url, kind)` returns the replacement URL; kind is 'href' or 'src'.
 */
export function rewriteHtmlUrls(html, fix) {
  return html.replace(/<[a-z][^>]*>/gi, (tag) =>
    tag.replace(
      /(\s)(href|src|srcset)(\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi,
      (all, ws, name, eq, dq, sq, bare) => {
        const value = dq ?? sq ?? bare;
        const q = dq !== undefined ? '"' : sq !== undefined ? "'" : '';
        const attr = name.toLowerCase();
        const out =
          attr === 'srcset'
            ? value.replace(/(^|,\s*)(\S+)/g, (_, pre, url) => pre + fix(url, 'src'))
            : fix(value, attr);
        return `${ws}${name}${eq}${q}${out}${q}`;
      },
    ),
  );
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const toPosix = (p) => p.split(sep).join('/');

/** Scan the content and public dirs; returns a resolver. Call `rescan()` to pick up new files. */
export function createLinkResolver({ contentDir, publicDir, base = '/' }) {
  const prefix = base.replace(/\/+$/, ''); // '' or '/wiki'
  const pages = new Set(); // published page ids ('' = home)
  const drafts = new Set();
  const assets = new Map(); // lowercased path -> real path

  function rescan() {
    pages.clear();
    drafts.clear();
    assets.clear();
    for (const f of walk(contentDir)) {
      if (!f.endsWith('.md')) continue;
      const id = toPosix(relative(contentDir, f)).replace(/\.md$/, '');
      (isDraft(readFileSync(f, 'utf8')) ? drafts : pages).add(id === 'home' ? '' : id);
    }
    for (const f of walk(publicDir)) {
      const p = '/' + toPosix(relative(publicDir, f));
      const key = p.toLowerCase();
      if (assets.has(key)) console.warn(`[links] public/ files differ only in case: ${assets.get(key)} and ${p}`);
      assets.set(key, p);
    }
  }
  rescan();

  const isContentFile = (filePath) => filePath?.startsWith(contentDir + sep) && filePath.endsWith('.md');
  /** Page id from a content file path, e.g. `.../src/content/wiki/root.md` -> `root`. */
  const pageIdOf = (filePath) => toPosix(relative(contentDir, filePath)).replace(/\.md$/, '');

  /**
   * @param {string} href
   * @param {string} pageId  id of the linking page ('home' for the home page)
   * @param {{ kind?: 'link' | 'image' | 'href' | 'src' }} [opts]
   * @returns {{ url: string } | { error: string } | null} null = not an internal link, leave as is
   */
  function resolve(href, pageId, { kind = 'link' } = {}) {
    if (!href) return null;
    let h = href.trim();
    if (SITE_ORIGIN.test(h)) {
      h = h.replace(SITE_ORIGIN, '');
      if (!h || /^[?#]/.test(h)) h = '/' + h;
    }
    if (h.startsWith('#') || h.startsWith('//') || h.includes('\\') || SCHEME.test(h)) return null;

    const cut = h.search(/[?#]/);
    let path = cut >= 0 ? h.slice(0, cut) : h;
    const suffix = cut >= 0 ? h.slice(cut) : '';
    if (!path) return null; // `?x` only

    if (!path.startsWith('/')) {
      const page = pageId === 'home' ? '' : pageId;
      const pageRelative = (kind === 'link' || kind === 'href') && !/^\.\.?\//.test(path) && !path.includes('.');
      const base = pageRelative && page ? `/${page}/` : `/${page}`;
      path = new URL(path, `https://x${base}`).pathname;
    }
    try {
      path = decodeURI(path);
    } catch {
      /* keep as is */
    }
    path = path.replace(/^\/e\/en(?=\/|$)/i, '').replace(/^\/en(?=\/|$)/i, '') || '/';

    const asset = assets.get(path.toLowerCase());
    if (asset) return { url: prefix + encodeURI(asset) + suffix };

    let id = path.toLowerCase().replace(/^\/+|\/+$/g, '').replace(/\/index$/, '');
    if (id === 'home') id = '';
    const url = prefix + (id ? `/${id}/` : '/') + suffix;
    if (pages.has(id)) return { url };
    const fromDraft = drafts.has(pageId === 'home' ? '' : pageId);
    if (drafts.has(id)) return fromDraft ? { url } : { error: `${href} -> ${path} (unpublished page)` };
    return { error: `${href} -> ${path} (no such page or asset)` };
  }

  return { resolve, rescan, isContentFile, pageIdOf, pages, drafts, assets };
}
