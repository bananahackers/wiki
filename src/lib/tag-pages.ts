// Published pages per tag, for /tags/ and /tags/<tag>/.
import { getCollection } from 'astro:content';
import { tags } from '../data/tags.mjs';
import { sectionOf } from './search-pages';
import { withBase } from './url.mjs';

export interface TaggedPage {
  url: string;
  title: string;
  description?: string;
  section: string;
}

/** tag -> its pages sorted by title; every tag of src/data/tags.mjs is present (maybe empty). */
export async function pagesByTag() {
  const base = import.meta.env.BASE_URL;
  const pages = await getCollection('wiki', ({ data }) => data.published);
  const titles = new Map(pages.map((p) => [p.id, p.data.title]));
  const byTag = new Map<string, TaggedPage[]>(tags.map((t) => [t.tag, []]));
  for (const p of pages) {
    for (const tag of p.data.tags) {
      byTag.get(tag)!.push({
        url: withBase(base, p.id === 'home' ? '/' : `/${p.id}/`),
        title: p.data.title,
        description: p.data.description,
        section: sectionOf(p.id, titles),
      });
    }
  }
  for (const list of byTag.values()) list.sort((a, b) => a.title.localeCompare(b.title));
  return byTag;
}
