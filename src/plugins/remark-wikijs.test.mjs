// Run with: pnpm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import remarkWikijs from './remark-wikijs.mjs';

const render = (md) =>
  String(
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkWikijs)
      .use(remarkBreaks)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeStringify, { allowDangerousHtml: true })
      .processSync(md),
  ).trim();

test('callout on blockquote, own line and same line', () => {
  assert.equal(render('> Note\n{.is-info}'), '<blockquote class="is-info">\n<p>Note</p>\n</blockquote>');
  assert.equal(render('> Note {.is-warning}'), '<blockquote class="is-warning">\n<p>Note</p>\n</blockquote>');
});

test('old callout classes are normalised', () => {
  assert.match(render('> x\n{.info}'), /<blockquote class="is-info">/);
  assert.match(render('> x\n{.warning}'), /<blockquote class="is-warning">/);
});

test('inline attrs on images, with allowlisted keys', () => {
  assert.equal(
    render('![](/a.png){.align-center width="30%"}'),
    '<p><img src="/a.png" alt="" width="30%" class="align-center"></p>',
  );
});

test('disallowed keys are dropped', () => {
  const out = render('![](/a.png){.x onerror="alert(1)" style="color:red"}');
  assert.doesNotMatch(out, /onerror|style=/);
  assert.match(out, /class="x"/);
});

test('paragraph attrs, multiple classes', () => {
  assert.equal(render('[a](/a) [b](/b)\n{.text-center .mt-0}'), '<p class="text-center mt-0"><a href="/a">a</a> <a href="/b">b</a></p>');
});

test('own-line attrs after a list go to the list, same-line to the item', () => {
  assert.match(render('- a\n- b\n{.links-list}'), /^<ul class="links-list">/);
  assert.match(render('- a\n  {.links-list}\n- b'), /^<ul class="links-list">/);
  assert.match(render('- a {.x}\n- b'), /<li class="x">a<\/li>/);
});

test('attrs mid-paragraph after plain text stay literal', () => {
  assert.equal(render('[foo]{.small} bar'), '<p>[foo]{.small} bar</p>');
});

test('attrs paragraph after raw HTML stays literal', () => {
  assert.match(render('<div>x</div>\n\n{.foo}'), /\{\.foo\}/);
});

test('no stray <br> before own-line attrs after a hard break', () => {
  assert.equal(render('line  \n{.foo}'), '<p class="foo">line</p>');
});

test('attrs inside code are untouched', () => {
  assert.match(render('`{.x}`'), /<code>\{\.x\}<\/code>/);
  assert.match(render('```\n{.x}\n```'), /\{\.x\}/);
});

test('Wiki.js heading ids: uslug, h- prefix, duplicates', () => {
  const out = render('## Hello World\n## 1. First\n## Hello World\n## Foo <span>bar</span>');
  assert.match(out, /<h2 id="hello-world">/);
  assert.match(out, /<h2 id="h-1-first">/);
  assert.match(out, /<h2 id="hello-world-1">/);
  assert.match(out, /<h2 id="foo-bar">/);
});

test('explicit ids win, but are deduplicated like Wiki.js', () => {
  const out = render('## Foo\n## Other {#foo}\n## X {#2x}');
  assert.match(out, /<h2 id="foo">Foo/);
  assert.match(out, /<h2 id="foo-1">Other/);
  assert.match(out, /<h2 id="h-2x">X/);
});

test('code fence languages are lowercased', () => {
  assert.match(render('```JS\nx\n```'), /class="language-js"/);
});

test('long whitespace runs do not blow up', () => {
  const start = performance.now();
  render(`text {${' '.repeat(50000)}x`);
  assert.ok(performance.now() - start < 500);
});

test('pages with # sections get their headings shifted below the layout h1', () => {
  const out = render('# Specs\n## Detail\n###### Deep');
  assert.match(out, /<h2 id="specs">Specs<\/h2>/);
  assert.match(out, /<h3 id="detail">Detail<\/h3>/);
  assert.match(out, /<h6 id="deep">Deep<\/h6>/);
  assert.match(render('## Only h2'), /<h2 id="only-h2">/); // unchanged without an h1
});
