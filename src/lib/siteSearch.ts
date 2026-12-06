import { getCollection } from 'astro:content';
import { connectProfiles, connectReasons, sitePages, type SitePage } from '@/config/site';
import { PET_PROFILES } from '@/data/pets';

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

const pageSearchItem = (page: SitePage, detailText = ''): SiteSearchItem => ({
  title: page.label,
  description: page.description,
  href: page.href,
  category: page.searchCategory,
  searchText: searchableText(
    [page.label, page.title, page.description, page.searchCategory, detailText].join(' '),
  ).toLocaleLowerCase(),
});

export async function getSiteSearchItems(): Promise<SiteSearchItem[]> {
  const [posts, projects, presentations, resume] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects', ({ data }) => !data.draft),
    getCollection('presentations', ({ data }) => !data.draft),
    getCollection('resume'),
  ]);

  const staticPageDetails = {
    connect: [
      ...connectReasons.flatMap((reason) => [reason.title, reason.description]),
      ...connectProfiles.flatMap((profile) => [
        profile.name,
        'handle' in profile ? profile.handle : '',
        profile.description,
      ]),
    ].join(' '),
    resume: resume.map(({ data, body }) =>
      [data.name, data.title, data.location, body ?? ''].join(' '),
    ).join(' '),
    pets: PET_PROFILES.flatMap((pet) => [
      pet.name,
      pet.species,
      pet.breed,
      pet.bio,
      pet.inMemoriam ? 'in memoriam' : '',
    ]).join(' '),
  } as const;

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
    ...Object.entries(sitePages).map(([key, page]) =>
      pageSearchItem(
        page,
        key in staticPageDetails
          ? staticPageDetails[key as keyof typeof staticPageDetails]
          : '',
      ),
    ),
    ...authoredItems.map(({ detailText, ...item }) => ({
      ...item,
      searchText: searchableText(
        [item.title, item.description, item.category, detailText].join(' '),
      ).toLocaleLowerCase(),
    })),
  ];
}
