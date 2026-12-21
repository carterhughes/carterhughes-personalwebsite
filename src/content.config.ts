import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const sharedContentSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  role: z.string(),
  org: z.string(),
  links: z
    .array(
      z.object({
        label: z.string(),
        url: z.union([
          z.url(),
          z
            .string()
            .regex(
              /^(?:\/(?!\/)|\.{1,2}\/|#)[^\s]*$/,
              'Use an absolute URL or a root-relative, relative-path, or fragment link.',
            ),
        ]),
      }),
    )
    .default([]),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  featured: z.boolean().default(false),
  notify: z.boolean().default(false),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: sharedContentSchema.extend({
    updatedDate: z.coerce.date().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    sharedContentSchema.extend({
      coverImage: image().optional(),
    }),
});

const presentations = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/presentations' }),
  schema: sharedContentSchema.extend({
    event: z.string(),
    location: z.string(),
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

export const collections = { blog, projects, presentations, resume };
