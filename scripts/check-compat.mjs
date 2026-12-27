// Guard for KaiOS 2.5 (Gecko 48): scan the built site for CSS and JS that this engine lacks.
// Usage: pnpm build && pnpm check:compat
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'acorn';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

// [pattern, what Gecko 48 lacks]
const CSS = [
  [/:where\(/, ':where() (Firefox 78)'],
  [/:is\(/, ':is() (Firefox 78)'],
  [/:has\(/, ':has() (Firefox 121)'],
  [/:focus-visible/, ':focus-visible (Firefox 85)'],
  [/display:\s*(inline-)?grid/, 'CSS grid (Firefox 52)'],
  [/(^|[;{\s])(row-|column-)?gap:/, 'flex gap (Firefox 63)'],
  [/prefers-color-scheme/, 'prefers-color-scheme (Firefox 67)'],
  [/(^|[;{\s])inset:/, 'inset (Firefox 66)'],
  [/aspect-ratio\s*:/, 'aspect-ratio (Firefox 89)'],
  [/\b(clamp|min|max)\(/, 'clamp()/min()/max() (Firefox 75)'],
  [/&[\s.:#[>+~]/, 'CSS nesting (Firefox 117)'],
  [/@layer\b/, '@layer (Firefox 97)'],
  [/@container\b/, 'container queries (Firefox 110)'],
  [/#[0-9a-f]{8}\b|#[0-9a-f]{4}\b(?![-\w])/i, '#rrggbbaa/#rgba colours (Firefox 49)'],
  [/\b(rgba?|hsla?)\([^)]*\//i, 'space-separated rgb()/hsl() with / alpha (Firefox 52)'],
  [/:focus-within/, ':focus-within (Firefox 52)'],
  [/flow-root/, 'display: flow-root (Firefox 53)'],
  [/::placeholder/, '::placeholder (Firefox 51)'],
  [/:not\([^)]*,/, ':not() with a selector list (Firefox 84)'],
  [/\benv\(/, 'env() (Firefox 65)'],
  [/overflow-wrap:\s*anywhere/, 'overflow-wrap: anywhere (Firefox 65)'],
  [/@supports\s+selector/, '@supports selector() (Firefox 69)'],
];
// Scripts are parsed as ES5: anything newer (let/const, arrows, template literals, classes,
// modules, optional chaining, async...) fails the parse. Built-ins are not checked.
const checkJs = (file, code, where) => {
  try {
    parse(code, { ecmaVersion: 5, sourceType: 'script' });
  } catch (e) {
    const at = e.pos ?? 0;
    problems.push(`${relative(dist, file)}: not ES5 in ${where} (${e.message}): \u2026${code.slice(Math.max(0, at - 30), at + 30).replace(/\s+/g, ' ')}\u2026`);
  }
};

const problems = [];
const check = (file, text, rules, where) => {
  for (const [re, why] of rules) {
    const m = text.match(re);
    if (m) problems.push(`${relative(dist, file)}: ${why} in ${where}: …${text.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' ')}…`);
  }
};

let files = 0;
for (const f of walk(dist)) {
  if (f.endsWith('.css')) {
    files++;
    check(f, readFileSync(f, 'utf8'), CSS, 'stylesheet');
  } else if (f.endsWith('.html')) {
    files++;
    const html = readFileSync(f, 'utf8');
    if (/<script[^>]*type=["']?module/i.test(html)) problems.push(`${relative(dist, f)}: <script type="module"> (Firefox 60)`);
    for (const [, css] of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)) check(f, css, CSS, '<style>');
    // style="…" and on*="…" attributes (page content can contain raw HTML)
    for (const [, , css] of html.matchAll(/\sstyle=(["'])(.*?)\1/gi)) check(f, `{${css}}`, CSS, 'style attribute');
    for (const [, , js] of html.matchAll(/\son[a-z]+=(["'])(.*?)\1/gi)) checkJs(f, js.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'), 'event handler attribute');
    for (const [, js] of html.matchAll(/<script(?![^>]*type=["']?application\/(?:ld\+)?json)[^>]*>([\s\S]*?)<\/script>/gi)) {
      // strip string/JSON literals so data cannot trigger false positives
      checkJs(f, js, 'inline script');
    }
  } else if (f.endsWith('.js')) {
    // Hand-written ES5 scripts (e.g. /search.js): parsed like inline scripts.
    files++;
    checkJs(f, readFileSync(f, 'utf8'), 'script file');
  }
}
const unique = [...new Set(problems)];
console.log(unique.length ? unique.join('\n') : `No Gecko 48 problems found in ${files} files.`);
process.exitCode = unique.length ? 1 : 0;
