// Table-of-contents entries: h2/h3, without remark-gfm's footnotes heading; shown from 3 entries.
export function tocItems(headings) {
  const items = headings.filter((h) => (h.depth === 2 || h.depth === 3) && h.slug !== 'footnote-label');
  return items.length >= 3 ? items : [];
}
