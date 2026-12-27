import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** One folder per devlog. Only its index.mdx is an entry; the rest are local assets. */
const devlogs = defineCollection({
  loader: glob({
    base: './src/content/devlogs',
    pattern: '*/index.mdx',
    generateId: ({ entry }) => entry.replace(/\/index\.mdx$/, ''),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1).max(140),
      /** Marks the title as a working title (shown with a small badge). */
      workingTitle: z.boolean().default(false),
      /** One line under the title. */
      subtitle: z.string().max(200).optional(),
      /** Opening line, shown larger than body text under the title and subtitle. */
      hook: z.string().max(400).optional(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      summary: z.string().min(1).max(320),
      /** Project slug, matching a key in src/data/projects.ts */
      project: z.string(),
      repo: z.url().optional(),
      /** owner/name whose Discussions host this post's comments (see FEEDBACK.discuss in site.config.mjs) */
      discuss: z.string().regex(/^[\w.-]+\/[\w.-]+$/).optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      cover: image().optional(),
    }),
});

export const collections = { devlogs };
