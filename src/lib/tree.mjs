// The page tree: which section each page sits in, its short label, and its parent.
// URLs do not change; only the navigation is regrouped.
export const sections = [
  { id: 'devices', label: 'Devices', index: 'devices', match: ['devices'], extra: [{ label: 'Device database', href: 'https://bananahackers.notion.site/devices' }] },
  { id: 'root', label: 'Root', index: 'root', match: ['root', 'w2d'] },
  { id: 'sideloading', label: 'Sideloading and debugging', index: 'sideloading', match: ['sideloading', 'install-omnisd', 'guides/omnisd'] },
  { id: 'boot', label: 'Special boot modes', index: 'guides/boot', match: ['guides/boot'] },
  { id: 'backup', label: 'Backup', index: 'backup', match: ['backup'] },
  { id: 'guides', label: 'Customization', index: 'guides', match: ['guides', 'customizations'] },
  { id: 'development', label: 'Developer resources', index: 'development', match: ['development', 'glossary', 'minifying-files', 'beautify-javascript-files', 'webacitivity-snippets'] },
];
// `extra`: external links shown right below the section in the tree.
// Parent overrides where the URL does not say it.
export const parents = [
  [/^install-omnisd\//, 'guides/omnisd'],
  [/^development\/device-api\/device-storage\/(?!device-storage$)/, 'development/device-api/device-storage/device-storage'],
];
// Published, reachable by URL, search and links, but not in the tree or on the map.
export const hidden = /^(archive|templates)\/|^(wiki-ideas|needed-wiki-js-improvements|our-plan-beyond|matrix|credits)$/;

/** "Nokia 8110 4G (nokia-argon)" -> "Nokia 8110 4G"; other brackets stay. */
export const label = (title) => title.replace(/\s*\((?:alcatel|nokia|orbic)-[a-z0-9-]+\)$/i, '');

const inMatch = (id, m) => id === m || id.startsWith(m + '/');
/** Longest match wins, so guides/boot/* beats guides/*. */
export function sectionOf(id) {
  let best = null, len = -1;
  for (const s of sections) for (const m of s.match) if (inMatch(id, m) && m.length > len) { best = s; len = m.length; }
  return best;
}

/**
 * @param {Map<string,{title:string,empty?:boolean}>} pages published pages
 * kids: parent id -> child ids (sorted by label); parentOf: id -> parent id; trail(id): ancestors
 * from the section page down to the parent; label(id): the name shown in the tree.
 */
export function buildTree(pages) {
  for (const s of sections) if (!pages.has(s.index)) throw new Error(`[tree] section "${s.label}" needs the published page ${s.index}`);
  const kids = new Map(), parentOf = new Map();
  // A parent must be in the tree itself: published, with text, not hidden, in the same section.
  const shown = (id, s) => pages.has(id) && !pages.get(id).empty && !hidden.test(id) && sectionOf(id) === s;
  for (const [id, p] of pages) {
    const s = sectionOf(id);
    if (!s || id === s.index || hidden.test(id) || p.empty) continue;
    let parent = parents.find(([re]) => re.test(id))?.[1];
    if (parent && !shown(parent, s)) parent = undefined;
    for (let up = id; !parent && up.includes('/'); ) {
      up = up.slice(0, up.lastIndexOf('/'));
      if (shown(up, s)) parent = up;
    }
    parent ??= s.index;
    parentOf.set(id, parent);
    if (!kids.has(parent)) kids.set(parent, []);
    kids.get(parent).push(id);
  }
  const sectionPage = new Map(sections.map((s) => [s.index, s]));
  const name = (id) => sectionPage.get(id)?.label ?? label(pages.get(id).title);
  const by = (a, b) => name(a).localeCompare(name(b), 'en', { numeric: true, sensitivity: 'base' });
  for (const list of kids.values()) list.sort(by);
  /** Ancestors from the section down to the parent. */
  const trail = (id) => { const t = []; for (let p = parentOf.get(id); p; p = parentOf.get(p)) t.unshift(p); return t; };
  /** In the tree: a section page or a page with a parent. */
  const has = (id) => sectionPage.has(id) || parentOf.has(id);
  return { kids, parentOf, trail, has, label: name, sectionPage };
}
