# Analytics migration

## D1 setup

Create the D1 database and replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.jsonc`:

```powershell
npx wrangler d1 create carterhughes-analytics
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
