const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
const apiToken = process.env.CLOUDFLARE_API_TOKEN;
const zoneId = process.env.CLOUDFLARE_ZONE_ID;
const databaseId = process.env.CLOUDFLARE_D1_DATABASE_ID;

if (!accountId || !apiToken || !zoneId || !databaseId) {
  console.error(
    'Missing CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, CLOUDFLARE_ZONE_ID, or CLOUDFLARE_D1_DATABASE_ID.',
  );
  process.exit(1);
}

const days = Number.parseInt(process.env.ANALYTICS_SYNC_DAYS ?? '3', 10);
const boundedDays = Number.isFinite(days) ? Math.min(Math.max(days, 1), 31) : 3;
const end = new Date();
end.setUTCHours(0, 0, 0, 0);
const start = new Date(end);
start.setUTCDate(start.getUTCDate() - boundedDays + 1);

const startDay = start.toISOString().slice(0, 10);
const endDay = end.toISOString().slice(0, 10);

const graphqlQuery = `query ($zone: string, $start: Date, $end: Date) {
  viewer {
    zones(filter: { zoneTag: $zone }) {
      httpRequests1dGroups(
        limit: 100
        filter: { date_geq: $start, date_leq: $end }
      ) {
        dimensions { date }
        sum { pageViews }
        uniq { uniques }
      }
    }
  }
}`;

async function cloudflareRequest(path, options = {}) {
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`Cloudflare API ${response.status}: ${await response.text()}`);
  }
  return response.json();
}

const graphql = await cloudflareRequest('/graphql', {
  method: 'POST',
  body: JSON.stringify({
    query: graphqlQuery,
    variables: { zone: zoneId, start: startDay, end: endDay },
  }),
});

if (graphql.errors?.length) {
  throw new Error(`Cloudflare GraphQL: ${JSON.stringify(graphql.errors)}`);
}

const rows = graphql.data?.viewer?.zones?.[0]?.httpRequests1dGroups ?? [];
const batch = rows.map((row) => ({
  sql: `INSERT INTO web_analytics_daily (day, pageviews, visits, source)
        VALUES (?, ?, ?, 'cloudflare_web_analytics')
        ON CONFLICT(day) DO UPDATE SET
          pageviews = excluded.pageviews,
          visits = excluded.visits,
          source = excluded.source`,
  params: [
    row.dimensions.date,
    Number(row.sum?.pageViews ?? 0),
    Number(row.uniq?.uniques ?? 0),
  ],
}));

if (batch.length) {
  await cloudflareRequest(
    `/accounts/${accountId}/d1/database/${databaseId}/query`,
    {
      method: 'POST',
      body: JSON.stringify({ batch }),
    },
  );
}

console.log(
  `Synced ${batch.length} Cloudflare Web Analytics days (${startDay} through ${endDay}).`,
);
