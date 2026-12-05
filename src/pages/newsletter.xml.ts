import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '@/config/site';

export const prerender = true;

export async function GET(context: APIContext) {
  const [posts, projects, presentations] = await Promise.all([
    getCollection('blog', ({ data }) => data.notify && !data.draft),
    getCollection('projects', ({ data }) => data.notify && !data.draft),
    getCollection(
      'presentations',
      ({ data }) => data.notify && !data.draft,
    ),
  ]);

  const items = [
    ...posts.map((entry) => ({ entry, path: `/blog/${entry.id}` })),
    ...projects.map((entry) => ({ entry, path: `/projects/${entry.id}` })),
    ...presentations.map((entry) => ({ entry, path: `/presentations/${entry.id}` })),
  ]
    .sort((a, b) => b.entry.data.date.valueOf() - a.entry.data.date.valueOf())
    .slice(0, 10);

  return rss({
    title: `${site.name} Newsletter`,
    description: `Curated updates from ${site.name}.`,
    site: context.site ?? site.url,
    customData: '<language>en-us</language>',
    trailingSlash: false,
    items: items.map(({ entry, path }) => {
      const link = new URL(path, site.url).href;

      return {
        title: entry.data.title,
        description: entry.data.description,
        pubDate: entry.data.date,
        link,
        categories: entry.data.tags,
        customData: `<guid isPermaLink="true">${link}</guid>`,
      };
    }),
  });
}
