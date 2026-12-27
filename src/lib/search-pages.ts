// Published pages in a fixed order, shared by /search-index.json and /search-text.json so that
// document numbers in both files refer to the same page.
import { getCollection, render } from 'astro:content';
import { withBase } from './url.mjs';

// Label for a result: the title of the nearest ancestor page, else the parent folder's name
// ("install-omnisd" -> "Install omnisd"). Top-level pages get none.
export function sectionOf(id: string, titles: Map<string, string>) {
  const parts = id.split('/');
  for (let n = parts.length - 1; n > 0; n--) {
    const title = titles.get(parts.slice(0, n).join('/'));
    if (title) return title;
  }
  if (parts.length < 2) return '';
  const name = parts[parts.length - 2].replace(/-/g, ' ');
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export async function searchPages() {
  const base = import.meta.env.BASE_URL;
  // Empty pages (a body of only whitespace or `---`) would show up without any text.
  const pages = await getCollection('wiki', ({ data, body }) => data.published && /[^\s-]/.test(body ?? ''));
  const titles = new Map(pages.map((p) => [p.id, p.data.title]));
  pages.sort((a, b) => a.id.localeCompare(b.id));
  return Promise.all(
    pages.map(async (p) => ({
      url: withBase(base, p.id === 'home' ? '/' : `/${p.id}/`),
      title: p.data.title,
      description: p.data.description,
      tags: p.data.tags,
      section: sectionOf(p.id, titles),
      body: p.body ?? '',
      // rendered heading ids (Wiki.js-compatible, from remark-wikijs), for section anchors
      slugs: (await render(p)).headings.map((h) => h.slug),
    })),
  );
}
