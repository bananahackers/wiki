// Run with: pnpm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { createLinkResolver, rewriteHtmlUrls } from './links.mjs';

const root = mkdtempSync(join(tmpdir(), 'links-test-'));
const contentDir = join(root, 'content');
const publicDir = join(root, 'public');
const page = (id, published = true) => {
  const f = join(contentDir, `${id}.md`);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, `---\ntitle: x\npublished: ${published}\n---\nbody\n`);
};
const asset = (p) => {
  const f = join(publicDir, p);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, '');
};
['home', 'root', 'root/temporary-root', 'development/manifest', 'development/device-api/fullscreen',
  'development/device-api/domrequest', 'devices/tcl/alcatel-4044'].forEach((id) => page(id));
page('draft-a', false);
page('draft-b', false);
asset('Images/Foo Bar.PNG');
asset('1_o.png');
asset('root/pic.png');
const { resolve } = createLinkResolver({ contentDir, publicDir });
const url = (href, from, kind) => resolve(href, from, { kind })?.url;
test.after(() => rmSync(root, { recursive: true, force: true }));

test('external and anchor links are left alone', () => {
  for (const h of ['https://example.com/x', 'mailto:a@b.c', 'tel:123', 'javascript:void(0)', '//cdn.x/y', '#top', 'C:\\x'])
    assert.equal(resolve(h, 'root'), null, h);
});

test('site origin, /en/ and /e/en/ prefixes are stripped', () => {
  assert.equal(url('https://wiki.bananahackers.net/en/Root', 'home'), '/root/');
  assert.equal(url('https://wiki.bananahackers.net', 'home'), '/');
  assert.equal(url('https://wiki.bananahackers.net#x', 'home'), '/#x');
  assert.equal(url('/e/en/root/temporary-root', 'home'), '/root/temporary-root/');
});

test('Wiki.js relative link rules', () => {
  assert.equal(url('temporary-root', 'root'), '/root/temporary-root/'); // plain: under the page
  assert.equal(url('../manifest#fullscreen', 'development/device-api/fullscreen'), '/development/manifest/#fullscreen');
  assert.equal(url('./DOMRequest', 'development/device-api/fullscreen'), '/development/device-api/domrequest/');
  assert.equal(url('root', 'home'), '/root/');
});

test('relative images and dotted paths resolve as siblings, also on home', () => {
  assert.equal(url('1_o.png', 'home', 'image'), '/1_o.png');
  assert.equal(url('pic.png', 'root/temporary-root', 'image'), '/root/pic.png');
  assert.equal(url('pic.png', 'root/temporary-root', 'link'), '/root/pic.png');
});

test('assets match case-insensitively and keep their real, encoded name', () => {
  assert.equal(url('/images/foo bar.png', 'home', 'image'), '/Images/Foo%20Bar.PNG');
  assert.equal(url('/Images/Foo%20Bar.PNG', 'home', 'image'), '/Images/Foo%20Bar.PNG');
});

test('broken and unpublished targets', () => {
  assert.match(resolve('/nope', 'root').error, /no such page/);
  assert.match(resolve('/draft-a', 'root').error, /unpublished/);
  assert.equal(url('/draft-a', 'draft-b'), '/draft-a/'); // drafts may link to drafts
});

test('rewriteHtmlUrls only touches href/src/srcset attributes of tags', () => {
  const fix = (u) => u.toUpperCase();
  assert.equal(rewriteHtmlUrls('<a href="/a">x</a>', fix), '<a href="/A">x</a>');
  assert.equal(rewriteHtmlUrls('<IMG SRC=/a>', fix), '<IMG SRC=/A>');
  assert.equal(rewriteHtmlUrls('<img data-src="/a" src=\'/b\'>', fix), '<img data-src="/a" src=\'/B\'>');
  assert.equal(rewriteHtmlUrls('<img title="href=/a" src="/b">', fix), '<img title="href=/a" src="/B">');
  assert.equal(rewriteHtmlUrls('<img srcset="/a 1x, /b 2x">', fix), '<img srcset="/A 1x, /B 2x">');
  assert.equal(rewriteHtmlUrls('&lt;a href="/a"&gt;', fix), '&lt;a href="/a"&gt;');
});

test('with a base path, every internal URL gets the prefix', () => {
  const r = createLinkResolver({ contentDir, publicDir, base: '/wiki/' });
  assert.equal(r.resolve('/root', 'home').url, '/wiki/root/');
  assert.equal(r.resolve('/', 'root').url, '/wiki/');
  assert.equal(r.resolve('/#top', 'root').url, '/wiki/#top');
  assert.equal(r.resolve('1_o.png', 'home', { kind: 'image' }).url, '/wiki/1_o.png');
  assert.equal(r.resolve('https://example.com/', 'home'), null);
});
