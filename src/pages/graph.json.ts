// /graph.json: the published pages in the tree and the links between them, for the pictures that
// src/scripts/wide.mjs draws (format: graphData in src/lib/graph.mjs).
import { graphData } from '../lib/graph.mjs';
import { site } from '../lib/site';

export async function GET() {
  const { graph, href, names } = await site();
  return new Response(JSON.stringify(graphData(graph, { href, names })), { headers: { 'Content-Type': 'application/json' } });
}
