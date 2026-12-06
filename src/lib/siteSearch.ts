import { getCollection } from 'astro:content';
import { sitePages, type SitePage } from '@/config/site';

export interface SiteSearchItem {
  title: string;
  description: string;
  href: string;
  category: string;
  searchText: string;
}

const searchableText = (value: string): string =>
  value
    .replace(/\[(.*?)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`~>|{}[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const pageSearchItem = (page: SitePage): SiteSearchItem => ({
  title: page.label,
  description: page.description,
  href: page.href,
  category: page.searchCategory,
  searchText: searchableText(
    [page.label, page.title, page.description, page.searchCategory].join(' '),
  ).toLocaleLowerCase(),
});

export async function getSiteSearchItems(): Promise<SiteSearchItem[]> {
  const [posts, projects, presentations] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects', ({ data }) => !data.draft),
    getCollection('presentations', ({ data }) => !data.draft),
  ]);

  const authoredItems = [
    ...posts.map(({ id, data, body }) => ({
      title: data.title,
      description: data.description,
      href: `/blog/${id}`,
      category: 'Writing',
      detailText: [data.role, data.org, ...data.tags, body ?? ''].join(' '),
    })),
    ...projects.map(({ id, data, body }) => ({
      title: data.title,
      description: data.description,
      href: `/projects/${id}`,
      category: 'Project',
      detailText: [data.role, data.org, ...data.tags, body ?? ''].join(' '),
    })),
    ...presentations.map(({ id, data, body }) => ({
      title: data.title,
      description: data.description,
      href: `/presentations/${id}`,
      category: 'Presentation',
      detailText: [
        data.role,
        data.org,
        data.event,
        data.location,
        ...data.tags,
        body ?? '',
      ].join(' '),
    })),
  ].sort((a, b) => a.title.localeCompare(b.title));

  return [
    ...Object.values(sitePages).map(pageSearchItem),
    ...authoredItems.map(({ detailText, ...item }) => ({
      ...item,
      searchText: searchableText(
        [item.title, item.description, item.category, detailText].join(' '),
      ).toLocaleLowerCase(),
    })),
  ];
}
