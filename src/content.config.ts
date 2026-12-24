import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string().optional(),
      publishedOn: z.coerce.date().optional(),
      updatedOn: z.coerce.date().optional(),
      approved: z.boolean().default(false),
    })
    .refine((p) => !p.approved || (p.description && p.publishedOn), {
      message: 'An approved post needs a description and a publishedOn date.',
    }),
});

const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: z
    .object({
      title: z.string(),
      effectiveFrom: z.coerce.date().optional(),
      approved: z.boolean().default(false),
    })
    .refine((p) => !p.approved || p.effectiveFrom, {
      message: 'An approved legal page needs an effectiveFrom date.',
    }),
});

export const collections = { blog, legal };
