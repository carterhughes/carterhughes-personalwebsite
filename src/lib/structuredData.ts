import { site } from '@/config/site';

type JsonLd = Record<string, unknown>;

const personId = `${site.url}/#person`;
const websiteId = `${site.url}/#website`;
const imageUrl = `${site.url}/images/carter-hughes-headshot.jpg`;

export const personStructuredData: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': personId,
  name: site.name,
  url: site.url,
  image: imageUrl,
  jobTitle: 'Principal Data Engineer and Spatial Data Architect',
  description: site.description,
  sameAs: Object.values(site.social),
};

export const websiteStructuredData: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': websiteId,
  url: site.url,
  name: site.name,
  description: site.description,
  inLanguage: 'en-US',
  publisher: { '@id': personId },
};

export function blogPostingStructuredData(options: {
  title: string;
  description: string;
  url: string;
  datePublished: Date;
  dateModified?: Date;
  tags: string[];
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: options.title,
    description: options.description,
    url: options.url,
    mainEntityOfPage: options.url,
    image: `${site.url}/og-default.png`,
    datePublished: options.datePublished.toISOString(),
    dateModified: (options.dateModified ?? options.datePublished).toISOString(),
    author: { '@id': personId },
    publisher: { '@id': personId },
    keywords: options.tags,
    inLanguage: 'en-US',
  };
}

export function presentationStructuredData(options: {
  title: string;
  description: string;
  url: string;
  datePublished: Date;
  event: string;
  organization: string;
  location: string;
  tags: string[];
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'PresentationDigitalDocument',
    name: options.title,
    description: options.description,
    url: options.url,
    image: `${site.url}/og-default.png`,
    datePublished: options.datePublished.toISOString(),
    creator: { '@id': personId },
    publisher: { '@type': 'Organization', name: options.organization },
    isPartOf: {
      '@type': 'Event',
      name: options.event,
      startDate: options.datePublished.toISOString().slice(0, 10),
      location: { '@type': 'Place', name: options.location },
    },
    keywords: options.tags,
    inLanguage: 'en-US',
  };
}

export function projectStructuredData(options: {
  title: string;
  description: string;
  url: string;
  datePublished: Date;
  organization: string;
  links: string[];
  tags: string[];
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: options.title,
    description: options.description,
    url: options.url,
    image: `${site.url}/og-default.png`,
    datePublished: options.datePublished.toISOString(),
    creator: { '@id': personId },
    publisher: { '@type': 'Organization', name: options.organization },
    sameAs: options.links,
    keywords: options.tags,
    inLanguage: 'en-US',
  };
}

export function serializeStructuredData(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026');
}
