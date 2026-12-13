import { getCollection } from 'astro:content';
import {
  connectPageCopy,
  connectProfiles,
  homePageCopy,
  resumePageCopy,
  sitePages,
  type SitePage,
} from '@/config/site';
import { PET_PROFILES, petPageCopy } from '@/data/pets';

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
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase();

const pageSearchItem = (page: SitePage, detailText = ''): SiteSearchItem => ({
  title: page.label,
  description: page.description,
  href: page.href,
  category: page.searchCategory,
  searchText: searchableText(
    [
      page.label,
      page.title,
      page.description,
      page.searchCategory,
      detailText,
    ].join(' '),
  ),
});

export async function getSiteSearchItems(): Promise<SiteSearchItem[]> {
  const [posts, projects, presentations, resume] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects', ({ data }) => !data.draft),
    getCollection('presentations', ({ data }) => !data.draft),
    getCollection('resume'),
  ]);

  const staticPageDetails = {
    home: [
      ...homePageCopy.heroHeading,
      homePageCopy.heroLede,
      homePageCopy.exploreWork,
      homePageCopy.connect,
      homePageCopy.viewResume,
      homePageCopy.location,
      homePageCopy.coordinates,
      homePageCopy.recentWork,
      homePageCopy.recentWorkIntroduction,
      homePageCopy.communityHeading,
      homePageCopy.personalHeading,
      ...homePageCopy.personalParagraphs,
      homePageCopy.volunteerHeading,
      homePageCopy.volunteerIntroduction,
      ...homePageCopy.volunteerItems,
      homePageCopy.exploreTrails,
      posts[0]?.data.title ?? '',
      posts[0]?.data.description ?? '',
      projects.find(({ data }) => data.featured)?.data.title ??
        projects[0]?.data.title ??
        '',
      projects.find(({ data }) => data.featured)?.data.description ??
        projects[0]?.data.description ??
        '',
      presentations[0]?.data.title ?? '',
      presentations[0]?.data.description ?? '',
    ].join(' '),
    connect: [
      ...Object.values(connectPageCopy),
      'I’m interested in public-sector data systems, spatial analysis, practical workshops, and trail stewardship.',
      'Email me about a project, talk, or community collaboration.',
      ...connectProfiles.flatMap((profile) => [
        profile.name,
        'handle' in profile ? profile.handle : '',
        profile.description,
      ]),
    ].join(' '),
    resume: [
      ...Object.values(resumePageCopy),
      ...resume.map(({ data, body }) =>
        [
          data.name,
          data.title,
          data.location,
          data.email,
          data.website,
          body ?? '',
        ].join(' '),
      ),
    ].join(' '),
    pets: PET_PROFILES.flatMap((pet) => [
      ...Object.values(petPageCopy),
      pet.name,
      pet.species,
      pet.breed,
      pet.born,
      pet.adopted ?? '',
      pet.passed ?? '',
      pet.weight ?? '',
      pet.bio,
      pet.inMemoriam ? 'in memoriam' : '',
    ]).join(' '),
  } as const;

  const authoredItems = [
    ...posts.map(({ id, data, body }) => ({
      title: data.title,
      description: data.description,
      href: `/blog/${id}/`,
      category: 'Writing',
      detailText: [data.role, data.org, ...data.tags, body ?? ''].join(' '),
    })),
    ...projects.map(({ id, data, body }) => ({
      title: data.title,
      description: data.description,
      href: `/projects/${id}/`,
      category: 'Project',
      detailText: [data.role, data.org, ...data.tags, body ?? ''].join(' '),
    })),
    ...presentations.map(({ id, data, body }) => ({
      title: data.title,
      description: data.description,
      href: `/presentations/${id}/`,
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
      ),
    })),
  ];
}
