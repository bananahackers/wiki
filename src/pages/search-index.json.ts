// /search-index.json: the full-text search index, built from all published pages.
import { buildSearchIndex } from '../lib/search-index.mjs';
import { searchPages } from '../lib/search-pages';

export async function GET() {
  const index = buildSearchIndex(await searchPages());
  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json' } });
}
