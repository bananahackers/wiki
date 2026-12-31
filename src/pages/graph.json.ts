// /graph.json: the published pages in the tree and the links between them, for the pictures that
// src/lib/graph-draw.mjs draws (format: graphData in src/lib/graph.mjs), plus `xy`, the map
// positions, so browsers don't lay out the whole map themselves.
import { graphData } from '../lib/graph.mjs';
import { readGraph, mapLayout, centres } from '../lib/graph-draw.mjs';
import { site } from '../lib/site';

export async function GET() {
  const { graph, href, names } = await site();
  const data = graphData(graph, { href, names });
  const json = { ...data, xy: mapLayout(readGraph(data), { centres }) };
  return new Response(JSON.stringify(json), { headers: { 'Content-Type': 'application/json' } });
}
