// /search.js: search-core.mjs (minus its `export` keywords) followed by search-ui.js.
// Both are hand-written ES5 so KaiOS 2.5 can run them without a bundler or transpiler;
// `pnpm check:compat` checks the result.
import core from '../lib/search-core.mjs?raw';
import ui from '../lib/search-ui.js?raw';

export function GET() {
  const script = `(function () {\n${core.replace(/^export\s+/gm, '')}\n;\n${ui}\n})();\n`;
  return new Response(script, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}
