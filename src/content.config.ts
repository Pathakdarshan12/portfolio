import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      author: z.string().optional(),
      category: z.string(),
      tags: z.array(z.string()),
      draft: z.boolean().default(false),
      // Path relative to the post file, e.g. "../../assets/images/cover.png"
      image: image().optional(),
    }),
});

export const collections = { blog };
