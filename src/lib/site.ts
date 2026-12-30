// The published pages, their tree and their links, loaded once per build and shared by every page,
// the search index, the author pages, /map/ and /graph.json.
import { getCollection } from 'astro:content';
import { resolve } from 'node:path';
import { buildTree, sectionOf, sections } from './tree.mjs';
import { pageLinks, isEmpty } from './page-links.mjs';
import { linkGraph } from './graph.mjs';
import { withBase } from './url.mjs';

/** Old label for pages outside the tree: the nearest ancestor page's title, else the folder name. */
function urlSection(id: string, titles: Map<string, string>) {
  const parts = id.split('/');
  for (let n = parts.length - 1; n > 0; n--) {
    const title = titles.get(parts.slice(0, n).join('/'));
    if (title) return title;
  }
  if (parts.length < 2) return '';
  const name = parts[parts.length - 2].replace(/-/g, ' ');
  return name.charAt(0).toUpperCase() + name.slice(1);
}

type Entries = Awaited<ReturnType<typeof published>>;
async function published() {
  const entries = await getCollection('wiki', ({ data }) => data.published);
  return entries.sort((a, b) => (a.id < b.id ? -1 : 1));
}

function load(entries: Entries) {
  const base = import.meta.env.BASE_URL;
  const titles = new Map(entries.map((p) => [p.id, p.data.title]));
  const pages = new Map(entries.map((p) => [p.id, { title: p.data.title, empty: isEmpty(p.body) }]));
  const tree = buildTree(pages);
  // Pages are bundled before rendering, so resolve from the project root (astro runs there).
  const links = pageLinks(entries.map((p) => ({ id: p.id, body: p.body ?? '' })), { contentDir: resolve('src/content/wiki'), publicDir: resolve('public') });
  const inGraph = (id: string) => id === 'home' || tree.has(id);
  const graph = linkGraph(
    entries.filter((p) => inGraph(p.id)).map((p) => ({
      id: p.id,
      title: p.data.title,
      label: p.id === 'home' ? 'Home' : tree.label(p.id),
      section: p.id === 'home' ? 'home' : sectionOf(p.id).id,
      out: links.get(p.id) ?? [],
    })),
  );
  const order = [...graph.keys()].sort();
  const number = new Map(order.map((id, i) => [id, i]));
  const href = (id: string) => withBase(base, id === 'home' ? '/' : `/${id}/`);
  /** Where a page sits: "Special boot modes / Recovery mode" style, from the tree. */
  const path = (id: string) => {
    if (tree.sectionPage.has(id)) return 'Section overview';
    if (tree.has(id)) return tree.trail(id).map(tree.label).join(' / ');
    return urlSection(id, titles);
  };
  /** Pages linking to `id` (in the tree or home), sorted by title. */
  const backlinks = (id: string) =>
    [...(graph.get(id)?.in ?? [])]
      .map((from) => ({ id: from, url: href(from), title: titles.get(from)!, path: path(from) }))
      .sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }));
  const names = Object.fromEntries([['home', 'Home'], ...sections.map((s) => [s.id, s.label])]);
  return { entries, titles, pages, tree, graph, number, href, path, backlinks, names };
}

let cached: Promise<ReturnType<typeof load>> | undefined;
let cachedKey = '';
/** Loaded once per build. In `astro dev`, where content can change, it is loaded again when a
 *  published page changes (reading the links of every page takes about half a second). */
export function site() {
  if (!import.meta.env.DEV) return (cached ??= published().then(load));
  return published().then((entries) => {
    const key = entries.map((e) => `${e.id}:${e.digest}`).join('\n');
    if (!cached || key !== cachedKey) {
      cachedKey = key;
      cached = Promise.resolve(load(entries));
    }
    return cached;
  });
}
