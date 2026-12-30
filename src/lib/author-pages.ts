// Published pages per author, for /authors/ and /authors/<slug>/.
import { authorSlug, pageAuthors } from '../data/authors.mjs';
import { site } from './site';

export interface AuthorPage {
  url: string;
  title: string;
  section: string;
}

/** slug -> { name, pages sorted by title }, authors sorted by name. */
export async function pagesByAuthor() {
  const { entries, href, path } = await site();
  const byAuthor = new Map<string, { name: string; pages: AuthorPage[] }>();
  for (const p of entries) {
    for (const name of pageAuthors(p.data.authors)) {
      const slug = authorSlug(name);
      const entry = byAuthor.get(slug) ?? { name, pages: [] };
      if (entry.name !== name) throw new Error(`[authors] "${entry.name}" and "${name}" have the same URL /authors/${slug}/; add an alias in src/data/authors.mjs`);
      entry.pages.push({ url: href(p.id), title: p.data.title, section: path(p.id) });
      byAuthor.set(slug, entry);
    }
  }
  for (const a of byAuthor.values()) a.pages.sort((x, y) => x.title.localeCompare(y.title));
  return new Map([...byAuthor].sort((x, y) => x[1].name.localeCompare(y[1].name, 'en', { sensitivity: 'base' })));
}
