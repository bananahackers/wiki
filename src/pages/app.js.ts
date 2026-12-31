// /app.js: KaiOS app mode, search-core.mjs and graph-draw.mjs (minus their `export` keywords, for
// the search panel and the graphs) followed by app-ui.js. Hand-written ES5, checked by
// `pnpm check:compat`.
import core from '../lib/search-core.mjs?raw';
import draw from '../lib/graph-draw.mjs?raw';
import ui from '../lib/app-ui.js?raw';

export function GET() {
  const base = JSON.stringify(import.meta.env.BASE_URL);
  const script = `(function () {\nvar BH_BASE = ${base};\n${core.replace(/^export\s+/gm, '')}\n;\n${draw.replace(/^export\s+/gm, '')}\n;\n${ui}\n})();\n`;
  return new Response(script, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}
