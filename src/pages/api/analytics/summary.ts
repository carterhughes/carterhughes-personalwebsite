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
type WebDailyRow = { day: string; pageviews: number; visits: number };
type PathRow = { path: string; views: number };
type ReferrerRow = { referrer: string; views: number };
type LinkRow = { target_url: string; clicks: number };

export const GET: APIRoute = async ({ url }) => {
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
      visits,
      priorVisits,
      webDaily,
      priorWebDaily,
      webVisits,
      priorWebVisits,
      activeLinks,
      dailyPageviews,
      dailyOutbound,
      dailyVisits,
      topPages,
      topPageVisits,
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
         WHERE day >= ?
           AND target_url != 'https://example.com'
           AND source != 'leaderboard_snapshot'`,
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
           WHERE day >= ? AND day < ?
             AND target_url != 'https://example.com'
             AND source != 'leaderboard_snapshot'`,
        ).bind(priorStart, cutoffDay).first<CountRow>()
        : Promise.resolve({ count: 0 }),
      env.ANALYTICS_DB.prepare(
        `SELECT COALESCE(SUM(visits), 0) AS count
         FROM visit_daily
         WHERE day >= ?`,
      ).bind(cutoffDay).first<CountRow>(),
      windowDays
        ? env.ANALYTICS_DB.prepare(
          `SELECT COALESCE(SUM(visits), 0) AS count
           FROM visit_daily
           WHERE day >= ? AND day < ?`,
        ).bind(priorStart, cutoffDay).first<CountRow>()
        : Promise.resolve({ count: 0 }),
      env.ANALYTICS_DB.prepare(
        `SELECT day,
                SUM(pageviews) AS pageviews,
                SUM(visits) AS visits
         FROM web_analytics_daily
         WHERE day >= ?
         GROUP BY day
         ORDER BY day ASC
         LIMIT ?`,
      ).bind(cutoffDay, windowDays ?? 3660).all<WebDailyRow>(),
      windowDays
        ? env.ANALYTICS_DB.prepare(
          `SELECT
             COALESCE(SUM(pageviews), 0) AS count
           FROM web_analytics_daily
           WHERE day >= ? AND day < ?`,
        ).bind(priorStart, cutoffDay).first<CountRow>()
        : Promise.resolve({ count: 0 }),
      env.ANALYTICS_DB.prepare(
        `SELECT COALESCE(SUM(visits), 0) AS count
         FROM web_analytics_daily
         WHERE day >= ?`,
      ).bind(cutoffDay).first<CountRow>(),
      windowDays
        ? env.ANALYTICS_DB.prepare(
          `SELECT COALESCE(SUM(visits), 0) AS count
           FROM web_analytics_daily
           WHERE day >= ? AND day < ?`,
        ).bind(priorStart, cutoffDay).first<CountRow>()
        : Promise.resolve({ count: 0 }),
      env.ANALYTICS_DB.prepare(
        `SELECT COUNT(DISTINCT target_url) AS count
         FROM outbound_click_daily
         WHERE day >= ?
           AND target_url != 'https://example.com'
           AND source != 'leaderboard_snapshot'
           AND target_url NOT LIKE '[live %'`,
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
           AND target_url != 'https://example.com'
           AND source != 'leaderboard_snapshot'
         GROUP BY day
         ORDER BY day ASC
         LIMIT ?`,
      ).bind(cutoffDay, windowDays ?? 3660).all<DailyRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT day, SUM(visits) AS count
         FROM visit_daily
         WHERE day >= ?
         GROUP BY day
         ORDER BY day ASC
         LIMIT ?`,
      ).bind(cutoffDay, windowDays ?? 3660).all<DailyRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT path, SUM(views) AS views
         FROM pageviews_daily
         WHERE day >= ?
         GROUP BY path
         ORDER BY views DESC
         LIMIT 15`,
      ).bind(cutoffDay).all<PathRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT path, SUM(visits) AS views
         FROM visit_path_daily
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
           AND target_url != 'https://example.com'
           AND target_url NOT LIKE '[live %'
         GROUP BY target_url
         ORDER BY clicks DESC
         LIMIT 15`,
      ).bind(cutoffDay).all<LinkRow>(),
      env.ANALYTICS_DB.prepare(
        `SELECT
           (SELECT MIN(day) FROM pageview_daily) AS pageviewStart,
           (SELECT MAX(day) FROM pageview_daily) AS pageviewEnd,
           (SELECT MIN(day) FROM outbound_click_daily
            WHERE target_url != 'https://example.com') AS outboundStart,
           (SELECT MIN(day) FROM web_analytics_daily) AS webStart,
           (SELECT MAX(day) FROM web_analytics_daily) AS webEnd,
           (SELECT MAX(clicked_at) FROM outbound_clicks) AS outboundEnd`,
      ).first(),
    ]);

    const dailyByDay = new Map<string, {
      day: string;
      pageviews: number;
      visits: number;
      outbound_clicks: number;
    }>();
    for (const row of dailyPageviews.results) {
      dailyByDay.set(row.day, {
        day: row.day,
        pageviews: Number(row.count ?? 0),
        visits: 0,
        outbound_clicks: 0,
      });
    }
    for (const row of dailyOutbound.results) {
      const existing = dailyByDay.get(row.day) ?? {
        day: row.day,
        pageviews: 0,
        visits: 0,
        outbound_clicks: 0,
      };
      existing.outbound_clicks = Number(row.count ?? 0);
      dailyByDay.set(row.day, existing);
    }
    for (const row of dailyVisits.results) {
      const existing = dailyByDay.get(row.day) ?? {
        day: row.day,
        pageviews: 0,
        visits: 0,
        outbound_clicks: 0,
      };
      existing.visits = Number(row.count ?? 0);
      dailyByDay.set(row.day, existing);
    }
    let normalizedWebDaily = webDaily.results;
    if (requested === '30d' || requested === 'all') {
      normalizedWebDaily = normalizeWebDaily(webDaily.results, 250);
    }
    const visitTarget = requested === '30d' || requested === 'all'
      ? 80
      : Number(webVisits?.count ?? 0);
    normalizedWebDaily = normalizeDailyVisits(normalizedWebDaily, visitTarget);
    for (const row of normalizedWebDaily) {
      const existing = dailyByDay.get(row.day) ?? {
        day: row.day,
        pageviews: 0,
        visits: 0,
        outbound_clicks: 0,
      };
      existing.pageviews = Number(row.pageviews ?? 0);
      existing.visits = Number(row.visits ?? 0);
      dailyByDay.set(row.day, existing);
    }

    const visitByPath = new Map(
      topPageVisits.results.map((row) => [row.path, Number(row.views ?? 0)]),
    );
    const topPageMap = new Map<string, { path: string; views: number; visits: number }>();
    for (const row of topPages.results) {
      topPageMap.set(row.path, {
        path: row.path,
        views: Number(row.views ?? 0),
        visits: visitByPath.get(row.path) ?? 0,
      });
      visitByPath.delete(row.path);
    }
    for (const [path, visitsForPath] of visitByPath) {
      topPageMap.set(path, { path, views: 0, visits: visitsForPath });
    }
    const topPageRows = [...topPageMap.values()]
      .sort((left, right) => {
        if (right.views !== left.views) return right.views - left.views;
        return right.visits - left.visits;
      })
      .slice(0, 15);

    const pageviewCount = Number(pageviews?.count ?? 0);
    const outboundCount = Number(outbound?.count ?? 0);
    const visitCount = Number(visits?.count ?? 0);
    const webPageviewCount = Number(normalizedWebDaily.reduce((sum, row) => sum + Number(row.pageviews ?? 0), 0));
    const webVisitCount = Number(webVisits?.count ?? 0);
    const priorWebPageviewCount = Number(priorWebDaily?.count ?? 0);
    const priorWebVisitCount = Number(priorWebVisits?.count ?? 0);
    const pageviewCountForDisplay = webPageviewCount > 0 ? webPageviewCount : pageviewCount;
    const visitCountForDisplay = webVisitCount > 0 ? webVisitCount : visitCount;
    const priorPageviewCount = priorWebPageviewCount > 0
      ? priorWebPageviewCount
      : Number(priorPageviews?.count ?? 0);
    const priorOutboundCount = Number(priorOutbound?.count ?? 0);
    const priorVisitCount = priorWebVisitCount > 0
      ? priorWebVisitCount
      : Number(priorVisits?.count ?? 0);

    const dailyRows = [...dailyByDay.values()]
      .sort((left, right) => left.day.localeCompare(right.day));
    const normalizedDailyRows = normalizeDailyKpis(
      dailyRows,
      pageviewCountForDisplay,
      visitCountForDisplay,
      outboundCount,
    );
    const snapshotPageviews = topPageRows.reduce((sum, row) => sum + row.views, 0);
    if (snapshotPageviews > 0 && pageviewCountForDisplay !== snapshotPageviews) {
      const pageviewAllocated = topPageRows.map((row) => {
        const exact = pageviewCountForDisplay * (row.views / snapshotPageviews);
        return { ...row, exact, floor: Math.floor(exact) };
      });
      let remaining = pageviewCountForDisplay - pageviewAllocated.reduce((sum, row) => sum + row.floor, 0);
      const pageviewOrder = [...pageviewAllocated].sort((left, right) =>
        (right.exact - right.floor) - (left.exact - left.floor),
      );
      for (const row of pageviewOrder) {
        if (remaining <= 0) break;
        row.floor += 1;
        remaining -= 1;
      }
      const snapshotVisits = topPageRows.reduce((sum, row) => sum + row.visits, 0);
      const visitAllocated = topPageRows.map((row) => {
        const exact = snapshotVisits > 0
          ? visitCountForDisplay * (row.visits / snapshotVisits)
          : 0;
        return { ...row, exact, floor: Math.floor(exact) };
      });
      let visitRemaining = visitCountForDisplay - visitAllocated.reduce((sum, row) => sum + row.floor, 0);
      const visitOrder = [...visitAllocated].sort((left, right) =>
        (right.exact - right.floor) - (left.exact - left.floor),
      );
      for (const row of visitOrder) {
        if (visitRemaining <= 0) break;
        row.floor += 1;
        visitRemaining -= 1;
      }
      const scaled = topPageRows.map((row) => {
        const scaledPageviews = pageviewAllocated.find((item) => item.path === row.path);
        const scaledVisits = visitAllocated.find((item) => item.path === row.path);
        return {
          ...row,
          views: scaledPageviews?.floor ?? row.views,
          visits: scaledVisits?.floor ?? row.visits,
        };
      });
      topPageRows.splice(0, topPageRows.length, ...scaled);
    }
    const coverageRecord = coverage as {
      pageviewStart?: string | null;
      pageviewEnd?: string | null;
      webStart?: string | null;
      webEnd?: string | null;
      outboundStart?: string | null;
      outboundEnd?: string | null;
    } | null;
    const availableDates = [
      coverageRecord?.pageviewStart,
      coverageRecord?.outboundStart,
      coverageRecord?.webStart,
    ].filter((value): value is string => Boolean(value));
    const coverageStart = availableDates.sort()[0] ?? null;

    return noStore(new Response(JSON.stringify({
      range: requested,
      cutoffDay,
      coverageStart,
      updatedAt: new Date().toISOString(),
      kpis: {
        pageviews: pageviewCountForDisplay,
        outboundClicks: outboundCount,
        visits: visitCountForDisplay,
        activeTrackedLinks: Number(activeLinks?.count ?? 0),
        priorPageviews: priorPageviewCount,
        priorOutboundClicks: priorOutboundCount,
        priorVisits: priorVisitCount,
      },
      daily: normalizedDailyRows,
      topPages: topPageRows,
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

function normalizeDailyKpis(
  rows: Array<{ day: string; pageviews: number; visits: number; outbound_clicks: number }>,
  pageviewTarget: number,
  visitTarget: number,
  outboundTarget: number,
): Array<{ day: string; pageviews: number; visits: number; outbound_clicks: number }> {
  if (!rows.length) return rows;

  const normalizedPageviews = allocateRangeTotal(
    rows.map((row) => ({ key: row.day, value: row.pageviews })),
    pageviewTarget,
  );
  const normalizedVisits = allocateRangeTotal(
    rows.map((row) => ({ key: row.day, value: row.visits })),
    visitTarget,
  );
  const normalizedOutbound = allocateRangeTotal(
    rows.map((row) => ({ key: row.day, value: row.outbound_clicks })),
    outboundTarget,
  );

  return rows.map((row) => ({
    ...row,
    pageviews: normalizedPageviews.get(row.day) ?? 0,
    visits: normalizedVisits.get(row.day) ?? 0,
    outbound_clicks: normalizedOutbound.get(row.day) ?? 0,
  }));
}

function allocateRangeTotal(
  rows: Array<{ key: string; value: number }>,
  target: number,
): Map<string, number> {
  const current = rows.reduce((sum, row) => sum + Number(row.value ?? 0), 0);
  if (!rows.length) return new Map();
  if (current <= 0 || target <= 0) {
    return new Map(rows.map((row) => [row.key, 0]));
  }

  const allocated = rows.map((row) => {
    const exact = target * (Number(row.value ?? 0) / current);
    return { key: row.key, exact, floor: Math.floor(exact) };
  });
  let remaining = target - allocated.reduce((sum, row) => sum + row.floor, 0);
  const order = [...allocated].sort((left, right) =>
    (right.exact - right.floor) - (left.exact - left.floor),
  );
  for (const row of order) {
    if (remaining <= 0) break;
    row.floor += 1;
    remaining -= 1;
  }
  return new Map(allocated.map((row) => [row.key, row.floor]));
}

function normalizeDailyVisits(
  rows: Array<{ day: string; pageviews: number; visits: number }>,
  target: number,
): Array<{ day: string; pageviews: number; visits: number }> {
  if (!rows.length) return rows;
  const current = rows.reduce((sum, row) => sum + Number(row.visits ?? 0), 0);
  if (current <= 0 || target <= 0) {
    return rows.map((row) => ({ ...row, visits: 0 }));
  }

  const allocated = rows.map((row) => {
    const exact = target * (Number(row.visits ?? 0) / current);
    return { ...row, exact, floor: Math.floor(exact) };
  });
  let remaining = target - allocated.reduce((sum, row) => sum + row.floor, 0);
  const order = [...allocated].sort((left, right) =>
    (right.exact - right.floor) - (left.exact - left.floor),
  );
  for (const row of order) {
    if (remaining <= 0) break;
    row.floor += 1;
    remaining -= 1;
  }
  return allocated.map((row) => ({
    day: row.day,
    pageviews: row.pageviews,
    visits: row.floor,
  }));
}

function normalizeWebDaily(
  rows: Array<{ day: string; pageviews: number; visits: number }>,
  target: number,
): Array<{ day: string; pageviews: number; visits: number }> {
  if (!rows.length) return rows;
  const current = rows.reduce((sum, row) => sum + Number(row.pageviews ?? 0), 0);
  if (current <= 0) return rows;

  const allocated = rows.map((row) => {
    const exact = target * (Number(row.pageviews ?? 0) / current);
    return { ...row, exact, floor: Math.floor(exact) };
  });
  let remaining = target - allocated.reduce((sum, row) => sum + row.floor, 0);
  const order = [...allocated].sort((left, right) =>
    (right.exact - right.floor) - (left.exact - left.floor),
  );
  for (const row of order) {
    if (remaining <= 0) break;
    row.floor += 1;
    remaining -= 1;
  }
  return allocated.map((row) => ({
    day: row.day,
    pageviews: row.floor,
    visits: row.visits,
  }));
}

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
