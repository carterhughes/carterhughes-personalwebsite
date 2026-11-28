import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const portfolio = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/portfolio' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      role: z.string(),
      featured: z.boolean().default(false),
      tags: z.array(z.string()).default([]),
      liveUrl: z.url().optional(),
      repoUrl: z.url().optional(),
      coverImage: image().optional(),
    }),
});

const presentations = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/presentations' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    event: z.string(),
    date: z.coerce.date(),
    location: z.string(),
    slidesUrl: z.url().optional(),
    videoUrl: z.url().optional(),
    links: z
      .array(
        z.object({
          label: z.string(),
          url: z.url(),
        }),
      )
      .default([]),
    tags: z.array(z.string()).default([]),
  }),
});

const resume = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/resume' }),
  schema: z.object({
    name: z.string(),
    title: z.string(),
    location: z.string(),
    email: z.email(),
    website: z.url(),
    linkedin: z.url(),
    github: z.url(),
  }),
});

export const collections = { blog, portfolio, presentations, resume };
