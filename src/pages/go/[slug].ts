import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { site } from '@/config/site';
import { isTrackedLinkSlug, trackedLinks } from '@/lib/trackedLinks';

export const prerender = false;

async function incrementClickCount(key: string): Promise<void> {
  if (!env.LINK_CLICKS) {
    console.error('LINK_CLICKS is not configured; tracked link count was not recorded.');
    return;
  }

  const storedCount = await env.LINK_CLICKS.get(key);
  const count = Number.parseInt(storedCount ?? '0', 10);
  await env.LINK_CLICKS.put(key, String(Number.isFinite(count) ? count + 1 : 1));
}

export const GET: APIRoute = async ({ params }) => {
  const slug = params.slug;
  if (!slug || !isTrackedLinkSlug(slug)) {
    return new Response('Not found.', { status: 404 });
  }

  const date = new Date().toISOString().slice(0, 10);
  try {
    await Promise.all([
      incrementClickCount(`total:${slug}`),
      incrementClickCount(`daily:${slug}:${date}`),
    ]);
  } catch (error) {
    console.error(`Failed to record tracked link click for "${slug}":`, error);
  }

  return Response.redirect(new URL(trackedLinks[slug], site.url), 302);
};
