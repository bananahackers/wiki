// Run with: pnpm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'acorn';
import { bhTokenize, bhSearch, bhHighlightParts, bhExcerpt, bhCountWords } from './search-core.mjs';
import { buildSearchIndex, plainText } from './search-index.mjs';

const pages = [
  { url: '/root/', title: 'Root', description: 'Get root privileges', tags: ['root'], body: '## Temporary root\nUse **Wallace** on KaiOS.' },
  { url: '/devices/nokia/nokia-argon/', title: 'Nokia 8110 4G', body: 'The bananaphone. Jailbreak it with OmniSD.\n\n```sh\nadb shell\n```', section: 'Nokia' },
  { url: '/guides/omnisd/', title: 'OmniSD (deprecated)', body: 'OmniSD installs apps. <div>hidden html</div> {.is-info}' },
];
const index = buildSearchIndex(pages);
const titles = (q) => bhSearch(index, q).map((r) => index.d[r.doc][1]);

test('tokenizer: lowercase, accents stripped, digits kept, 1-letter words dropped', () => {
  assert.deepEqual(bhTokenize('Nokia 8110 4G, Café a b'), ['nokia', '8110', '4g', 'cafe']);
  assert.deepEqual(bhTokenize('adb-shell/su'), ['adb', 'shell', 'su']);
});

