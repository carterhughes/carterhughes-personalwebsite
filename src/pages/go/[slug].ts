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
  return withCrawlHeaders(handleTrackedLink(params.slug));
};

export const POST: APIRoute = async ({ params }) => {
  const response = await handleTrackedLink(params.slug, false);
  if (response.status === 404) return withCrawlHeaders(response);
  return withCrawlHeaders(new Response(null, { status: 204 }));
};

async function withCrawlHeaders(responseOrPromise: Response | Promise<Response>): Promise<Response> {
  const response = await responseOrPromise;
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Cache-Control', 'private, no-store');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function handleTrackedLink(slug: string | undefined, redirect = true): Promise<Response> {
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

  return redirect
    ? Response.redirect(new URL(trackedLinks[slug], site.url), 302)
    : new Response(null, { status: 204 });
}
