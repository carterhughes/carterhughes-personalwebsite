import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '@/config/site';

export const prerender = true;

export async function GET(context: APIContext) {
  const [posts, projects, presentations] = await Promise.all([
    getCollection('blog'),
    getCollection('projects'),
    getCollection('presentations'),
  ]);

  const items = [
    ...posts.map((entry) => ({ entry, path: `/blog/${entry.id}` })),
    ...projects.map((entry) => ({ entry, path: `/projects/${entry.id}` })),
    ...presentations.map((entry) => ({ entry, path: `/presentations/${entry.id}` })),
  ]
    .filter(
      ({ entry }) =>
        entry.data.notify === true && entry.data.draft !== true,
    )
    .sort((a, b) => b.entry.data.date.valueOf() - a.entry.data.date.valueOf());

  return rss({
    title: `${site.name} Newsletter`,
    description: `Curated updates from ${site.name}.`,
    site: context.site ?? site.url,
    items: items.map(({ entry, path }) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.date,
      link: new URL(path, site.url).href,
    })),
  });
}
