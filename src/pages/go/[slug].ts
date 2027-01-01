import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { site } from '@/config/site';
import { isTrackedLinkSlug, trackedLinks } from '@/lib/trackedLinks';

export const prerender = false;

async function hashText(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function recordClick(targetUrl: string, referrer: string | null): Promise<void> {
  if (!env.ANALYTICS_DB) {
    console.error('ANALYTICS_DB is not configured; tracked link count was not recorded.');
    return;
  }

  const clickedAt = new Date();
  const day = clickedAt.toISOString().slice(0, 10);
  const urlHash = await hashText(targetUrl);
  const id = crypto.randomUUID();

  await env.ANALYTICS_DB.batch([
    env.ANALYTICS_DB.prepare(
      `INSERT INTO outbound_clicks (id, url_hash, target_url, referrer, clicked_at)
       VALUES (?, ?, ?, ?, ?)`,
    ).bind(id, urlHash, targetUrl, referrer, clickedAt.toISOString()),
    env.ANALYTICS_DB.prepare(
      `INSERT INTO outbound_click_daily (day, target_url, url_hash, clicks, source)
       VALUES (?, ?, ?, 1, 'd1')
       ON CONFLICT(day, url_hash) DO UPDATE SET
         target_url = excluded.target_url,
         clicks = clicks + 1,
         source = excluded.source`,
    ).bind(day, targetUrl, urlHash),
  ]);
}

export const GET: APIRoute = async (context) => {
  return withCrawlHeaders(handleTrackedLink(
    context.params.slug,
    true,
    context.request,
    context.locals.adminBypass,
  ));
};

export const POST: APIRoute = async (context) => {
  const response = await handleTrackedLink(
    context.params.slug,
    false,
    context.request,
    context.locals.adminBypass,
  );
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

async function handleTrackedLink(
  slug: string | undefined,
  redirect: boolean,
  request: Request,
  adminBypass: boolean,
): Promise<Response> {
  if (!slug || !isTrackedLinkSlug(slug)) {
    return new Response('Not found.', { status: 404 });
  }

  if (!adminBypass) {
    try {
      await recordClick(trackedLinks[slug], request.headers.get('referer'));
    } catch (error) {
      console.error(`Failed to record tracked link click for "${slug}":`, error);
    }
  }

  return redirect
    ? Response.redirect(new URL(trackedLinks[slug], site.url), 302)
    : new Response(null, { status: 204 });
}
