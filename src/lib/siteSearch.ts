import { getCollection } from 'astro:content';

export interface SiteSearchItem {
  title: string;
  description: string;
  href: string;
  category: string;
  searchText: string;
}

const staticPages: Omit<SiteSearchItem, 'searchText'>[] = [
  {
    title: 'Home',
    description: 'Data engineering, spatial analytics, and community work.',
    href: '/',
    category: 'Page',
  },
  {
    title: 'Writing',
    description: 'Technical notes and case studies in civic tech, data engineering, and spatial analytics.',
    href: '/blog',
    category: 'Page',
  },
  {
    title: 'Projects',
    description: 'Project work in civic tech, data engineering, and spatial analytics.',
    href: '/projects',
    category: 'Page',
  },
  {
    title: 'Presentations',
    description: 'Conference talks and workshops on civic tech, data engineering, and spatial analytics.',
    href: '/presentations',
    category: 'Page',
  },
  {
    title: 'Resume',
    description: 'Professional experience, education, and community involvement.',
    href: '/resume',
    category: 'Page',
  },
  {
    title: 'Connect',
    description: 'Contact details and social links for Carter Hughes.',
    href: '/connect',
    category: 'Page',
  },
  {
    title: 'Listens',
    description: 'Recently played podcasts and saved shows.',
    href: '/listens',
    category: 'Personal',
  },
  {
    title: 'Reads',
    description: 'Reading activity and recently finished books.',
    href: '/reads',
    category: 'Personal',
  },
  {
    title: 'Pets',
    description: "Atlas and Esri, Carter's black-and-white dogs.",
    href: '/pets',
    category: 'Personal',
  },
];

const searchableText = (value: string): string =>
  value
    .replace(/\[(.*?)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`~>|{}[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const withSearchText = (
  item: Omit<SiteSearchItem, 'searchText'>,
): SiteSearchItem => ({
  ...item,
  searchText: searchableText(
    [item.title, item.description, item.category].join(' '),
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
    ...staticPages.map(withSearchText),
    ...authoredItems.map(({ detailText, ...item }) => ({
      ...item,
      searchText: searchableText(
        [item.title, item.description, item.category, detailText].join(' '),
      ).toLocaleLowerCase(),
    })),
  ];
}
