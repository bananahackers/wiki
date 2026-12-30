// Page tree, link graph and contents: checked against the real content, so a new page that falls
// outside every section, or a layout that stops being repeatable, fails here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildTree, hidden, label, sectionOf } from './tree.mjs';
import { pageLinks, isEmpty } from './page-links.mjs';
import { linkGraph, graphData } from './graph.mjs';
import { readGraph, localGraph, fullGraph, centres } from './graph-draw.mjs';
import { frontmatterOf, isDraft } from './links.mjs';
import { tocItems } from './toc.mjs';

const root = fileURLToPath(new URL('../..', import.meta.url));
const contentDir = join(root, 'src/content/wiki');
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const entries = walk(contentDir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ id: relative(contentDir, f).split('\\').join('/').replace(/\.md$/, ''), text: readFileSync(f, 'utf8') }))
  .filter((p) => !isDraft(p.text))
  .map((p) => ({
    id: p.id,
    title: frontmatterOf(p.text).match(/^title:\s*["']?(.*?)["']?\s*$/m)[1],
    body: p.text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, ''),
  }));
const pages = new Map(entries.map((p) => [p.id, { title: p.title, empty: isEmpty(p.body) }]));
const tree = buildTree(pages);
const links = pageLinks(entries, { contentDir, publicDir: join(root, 'public') });
const graph = linkGraph(
  entries.filter((p) => p.id === 'home' || tree.has(p.id)).map((p) => ({
    id: p.id, title: p.title, label: p.id === 'home' ? 'Home' : tree.label(p.id), section: p.id === 'home' ? 'home' : sectionOf(p.id).id, out: links.get(p.id),
  })),
);

test('every published page with text is in the tree, unless hidden', () => {
  const missing = entries.filter((p) => p.id !== 'home' && !pages.get(p.id).empty && !hidden.test(p.id) && !tree.has(p.id)).map((p) => p.id);
  assert.deepEqual(missing, [], 'add these to a section in src/lib/tree.mjs (or to `hidden`)');
});

test('tree parents and trails are pages in the same section', () => {
  for (const [id, parent] of tree.parentOf) {
    assert.ok(tree.has(parent), `${id}: parent ${parent} is not in the tree`);
    assert.equal(sectionOf(tree.trail(id)[0]).id, sectionOf(id).id, id);
  }
  assert.ok(tree.trail('guides/boot/recovery').includes('guides/boot'));
  assert.equal(label('Nokia 8110 4G (nokia-argon)'), 'Nokia 8110 4G');
});

test('links are collected from Markdown, reference links and raw HTML', () => {
  const resolve = (body) => pageLinks([{ id: 'guides', body }], { contentDir, publicDir: join(root, 'public') }).get('guides');
  assert.deepEqual(resolve('[a](/root/temporary-root) [b][x]\n\n[x]: /backup\n\n<a href="/devices/">c</a> <!-- <a href="/glossary">d</a> -->'), ['root/temporary-root', 'backup', 'devices']);
  assert.deepEqual(resolve('[self](/guides/) [file](/logo-64.png) [out](https://example.org/)'), []);
});

test('graph counts are computed from the links', () => {
  const data = graphData(graph, { href: (id) => `/${id}/`, names: {} });
  assert.equal(data.p.length, graph.size);
  assert.equal(data.e.length, [...graph.values()].reduce((n, p) => n + p.out.size, 0));
  for (const p of graph.values()) for (const to of p.out) assert.ok(graph.get(to).in.has(p.id));
});

test('graph pictures are the same every time', () => {
  const json = graphData(graph, { href: (id) => `/${id}/`, names: { devices: 'Devices' } });
  const n = json.p.findIndex(([url]) => url === '/root/temporary-root/');
  assert.equal(localGraph(readGraph(json), n), localGraph(readGraph(json), n));
  assert.match(localGraph(readGraph(json), n), /^<svg[\s\S]*class="here"[\s\S]*<\/svg>$/);
  assert.equal(fullGraph(readGraph(json), { centres, names: json.s }).svg, fullGraph(readGraph(json), { centres, names: json.s }).svg);
});

test('contents: two highest levels, from 3 entries', () => {
  const h = (depth, slug = `h${depth}`) => ({ depth, slug, text: slug });
  assert.deepEqual(tocItems([h(2), h(3)]), []);
  assert.deepEqual(tocItems([h(2), h(3), h(4), h(2, 'b')]).map((x) => x.level), [2, 3, 2]);
  assert.deepEqual(tocItems([h(3), h(3, 'b'), h(4)]).map((x) => x.level), [2, 2, 3]);
  assert.deepEqual(tocItems([h(2), h(2, 'b'), h(2, 'footnote-label')]), []);
});

test('a page whose parent has no text hangs from the section instead', () => {
  const t = buildTree(new Map([...pages, ['guides/omnisd', { title: 'OmniSD', empty: true }]]));
  assert.equal(t.parentOf.get('install-omnisd/manual-jailbreak'), 'sideloading');
  assert.ok(!t.has('guides/omnisd'));
});
