// Writes src/styles/code-colors.css (the classes of src/lib/code-highlight.mjs). Run after changing
// the Shiki themes or updating Shiki: node scripts/code-css.mjs
import { writeFileSync } from 'node:fs';
import { codeCss } from '../src/lib/code-highlight.mjs';

writeFileSync(new URL('../src/styles/code-colors.css', import.meta.url), await codeCss());
console.log('Wrote src/styles/code-colors.css');
