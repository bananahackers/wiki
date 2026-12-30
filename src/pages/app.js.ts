// /app.js: KaiOS app mode, search-core.mjs (minus its `export` keywords, for the search panel)
// followed by app-ui.js. Hand-written ES5, checked by `pnpm check:compat`.
import core from '../lib/search-core.mjs?raw';
import ui from '../lib/app-ui.js?raw';

export function GET() {
  const base = JSON.stringify(import.meta.env.BASE_URL);
  const script = `(function () {\nvar BH_BASE = ${base};\n${core.replace(/^export\s+/gm, '')}\n;\n${ui}\n})();\n`;
  return new Response(script, { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
}
