import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    pillar: z.enum(['ia', 'ml-coding-fairness', 'storytelling', 'dilema']),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
