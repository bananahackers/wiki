// Author names as they appear in page frontmatter (`authors:`), and how they are shown.
// Wiki.js recorded whatever account name was used, so one person can appear under several names.

// Other name -> the name shown (and used for /authors/<slug>/).
export const ALIASES = {
  cyan2048: 'Cyan',
};

// Not people: left out of the author line and the author pages.
export const HIDDEN = new Set([
  'Administrator', // the Wiki.js admin account
]);

/** URL slug of a name: "Bùi Minh Đức" -> "bui-minh-duc". Throws if nothing is left (e.g. a name
 *  in a non-Latin script): such a name needs an alias with Latin letters. */
export function authorSlug(name) {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (!slug) throw new Error(`[authors] "${name}" has no letters or digits for its URL; add an alias in src/data/authors.mjs`);
  return slug;
}

/** A page's authors as shown: aliases resolved, hidden names dropped, no duplicates. */
export function pageAuthors(names) {
  const out = [];
  for (const raw of names) {
    const name = Object.hasOwn(ALIASES, raw) ? ALIASES[raw] : raw; // not inherited keys ("constructor")
    if (!HIDDEN.has(name) && !out.includes(name)) out.push(name);
  }
  return out;
}
