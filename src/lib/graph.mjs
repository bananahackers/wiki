// Link graph of the published pages: which page links to which. Used at build time for
// "Pages that link here", the home page's section list and the map page's list of unlinked
// pages, and written to /graph.json for the pictures, which src/lib/graph-draw.mjs draws in the
// browser.

/**
 * @param {{ id: string, title: string, label?: string, section?: string, out: string[] }[]} pages
 * @returns {Map<string, { id, title, label, section, out: Set<string>, in: Set<string> }>}
 *   links to pages outside `pages` and to the page itself are dropped
 */
export function linkGraph(pages) {
  const byId = new Map(pages.map((p) => [p.id, { ...p, out: new Set(), in: new Set() }]));
  for (const p of pages) {
    for (const to of p.out) {
      if (to === p.id || !byId.has(to)) continue;
      byId.get(p.id).out.add(to);
      byId.get(to).in.add(p.id);
    }
  }
  return byId;
}

/**
 * Data for /graph.json: { v: 1, s: { section: name }, p: [[url, label, section], ...],
 * e: [[from, to], ...] }, pages in id order (a page's number is its position), `e` the directed
 * links by page number. src/pages/graph.json.ts adds `xy`, the map positions.
 */
export function graphData(graph, { href, names }) {
  const ids = [...graph.keys()].sort();
  const at = new Map(ids.map((id, i) => [id, i]));
  const e = [];
  for (const id of ids) for (const to of [...graph.get(id).out].sort()) e.push([at.get(id), at.get(to)]);
  return { v: 1, s: names, p: ids.map((id) => { const p = graph.get(id); return [href(id), p.label ?? p.title, p.section]; }), e };
}
