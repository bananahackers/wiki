// Redirects for old wiki.bananahackers.net URLs, used by astro.config.mjs and the 404 page.
// Static output: Astro writes a <meta http-equiv="refresh"> page (with rel=canonical) per source.
// Anything not covered here is handled client-side by src/pages/404.astro.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { frontmatterOf, isDraft } from './links.mjs';

// Old device URLs (from the Wiki.js site's redirect-legacy-page.js), re-targeted to the real pages.
// The old script pointed at /devices/nokia/<codename>, which never existed; those are sources too.
export const LEGACY = {
  '/devices/nokia-8110-4g': '/devices/nokia/nokia-argon',
  '/devices/nokia-argon': '/devices/nokia/nokia-argon',
  '/devices/nokia/argon': '/devices/nokia/nokia-argon',
  '/devices/nokia-2720-flip': '/devices/nokia/nokia-beatles',
  '/devices/nokia-beatles': '/devices/nokia/nokia-beatles',
  '/devices/nokia/beatles': '/devices/nokia/nokia-beatles',
  '/devices/nokia-800-tough': '/devices/nokia/nokia-coconut',
  '/devices/nokia-coconut': '/devices/nokia/nokia-coconut',
  '/devices/nokia/coconut': '/devices/nokia/nokia-coconut',
  '/devices/nokia-6300-4g': '/devices/nokia/nokia-leo',
  '/devices/nokia-leo': '/devices/nokia/nokia-leo',
  '/devices/nokia/leo': '/devices/nokia/nokia-leo',
  '/devices/nokia-8000-4g': '/devices/nokia/nokia-sparkler',
  '/devices/nokia-sparkler': '/devices/nokia/nokia-sparkler',
  '/devices/nokia/sparkler': '/devices/nokia/nokia-sparkler',
  '/devices/nokia-2760-flip': '/devices/nokia/nokia-weeknd',
  '/devices/nokia/weeknd-tracfone': '/devices/nokia/nokia-weeknd',
  '/devices/nokia-2780-flip': '/devices/nokia/nokia-weeknd',
  '/devices/nokia-weeknd': '/devices/nokia/nokia-weeknd',
  '/devices/nokia/weeknd': '/devices/nokia/nokia-weeknd',
  '/devices/alcatel-4043s': '/devices/tcl/alcatel-4043s',
  '/devices/alcatel-4044': '/devices/tcl/alcatel-4044',
  '/devices/alcatel-4052': '/devices/tcl/alcatel-4052',
  '/devices/alcatel-a406dl': '/devices/tcl/alcatel-a406dl',
};

// Moved, renamed or deleted pages, and old slugs that Wiki.js pages and other sites linked to.
export const MOVED = {
  '/home': '/',
  '/development/edl': '/guides/boot/edl',
  '/development/edl/disassemble': '/guides/boot/edl/disassemble',
  '/development/edl/diy-edl-cable': '/guides/boot/edl/cable',
  '/development/adb': '/development/adb-and-fastboot',
  '/development/device-api/device-storage': '/development/device-api/device-storage/device-storage',
  '/devices/2720-flip': '/devices/nokia/nokia-beatles',
  '/devices/alcatel-ot-4044': '/devices/tcl/alcatel-4044',
  '/devices/alcatel-4052rcwz': '/devices/tcl/alcatel-4052',
  '/devices/doro-devices': '/devices/doro-706070507070',
  '/devices/adb-no-debugging': '/devices/locked-devices',
  '/customizations/customize-shortcuts': '/customizations/customize-shortucts',
  '/customizations/fix-the-keypad-speed': '/customizations/fix-keypad-speed',
  '/customizations/uninstalling-pre-installed-apps': '/guides/removing-preinstalled-apps',
  '/temporary-root': '/root/temporary-root',
  '/root/recovery-mode': '/guides/boot/recovery',
  '/install-omnisd': '/guides/omnisd',
  '/sideloading/omnisd': '/guides/omnisd',
  '/guides/omnisd/gerda-filespkggab': '/install-omnisd/gerda-filespkggab',
  '/install-omnisd/omnisd-manual-install': '/install-omnisd/manual-data-patch',
  '/install-omnisd/mediatek-jailbreak': '/install-omnisd/cache-injection',
  // deleted as a near-duplicate of the Nokia 2780 guide
  '/guides/new-page': '/guides/removing-preinstalled-apps-nokia-2780',
};

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

/** True if the file system at `dir` ignores case (macOS/Windows defaults). */
function caseInsensitive(dir) {
  const probe = dir.replace(/[a-z](?=[^a-z]*$)/i, (c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()));
  return probe !== dir && existsSync(probe);
}

const withSlash = (p) => (p === '/' ? p : `${p.replace(/\/+$/, '')}/`);

/**
 * @returns {{ redirects: Record<string, string>, pages: string[] }}
 *   redirects: source path -> destination URL (Astro config format)
 *   pages: canonical URLs of all published pages (for the 404 lookup)
 */
