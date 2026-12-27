// Run with: pnpm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { codeToHtml } from 'shiki';
import { THEMES, codeClasses, codeCss } from './code-highlight.mjs';

const css = readFileSync(new URL('../styles/code-colors.css', import.meta.url), 'utf8');

test('code-colors.css is up to date (else run: node scripts/code-css.mjs)', async () => {
  assert.equal(css, await codeCss());
});

test('highlighted code has classes with CSS rules and no inline styles', async () => {
  const samples = {
    js: '// comment\nconst a = navigator.mozApps.getSelf(); /x+/g; `t${a}`',
    json: '{ "basePath": "/data/local/webapps", "n": 1, "b": true }',
    shell: 'adb shell "echo $HOME" # comment\nsudo -H pip3 install pyusb',
    md: '## Title\n*a* **b** [c](d)',
    html: '<meta name="theme-color" content="rgb(255, 255, 255)"><!-- c -->',
    css: '.a { color: #fff; font-size: 10px; }',
    ts: 'interface A { b?: string } // c',
  };
  for (const [lang, code] of Object.entries(samples)) {
    const html = await codeToHtml(code, { lang, themes: THEMES, transformers: [codeClasses] });
    assert.doesNotMatch(html, /style=/, lang);
    for (const [, list] of html.matchAll(/<span class="([^"]+)"/g))
      for (const c of list.split(' ')) if (c !== 'line') assert.ok(css.includes(`.${c} {`), `${lang}: no rule for .${c}`);
  }
});
