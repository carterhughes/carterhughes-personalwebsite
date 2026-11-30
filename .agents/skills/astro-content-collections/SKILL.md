---
name: astro-content-collections
description: Add or modify authored content and Astro Content Layer collections for this site. Load when editing src/content, collection schemas, content indexes, detail routes, RSS output, or resume content.
---

## Workflow

1. Read `src/content.config.ts` before changing content frontmatter or collection queries.
2. Store authored blog, portfolio, presentation, and resume material under `src/content/`.
3. Use the shared blog/portfolio/presentation fields exactly as declared by the repository schema.
   External actions use the `links: [{ label, url }]` array.
4. Keep collection-specific fields aligned with the schema: blog `updatedDate`, portfolio
   `coverImage`, presentation `event` and `location`, and resume contact metadata.
5. Exclude draft entries consistently and keep entry filenames stable because they are route IDs.
6. Preserve static prerendering and established shared components/helpers for collection indexes,
   filters, cards, and detail-page rendering.
7. When changing schemas or content, run `npm run build` so `astro check` validates TypeScript and
   collection frontmatter before the production build.
8. Do not invent a CMS, database, or Supabase dependency for authored content unless the user
   explicitly requests a stateful feature.

