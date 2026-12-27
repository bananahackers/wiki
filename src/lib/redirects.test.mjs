// Run with: pnpm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { buildRedirects, fallbackScript, redirectScript, LEGACY, MOVED } from './redirects.mjs';

const root = mkdtempSync(join(tmpdir(), 'redirects-test-'));
const contentDir = join(root, 'content');
const publicDir = join(root, 'public');
mkdirSync(publicDir, { recursive: true });
const page = (id, wikiPath = id, published = true) => {
  const f = join(contentDir, `${id}.md`);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, `---\ntitle: x\npublished: ${published}\nwikijs:\n  id: 1\n  path: ${wikiPath}\n---\n`);
};
page('home');
page('root');
page('credits', 'Credits');
// every redirect target must exist
for (const to of new Set([...Object.values(LEGACY), ...Object.values(MOVED)])) if (to !== '/' && to !== '/root') page(to.slice(1));
page('draft', 'draft', false);
test.after(() => rmSync(root, { recursive: true, force: true }));

const built = buildRedirects({ contentDir, publicDir });
const { redirects, pages } = built;

test('every page gets an /en/ redirect with trailing slash', () => {
  assert.equal(redirects['/en'], '/');
  assert.equal(redirects['/en/root'], '/root/');
  assert.equal(redirects['/en/devices/nokia/nokia-leo'], '/devices/nokia/nokia-leo/');
  assert.ok(!('/en/draft' in redirects));
});

test('legacy device URLs and moved pages', () => {
  assert.equal(redirects['/devices/nokia-8110-4g'], '/devices/nokia/nokia-argon/');
  assert.equal(redirects['/devices/nokia/weeknd-tracfone'], '/devices/nokia/nokia-weeknd/');
  assert.equal(redirects['/development/edl'], '/guides/boot/edl/');
  assert.equal(redirects['/install-omnisd'], '/guides/omnisd/');
  assert.equal(redirects['/home'], '/');
});

test('mixed-case Wiki.js paths (and their /en/ form) redirect on case-sensitive disks', () => {
  // On macOS/Windows these are skipped on purpose (they would overwrite /credits/).
  if (process.platform === 'linux') {
    assert.equal(redirects['/Credits'], '/credits/');
    assert.equal(redirects['/en/Credits'], '/credits/');
  }
  assert.ok(!pages.includes('/draft/'));
});

test('redirects may not clash with public/ files', () => {
  writeFileSync(join(publicDir, 'home'), '');
  assert.throws(() => buildRedirects({ contentDir, publicDir }), /clashes with public/);
  rmSync(join(publicDir, 'home'));
});

const run = (path, script = fallbackScript(built)) => {
  let got = null;
  new Function('location', script)({ pathname: path, search: '?q=1', hash: '#h', replace: (u) => (got = u) });
  return got;
};

test('404 fallback: casing, locale and Wiki.js prefixes, index.html', () => {
  assert.equal(run('/ROOT'), '/root/?q=1#h');
  assert.equal(run('/it/root/'), '/root/?q=1#h');
  assert.equal(run('/e/en/root'), '/root/?q=1#h');
  assert.equal(run('/h/en/root'), '/root/?q=1#h');
  assert.equal(run('/s/root'), '/root/?q=1#h');
  assert.equal(run('/root/index.html'), '/root/?q=1#h');
  assert.equal(run('/EN/devices/NOKIA-8110-4G'), '/devices/nokia/nokia-argon/?q=1#h');
  assert.equal(run('/EN'), '/?q=1#h');
});

test('404 fallback: Wiki.js tag browsing goes to the tag list', () => {
  assert.equal(run('/t'), '/tags/?q=1#h');
  assert.equal(run('/t/800t/customization'), '/tags/?q=1#h');
  assert.equal(run('/en/t/nokia'), '/tags/?q=1#h');
  assert.equal(run('/tools'), null); // only /t itself, not words starting with t
  assert.equal(run('/Tags/Nokia'), '/tags/nokia/?q=1#h'); // casing
  assert.equal(run('/tags/customization/'), '/tags/?q=1#h'); // no such tag (any more)
  assert.equal(run('/tagsx'), null);
  assert.equal(run('/wiki/t/nokia', fallbackScript({ ...built, base: '/wiki/' })), '/wiki/tags/?q=1#h');
});

test('404 fallback leaves unknown paths, bare 2-letter paths and the current page alone', () => {
  assert.equal(run('/nope'), null);
  assert.equal(run('/en/nope'), null);
  assert.equal(run('/fr'), null);
  assert.equal(run('/js/'), null);
  assert.equal(run('/root/'), null); // already canonical: no loop
});

test('inline scripts are ES5 and cannot break out of <script>', () => {
  const script = fallbackScript({ redirects: { '/a</script><b>\u2028': '/' }, pages: ['/'] });
  assert.doesNotMatch(script, /=>|\blet\b|\bconst\b|`|<\/script|\u2028/);
  assert.doesNotMatch(redirectScript('/x</script>'), /<\/script/);
});

test('with a base path, redirect targets and the 404 fallback use it', () => {
  const based = buildRedirects({ contentDir, publicDir, base: '/wiki/' });
  assert.equal(based.redirects['/en/root'], '/wiki/root/'); // sources stay unprefixed (Astro adds the base)
  assert.equal(based.redirects['/devices/nokia-8110-4g'], '/wiki/devices/nokia/nokia-argon/');
  const script = fallbackScript({ ...based, base: '/wiki/' });
  assert.equal(run('/wiki/ROOT', script), '/wiki/root/?q=1#h');
  assert.equal(run('/wiki/it/root', script), '/wiki/root/?q=1#h');
  assert.equal(run('/WIKI/devices/NOKIA-8110-4G', script), '/wiki/devices/nokia/nokia-argon/?q=1#h');
  assert.equal(run('/wiki/EN', script), '/wiki/?q=1#h');
  assert.equal(run('/wiki/nope', script), null);
  assert.equal(run('/wiki/root/', script), null);
  assert.equal(run('/wikipedia', script), null); // only a whole /wiki segment is the base
});
