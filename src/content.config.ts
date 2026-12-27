import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { tagNames } from './data/tags.mjs';

const wiki = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/wiki',
    // The file path is the URL; keep it verbatim instead of re-slugifying it.
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    published: z.boolean().default(true),
    // Optional so pages created via GitHub need no Wiki.js metadata; may later fall back to git dates.
    date: z.coerce.date().optional(),
    dateCreated: z.coerce.date().optional(),
    authors: z.array(z.coerce.string()).default([]),
    // Only the tags listed in src/data/tags.mjs.
    tags: z
      .array(z.enum(tagNames as [string, ...string[]], { message: 'unknown tag: use one from src/data/tags.mjs (or add it there)' }))
      .default([]),
    locale: z.string().default('en'),
    // Original Wiki.js path (mixed case) and id, kept for redirects. Absent on new pages.
    wikijs: z.object({ id: z.number(), path: z.string() }).optional(),
    extra: z.unknown().optional(),
  }),
});

export const collections = { wiki };
