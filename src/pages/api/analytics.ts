import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const WINDOWS = new Map([
  ['7', 7],
  ['30', 30],
  ['90', 90],
]);

export const GET: APIRoute = async ({ url, locals }) => {
  if (!locals.adminBypass) {
    return noStore(new Response('Forbidden.', { status: 403 }));
  }

  if (!env.ANALYTICS_DB) {
    return noStore(new Response('Analytics database is unavailable.', { status: 503 }));
  }

  const requested = url.searchParams.get('window') ?? '30';
  const windowDays = requested === 'all' ? 3660 : (WINDOWS.get(requested) ?? 30);
  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - windowDays);
  const cutoffDay = cutoff.toISOString().slice(0, 10);

  try {
    const [pageviews, outbound, leaderboards] = await Promise.all([
      env.ANALYTICS_DB.prepare(
        `SELECT day, SUM(views) AS views
         FROM pageview_daily
         WHERE day >= ?
         GROUP BY day
         ORDER BY day ASC
         LIMIT ?`,
      ).bind(cutoffDay, windowDays).all<{ day: string; views: number }>(),
      env.ANALYTICS_DB.prepare(
        `SELECT day, SUM(clicks) AS clicks
         FROM outbound_click_daily
         WHERE day >= ?
         GROUP BY day
         ORDER BY day ASC
         LIMIT ?`,
      ).bind(cutoffDay, windowDays).all<{ day: string; clicks: number }>(),
      env.ANALYTICS_DB.prepare(
        `SELECT target_url, SUM(clicks) AS clicks
         FROM outbound_click_daily
         WHERE day >= ?
         GROUP BY target_url
         ORDER BY clicks DESC
         LIMIT 10`,
      ).bind(cutoffDay).all<{ target_url: string; clicks: number }>(),
    ]);

    return noStore(new Response(JSON.stringify({
      window: requested === 'all' ? 'all' : windowDays,
      cutoffDay,
      pageviews: pageviews.results,
      outbound: outbound.results,
      leaderboards: leaderboards.results,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
  } catch (error) {
    console.error('Failed to query analytics from D1:', error);
    return noStore(new Response('Analytics query failed.', { status: 500 }));
  }
};

function noStore(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
