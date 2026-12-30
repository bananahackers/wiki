// Published pages in a fixed order, shared by /search-index.json and /search-text.json so that
// document numbers in both files refer to the same page.
import { render } from 'astro:content';
import { site } from './site';

export async function searchPages() {
  const { entries, pages, href, path } = await site();
  // Empty pages would show up without any text.
  const shown = entries.filter((p) => !pages.get(p.id)!.empty);
  return Promise.all(
    shown.map(async (p) => ({
      url: href(p.id),
      title: p.data.title,
      description: p.data.description,
      tags: p.data.tags,
      // where the page sits in the page tree, e.g. "Special boot modes"
      section: path(p.id),
      body: p.body ?? '',
      // rendered heading ids (Wiki.js-compatible, from remark-wikijs), for section anchors
      slugs: (await render(p)).headings.map((h) => h.slug),
    })),
  );
}
