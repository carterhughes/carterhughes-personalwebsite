import { site } from '@/config/site';

export const trackedLinks = {
  resume: '/resume',
  github: site.social.github,
  linkedin: site.social.linkedin,
} as const;

export type TrackedLinkSlug = keyof typeof trackedLinks;

export function isTrackedLinkSlug(value: string): value is TrackedLinkSlug {
  return Object.hasOwn(trackedLinks, value);
}