test('plain text keeps the text of raw HTML but not tags, scripts or attribute blocks', () => {
  const { text, headings } = plainText(pages[2].body + '\n\n## Usage {#usage}\n\n`adb devices`\n\n<table><tr><td>Error 05</td></tr></table>\n\n<script>var secret = 1;</script>');
  assert.match(text, /hidden html/);
  assert.match(text, /Error 05/);
  assert.doesNotMatch(text, /<|is-info|\{|secret/);
  assert.match(text, /adb devices/);
  assert.deepEqual(headings, ['Usage']);
});

test('exact, prefix and one-typo matches', () => {
  assert.deepEqual(titles('wallace'), ['Root']);
  assert.deepEqual(titles('jailb'), ['Nokia 8110 4G']); // prefix
  assert.deepEqual(titles('omnsd'), ['OmniSD (deprecated)', 'Nokia 8110 4G']); // typo, title first
  assert.deepEqual(titles('adb'), ['Nokia 8110 4G']); // code blocks are searchable
  assert.deepEqual(titles('jailbraek'), ['Nokia 8110 4G']); // swapped letters count as one typo
  assert.deepEqual(titles('wallcae'), ['Root']);
  assert.deepEqual(titles('walxyce'), []); // two typos: no match
});

test('all words must match; title hits rank first', () => {
  assert.deepEqual(titles('omnisd jailbreak'), ['Nokia 8110 4G']);
  assert.deepEqual(titles('omnisd'), ['OmniSD (deprecated)', 'Nokia 8110 4G']);
  assert.deepEqual(titles('zzzz'), []);
  assert.deepEqual(titles('   '), []);
});

test('documents carry url, title, snippet and section', () => {
  assert.deepEqual(index.d[0], ['/root/', 'Root', 'Get root privileges', '']);
  assert.equal(index.d[1][3], 'Nokia');
  assert.match(index.d[1][2], /^The bananaphone/);
});

test('the browser files are plain ASCII ES5, served as one closure', () => {
  const core = readFileSync(new URL('search-core.mjs', import.meta.url), 'utf8');
  const ui = readFileSync(new URL('search-ui.js', import.meta.url), 'utf8');
  for (const [name, code] of [['search-core.mjs', core], ['search-ui.js', ui]]) {
    assert.doesNotMatch(code, /[^\x00-\x7f]/, `${name}: non-ASCII character (use \\uXXXX)`);
  }
  // same assembly as src/pages/search.js.ts
  const served = `(function () {\n${core.replace(/^export\s+/gm, '')}\n;\n${ui}\n})();\n`;
  assert.doesNotThrow(() => parse(served, { ecmaVersion: 5, sourceType: 'script' }));
});

test('words of neighbouring blocks are not glued together', () => {
  const { text } = plainText('> Warning\n\nNext paragraph\n\n- one\n- two\n\n| a | b |\n|---|---|\n| c | d |');
  assert.match(text, /Warning Next paragraph one two a b c d/);
});

test('no page has all words: pages with the most matching words, flagged', () => {
  const r = bhSearch(index, 'wie kann ich wallace rooten');
  assert.equal(index.d[r[0].doc][1], 'Root');
  assert.equal(r[0].all, false);
  assert.equal(bhSearch(index, 'wallace')[0].all, true);
});

test('words with digits never match fuzzily (6310 is not a 6300)', () => {
  const idx = buildSearchIndex([{ url: '/a/', title: 'Nokia 6300 4G', body: '' }]);
  assert.equal(bhSearch(idx, '6310').length, 0);
  assert.equal(bhSearch(idx, '630').length, 1); // prefix still works
});

test('a REDIRECT description is not used as snippet', () => {
  const idx = buildSearchIndex([{ url: '/d/', title: 'Devices', description: 'REDIRECT: https://example.org/', body: 'A list of phones.' }]);
  assert.equal(idx.d[0][2], 'A list of phones.');
});

test('matched terms are reported and highlighted in displayed text', () => {
  const r = bhSearch(index, 'jailb omnsd');
  assert.equal(r.terms.jailbreak, 0); // matched by query word 0
  assert.equal(r.terms.omnisd, 1);
  assert.deepEqual(bhHighlightParts('Jailbreak it with OmniSD.', r.terms), [
    ['Jailbreak', true], [' it with ', false], ['OmniSD', true], ['.', false],
  ]);
  assert.deepEqual(bhHighlightParts('Café', { cafe: true }), [['Café', true]]);
  assert.deepEqual(bhHighlightParts('no match here', r.terms), [['no match here', false]]);
});

test('sections carry the rendered heading ids as anchors', () => {
  const md = 'Intro text\n\n## Specs\nSpec text\n\n> ## Note\n> inside\n\n## Jailbreak\nUse W2D.';
  const { sections } = plainText(md, ['specs', 'note', 'jailbreak', 'footnote-label']);
  assert.deepEqual(sections, [
    ['', '', 'Intro text'],
    ['specs', 'Specs', 'Spec text Note inside'],
    ['jailbreak', 'Jailbreak', 'Use W2D.'],
  ]);
  // heading count mismatch: no anchors rather than wrong ones
  assert.equal(plainText(md, ['specs']).sections[1][0], '');
});

test('excerpts are cut around the first match at word boundaries', () => {
  const text = 'Lorem ipsum dolor sit amet consectetur adipiscing elit. To jailbreak the phone open W2D in the browser and press the button. More text follows here.';
  const ex = bhExcerpt(text, { jailbreak: true }, 60);
  assert.match(ex, /^….*jailbreak.*…$/);
  assert.ok(ex.length <= 62);
  assert.ok(!/^…\S*[a-z]\S* \S/.test(ex) || /^…[A-Za-z]/.test(ex)); // starts at a word
  assert.equal(bhExcerpt('short jailbreak', { jailbreak: true }, 60), 'short jailbreak');
  assert.equal(bhExcerpt('nothing here', { jailbreak: true }, 60), null);
  assert.match(bhExcerpt('x'.repeat(200) + ' jailbreak', { jailbreak: true }, 60), /jailbreak/); // no space before match
});

test('inherited object properties are never treated as matched terms', () => {
  assert.deepEqual(bhHighlightParts('constructor toString watch', {}), [['constructor toString watch', false]]);
  assert.equal(bhExcerpt('the constructor', {}, 60), null);
  assert.equal(bhCountWords('constructor watch', {}), 0);
});

test('sections are ranked by distinct query words, not distinct matched terms', () => {
  const terms = { install: 0, app: 1, apps: 1, application: 1, apply: 1 };
  assert.equal(bhCountWords('apps application apply', terms), 1);
  assert.equal(bhCountWords('install the app', terms), 2);
});

test('an excerpt that already starts at a word keeps that word', () => {
  const text = 'aaaa bbbb cccc dddd jailbreak eeee';
  assert.match(bhExcerpt(text, { jailbreak: 0 }, 24), /jailbreak/);
  assert.doesNotMatch(bhExcerpt(text, { jailbreak: 0 }, 24), /^\u2026 /);
});

test('filler words are dropped, short words match exactly, typos need 5 letters', () => {
  const idx = buildSearchIndex([
    { url: '/a/', title: 'Nokia 800 Tough', body: 'today toggle' },
    { url: '/b/', title: 'Install WhatsApp', body: 'how to install' },
    { url: '/c/', title: 'Button combo', body: '' },
  ]);
  const t = (q) => bhSearch(idx, q).map((r) => idx.d[r.doc][1]);
  assert.deepEqual(t('how to install whatsapp'), ['Install WhatsApp']);
  assert.deepEqual(t('to'), ['Install WhatsApp']); // only filler words: still searched, exact only
  assert.deepEqual(t('come'), []); // 4 letters: no typo match to "combo"
  assert.deepEqual(t('combi'), ['Button combo']); // 5 letters: typo match
});
