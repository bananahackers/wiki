// /search-text.json: page text by section, so results can show the part of the page that matched
// and link to its heading. Loaded by the search page after the (smaller) index.
import { buildSearchText } from '../lib/search-index.mjs';
import { searchPages } from '../lib/search-pages';

export async function GET() {
  const text = buildSearchText(await searchPages());
  return new Response(JSON.stringify(text), { headers: { 'Content-Type': 'application/json' } });
}