export function buildRedirects({ contentDir, publicDir, base = '/' }) {
  const prefix = base.replace(/\/+$/, ''); // destinations need it; Astro prefixes the sources
  const pages = new Set();
  const mixedCase = {};
  for (const f of walk(contentDir).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(f, 'utf8');
    if (isDraft(text)) continue;
    const id = relative(contentDir, f).split(sep).join('/').replace(/\.md$/, '');
    const url = id === 'home' ? '/' : `/${id}/`;
    pages.add(url);
    const original = frontmatterOf(text).match(/^\s+path:\s*"?([^"\n]+)"?\s*$/m)?.[1];
    if (original && original !== id && original.toLowerCase() === id) mixedCase[`/${original}`] = url;
  }

  const redirects = {};
  const add = (from, to) => {
    if (!/^\/[a-z0-9/._-]*$/i.test(from)) throw new Error(`[redirects] unexpected characters in ${from}`);
    if (from in redirects) throw new Error(`[redirects] duplicate source ${from}`);
    if (pages.has(withSlash(from))) throw new Error(`[redirects] ${from} would shadow an existing page`);
    if (publicDir && existsSync(join(publicDir, from))) throw new Error(`[redirects] ${from} clashes with public${from}`);
    if (!pages.has(withSlash(to))) throw new Error(`[redirects] ${from} -> ${to}: target is not a published page`);
    redirects[from] = prefix + withSlash(to);
  };
  // /en/<page> -> /<page>/ (Wiki.js locale prefix). Explicit entries keep the trailing slash,
  // which a dynamic '/en/[...slug]' redirect would drop (costing an extra hop on GitHub Pages).
  for (const url of pages) add(url === '/' ? '/en' : `/en${url.slice(0, -1)}`, url);
  for (const [from, to] of Object.entries(LEGACY)) add(from, to);
  for (const [from, to] of Object.entries(MOVED)) add(from, to);
  // Mixed-case originals (and their /en/ form). On a case-insensitive disk these would overwrite
  // the lowercase pages, so they are skipped there; the 404 fallback still lowercases the path.
  // The deploy target must be case-sensitive too (GitHub Pages is; check an SSH host).
  if (!caseInsensitive(contentDir)) {
    for (const [from, to] of Object.entries(mixedCase)) {
      add(from, to);
      add(`/en${from}`, to);
    }
  }

  return { redirects, pages: [...pages].sort() };
}

/** JSON safe to inline in a <script>: no `</script>`, and no U+2028/2029 (syntax errors before ES2019). */
const inlineJson = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

/**
 * Inline ES5 script for the 404 page (must run on KaiOS 2.5 / Gecko 48). Recovers old URLs that
 * no static redirect covers: other casing, a 2-letter locale prefix, the Wiki.js /e/ (editor),
 * /h/ (history) and /s/ (source) prefixes, trailing slashes and /index.html. Wiki.js tag browsing
 * (/t, /t/<tags>) goes to /tags/: the old tags were renamed or merged, so there's no 1:1 target.
 */
export function fallbackScript({ redirects, pages, base = '/' }) {
  const prefix = base.replace(/\/+$/, '');
  // key: lowercased path without trailing slash -> canonical URL. Pages are stored as 1 ('' = home)
  // and get their slash back at lookup; /en/* redirects are left out (the prefix rule covers them).
  const table = {};
  for (const url of pages) table[url.replace(/\/$/, '')] = 1;
  for (const [from, to] of Object.entries(redirects)) {
    if (!/^\/en(\/|$)/i.test(from)) table[from.toLowerCase().replace(/\/$/, '')] = to;
  }
  return `(function () {
  var table = ${inlineJson(table)};
  var prefix = ${inlineJson(prefix)};
  var path = location.pathname;
  try { path = decodeURIComponent(path); } catch (e) {}
  var head = path.slice(0, prefix.length + 1).toLowerCase();
  if (prefix && (head === prefix.toLowerCase() + '/' || head === prefix.toLowerCase())) path = path.slice(prefix.length);
  path = path.toLowerCase().replace(/\\/index\\.html?$/, '').replace(/\\/+$/, '');
  var bare = path.replace(/^\\/[ehs](?=\\/)/, '');
  var candidates = [path, bare];
  // Strip a locale prefix only when something is left, so /fr or /js still show the 404.
  var noLocale = bare.replace(/^\\/[a-z]{2}(?=\\/.)/, '');
  if (noLocale !== bare) candidates.push(noLocale);
  if (bare === '/en') candidates.push('');
  // /Tags/Nokia -> /tags/nokia/; a tag that doesn't exist (e.g. an old Wiki.js one) -> /tags/
  if (/^\\/tags(\\/|$)/.test(path)) {
    var tag = prefix + path + '/';
    location.replace((tag !== location.pathname ? tag : prefix + '/tags/') + location.search + location.hash);
    return;
  }
  if (/^\\/t(\\/|$)/.test(noLocale)) { location.replace(prefix + '/tags/' + location.search + location.hash); return; }
  for (var i = 0; i < candidates.length; i++) {
    var hit = table[candidates[i]];
    var target = hit === 1 ? prefix + (candidates[i] || '') + '/' : hit;
    if (target && target !== location.pathname) {
      location.replace(target + location.search + location.hash);
      return;
    }
  }
})();`;
}

/**
 * Inline ES5 script for redirect stubs (src/pages/3xx.astro): like the meta refresh, but keeps
 * the query string and #anchor of old links.
 */
export const redirectScript = (to) =>
  `location.replace(${inlineJson(to)} + location.search + location.hash);`;
