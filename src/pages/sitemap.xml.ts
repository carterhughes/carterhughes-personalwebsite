import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '@/config/site';

export const prerender = true;

const staticPaths = [
  '/',
  '/analytics/',
  '/blog/',
  '/connect/',
  '/listens/',
  '/pets/',
  '/presentations/',
  '/privacy/',
  '/terms/',
  '/accessibility/',
  '/licenses/',
  '/projects/',
  '/reads/',
  '/resume/',
];

function absoluteUrl(path: string): string {
  return new URL(path, `${site.url}/`).href;
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export const GET: APIRoute = async () => {
  const [posts, projects, presentations] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects', ({ data }) => !data.draft),
    getCollection('presentations', ({ data }) => !data.draft),
  ]);

  const entries = [
    ...staticPaths.map((path) => ({ path, lastmod: undefined })),
    ...posts.map((entry) => ({
      path: `/blog/${entry.id}/`,
      lastmod: entry.data.updatedDate ?? entry.data.date,
    })),
    ...projects.map((entry) => ({
      path: `/projects/${entry.id}/`,
      lastmod: entry.data.date,
    })),
    ...presentations.map((entry) => ({
      path: `/presentations/${entry.id}/`,
      lastmod: entry.data.date,
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    ({ path, lastmod }) => `  <url>
    <loc>${escapeXml(absoluteUrl(path))}</loc>${lastmod ? `\n    <lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ''}
  </url>`,
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
