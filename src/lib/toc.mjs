// Table-of-contents entries: the two highest heading levels below h1 (h2/h3 on most pages; h3/h4
// on a page whose sections start at h3), without remark-gfm's footnotes heading; shown from 3
// entries. `level` is 2 for the higher one, 3 for the lower one.
export function tocItems(headings) {
  const all = headings.filter((h) => h.depth >= 2 && h.slug !== 'footnote-label');
  if (!all.length) return [];
  const top = Math.min(...all.map((h) => h.depth));
  const items = all.filter((h) => h.depth <= top + 1).map((h) => ({ ...h, level: h.depth - top + 2 }));
  return items.length >= 3 ? items : [];
}
