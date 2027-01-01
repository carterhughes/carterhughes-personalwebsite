# Analytics migration

## D1 setup

The `carterhughes-analytics` D1 database is bound as `ANALYTICS_DB` in `wrangler.jsonc`
with database ID `89ee9f69-0b10-49ae-9d66-589d752fcf39`.

The migration was applied remotely through the Cloudflare D1 API. For future schema changes,
create a numbered file in `migrations/` and apply it through Wrangler or the D1 API:

```powershell
npx wrangler d1 migrations apply carterhughes-analytics --local
npx wrangler d1 migrations apply carterhughes-analytics --remote
```

Set `ADMIN_ANALYTICS_TOKEN` as a Cloudflare Worker secret. A local `.dev.vars` value is supported:

```text
ADMIN_ANALYTICS_TOKEN=<high-entropy-random-value>
```

Never commit `.dev.vars`, `.env`, or the token value.

## Admin bypass

The request flow accepts `?admin_token=<secret>`, sets an `HttpOnly; Secure; SameSite=Lax` cookie named
`cf_admin_bypass`, and immediately redirects to the clean URL. Wrong tokens receive `403`; the token
does not remain in the address bar or remain as a client-side script value.

Local hosts, `import.meta.env.DEV`, automated user agents, the bypass cookie, and the
`X-Admin-Bypass` header (when it exactly equals `ADMIN_ANALYTICS_TOKEN`) suppress D1 pageview and
outbound-click writes.

The `/admin/analytics/` dashboard and `/api/analytics/` require the bypass. Rotate the token by
replacing the Worker secret and clearing the cookie. Add the token to a new dev-vars or production
secret before enabling or refreshing a bypass link.

Origin middleware does not retroactively suppress Cloudflare Web Analytics browser beacons. Configure
any separate Web Analytics/WAF exclusion at the Cloudflare edge if those measurements must match the
D1 record.

## KV backfill

Export the existing `LINK_CLICKS` namespace as JSON. The export should contain `daily:<slug>:<day>`
keys and string counts. Generate an idempotent SQL fixture:

```powershell
npm run analytics:backfill -- --input <kv-export.json> --output artifacts/link-clicks-kv-backfill.sql
npx wrangler d1 execute carterhughes-analytics --remote --file=artifacts/link-clicks-kv-backfill.sql
```

The script writes rows into `outbound_click_daily` with source `kv_migration`, so rerunning it cannot
overwrite live `d1` rows or double-count the migrated baseline. Verify row counts and per-URL sums
against the export before and after cutover.

The initial production backfill completed with 139 daily rows and 297 migrated clicks. D1 parity
verification matched the exported KV totals.

The 30-day Cloudflare Web Analytics history is staged in `web_analytics_daily` for parity with
the dashboard. HTTP edge-request aggregates are not used as pageview or visit substitutions:
they measure a different dataset and produce different totals.

Do not scale, distribute, or renormalize `web_analytics_daily`, first-party pageviews, visits, or
outbound clicks to force KPI/chart equality. Query and validate the source data directly. Fix
wrong source values or window boundaries instead of inventing a distribution. For 30-day/all-time
top pages, use an authoritative path snapshot; for 7-day top pages, use raw first-party path
rollups. Preserve pages that cannot be attributed under an "Unattributed" category.

## Dashboard controls

The owner-only `/analytics/` page supports `7d`, `30d`, `90d`, and `all` rollup ranges. The default
is `30d`. Pageview, outbound, and combined time-series views use compact D1 daily rows; top pages,
top referrers, and top outbound destinations are limited to 15 rows per leaderboards.

The dashboard requires `ADMIN_ANALYTICS_TOKEN` bypass access and is excluded from search indexing.
It does not expose raw requests or referrer strings beyond normalized referrer hostnames. Cloudflare
Web Analytics browser beacons remain a separate measurement source and are not retroactively
excluded by Worker middleware.

Visits are a 30-minute browser-session approximation. The dashboard stores only daily visit
totals and per-path visit totals; it does not store the session cookie value or a persistent
person identifier.
