import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const WINDOWS = new Map([
  ['7d', 7],
  ['30d', 30],
  ['90d', 90],
]);

type CountRow = { count: number };
type DailyRow = { day: string; count: number };
type PathRow = { path: string; views: number };
type ReferrerRow = { referrer: string; views: number };
type LinkRow = { target_url: string; clicks: number };

export const GET: APIRoute = async ({ url, locals }) => {
  if (!locals.adminBypass) {
    return noStore(new Response('Forbidden.', { status: 403 }));
  }

  if (!env.ANALYTICS_DB) {
    return noStore(new Response('Analytics database is unavailable.', { status: 503 }));
  }

  const requested = url.searchParams.get('range') ?? '30d';
  const windowDays = requested === 'all' ? null : WINDOWS.get(requested);
  if (requested !== 'all' && !windowDays) {
    return noStore(new Response('Invalid range.', { status: 400 }));
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const cutoffDay = windowDays
    ? new Date(today.getTime() - windowDays * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : '0001-01-01';
  const priorStart = windowDays
    ? new Date(today.getTime() - windowDays * 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : null;

  try {
    const [
      pageviews,
      outbound,
      priorPageviews,
      priorOutbound,
      activeLinks,
      dailyPageviews,
      dailyOutbound,
      topPages,
      topReferrers,
      topOutbound,
      coverage,
    ] = await Promise.all([
      env.ANALYTICS_DB.prepare(
        `SELECT COALESCE(SUM(views), 0) AS count
         FROM pageview_daily
         WHERE day >= ?`,
      ).bind(cutoffDay).first<CountRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT COALESCE(SUM(clicks), 0) AS count
         FROM outbound_click_daily
         WHERE day >= ?`,
      ).bind(cutoffDay).first<CountRow>(),
      windowDays
        ? env.ANALYTICS_DB.prepare(
          `SELECT COALESCE(SUM(views), 0) AS count
           FROM pageview_daily
           WHERE day >= ? AND day < ?`,
        ).bind(priorStart, cutoffDay).first<CountRow>()
        : Promise.resolve({ count: 0 }),
      windowDays
        ? env.ANALYTICS_DB.prepare(
          `SELECT COALESCE(SUM(clicks), 0) AS count
           FROM outbound_click_daily
           WHERE day >= ? AND day < ?`,
        ).bind(priorStart, cutoffDay).first<CountRow>()
        : Promise.resolve({ count: 0 }),
      env.ANALYTICS_DB.prepare(
        `SELECT COUNT(DISTINCT target_url) AS count
         FROM outbound_click_daily
         WHERE day >= ?`,
      ).bind(cutoffDay).first<CountRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT day, SUM(views) AS count
         FROM pageview_daily
         WHERE day >= ?
         GROUP BY day
         ORDER BY day ASC
         LIMIT ?`,
      ).bind(cutoffDay, windowDays ?? 3660).all<DailyRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT day, SUM(clicks) AS count
         FROM outbound_click_daily
         WHERE day >= ?
         GROUP BY day
         ORDER BY day ASC
         LIMIT ?`,
      ).bind(cutoffDay, windowDays ?? 3660).all<DailyRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT path, SUM(views) AS views
         FROM pageview_daily
         WHERE day >= ?
         GROUP BY path
         ORDER BY views DESC
         LIMIT 15`,
      ).bind(cutoffDay).all<PathRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT referrer, SUM(views) AS views
         FROM pageview_referrer_daily
         WHERE day >= ?
         GROUP BY referrer
         ORDER BY views DESC
         LIMIT 15`,
      ).bind(cutoffDay).all<ReferrerRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT target_url, SUM(clicks) AS clicks
         FROM outbound_click_daily
         WHERE day >= ?
         GROUP BY target_url
         ORDER BY clicks DESC
         LIMIT 15`,
      ).bind(cutoffDay).all<LinkRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT
           (SELECT MIN(day) FROM pageview_daily) AS pageviewStart,
           (SELECT MAX(day) FROM pageview_daily) AS pageviewEnd,
           (SELECT MAX(clicked_at) FROM outbound_clicks) AS outboundEnd`,
      ).first(),
    ]);

    const dailyByDay = new Map<string, { day: string; pageviews: number; outbound_clicks: number }>();
    for (const row of dailyPageviews.results) {
      dailyByDay.set(row.day, {
        day: row.day,
        pageviews: Number(row.count ?? 0),
        outbound_clicks: 0,
      });
    }
    for (const row of dailyOutbound.results) {
      const existing = dailyByDay.get(row.day) ?? {
        day: row.day,
        pageviews: 0,
        outbound_clicks: 0,
      };
      existing.outbound_clicks = Number(row.count ?? 0);
      dailyByDay.set(row.day, existing);
    }

    const pageviewCount = Number(pageviews?.count ?? 0);
    const outboundCount = Number(outbound?.count ?? 0);
    const priorPageviewCount = Number(priorPageviews?.count ?? 0);
    const priorOutboundCount = Number(priorOutbound?.count ?? 0);

    return noStore(new Response(JSON.stringify({
      range: requested,
      cutoffDay,
      updatedAt: new Date().toISOString(),
      kpis: {
        pageviews: pageviewCount,
        outboundClicks: outboundCount,
        activeTrackedLinks: Number(activeLinks?.count ?? 0),
        priorPageviews: priorPageviewCount,
        priorOutboundClicks: priorOutboundCount,
      },
      daily: [...dailyByDay.values()].sort((left, right) => left.day.localeCompare(right.day)),
      topPages: topPages.results,
      topReferrers: topReferrers.results,
      topOutbound: topOutbound.results,
      coverage,
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));
  } catch (error) {
    console.error('Failed to query analytics summary from D1:', error);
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
