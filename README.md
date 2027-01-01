# carterhughes.dev

Carter Hughes's personal website: a project archive, technical-writing library, presentation library,
printable resume, and live podcast listening page.

The production site is an Astro application deployed to a Cloudflare Worker. Authored content is
stored as Git-backed Markdown/MDX in `src/content/`; all content pages and RSS are prerendered.
The `/reads` page is prerendered from public Goodreads profile data refreshed during builds, while
only `/listens` renders on demand to retrieve current Spotify podcast data.

## Licensing

Source code in this repository is licensed under the MIT License. Authored text and photographs
owned by Carter Hughes are licensed under Creative Commons Attribution 4.0 International (CC BY
4.0). Third-party, employer, partner, conference, and embedded assets may have separate rights
and licenses. See `/licenses/` and the root `LICENSE` file for details.

## Tech stack

- Astro with strict TypeScript
- Astro Content Collections, MDX, and RSS
- Tailwind CSS plus semantic CSS custom properties
- Cloudflare Workers via `@astrojs/cloudflare`
- Wrangler and GitHub Actions

## Local development

Requires Node.js 24 (`.nvmrc`).

```powershell
npm ci
npm run dev
```

The development site uses Astro's default local port (`http://localhost:4321`).

Useful commands:

```powershell
npm run dev       # Start Astro in development mode
npm run build     # Run astro check, then build
npm run preview   # Preview the production output
npm run sync:reads # Refresh Goodreads data into src/data/reads.json
npm run og:generate # Regenerate the 1200x630 default social card
npm run astro -- --help
```

`npm run build` is the required verification command; it includes Astro/TypeScript/schema checks.

`public/og-default.png` is committed and generated locally. Run `npm run og:generate` after
changing the home hero in `src/components/Hero.astro`, home-level copy in `src/pages/index.astro`, or
the brand tokens in `src/styles/tokens.css`, and commit the regenerated PNG. Generation is
intentionally not part of the Cloudflare deployment workflow.

## Project structure

```text
src/
├── components/       Shared navigation, cards, filters, hero, and community components
├── config/site.ts    Site metadata, domain, email, and social profile URLs
├── content/          Blog, projects, presentation, and resume Markdown/MDX
├── layouts/          Base document, SEO, global chrome, and theme initialization
├── lib/              Content utilities, collection filtering, detail ordering, Spotify
├── pages/            Static routes plus server-rendered /listens
└── styles/           Global, token, detail-page, and print styles
```

Architecture and contribution rules live in `AGENTS.md`. Delivery status and future phases live in
`PLAN.md`.

## Routes

| Route | Rendering | Purpose |
| --- | --- | --- |
| `/` | Static | Hero, selected recent work, and community highlights |
| `/blog` | Static | Filterable technical writing archive |
| `/blog/:slug` | Static | Full blog posts with tags and links |
| `/projects` | Static | Filterable project archive |
| `/projects/:slug` | Static | Project case studies |
| `/presentations` | Static | Searchable, filterable, paginated presentations |
| `/presentations/:slug` | Static | Presentation details and resources |
| `/resume` | Static | Printable resume rendered from one Markdown entry |
| `/rss.xml` | Static | RSS feed for published blog posts |
| `/reads` | Static | Currently reading and bookshelf highlights |
| `/listens` | Server-rendered | Current podcast, recent episodes, and saved shows |
| `/analytics` | Server-rendered | Owner-only D1 analytics dashboard; excluded from search and tracking |

## Authoring content

Blog, project, and presentation entries share these front matter fields:

```yaml
title: "Entry title"
description: "A concise summary"
date: 2026-01-01
role: "Author"
org: "Organization"
links:
  - label: "Resource"
    url: "https://example.com"
tags: ["gis", "data engineering"]
draft: false
featured: false
```

Blog entries may add `updatedDate`; project entries may add `coverImage`; presentations also
require `event` and `location`. The authoritative schemas are in `src/content.config.ts`.

Collection pages support URL filters such as:

- `/blog/?year=2026`
- `/projects/?org=Trail%20%26%20Town%20Alliance`
- `/presentations/?event=Esri%20User%20Conference`
- `/blog/?tag=gis`

The resume is authored only in `src/content/resume/resume.md`.

## Newsletter and Kit configuration

`/newsletter.xml` is the prerendered RSS source of truth for Kit summary broadcasts. Only entries
with `notify: true` and `draft: false` are included, with a 10-item maximum. Kit broadcasts are
generated from the feed title, description, canonical link, and GUID rather than duplicated content
in the repository.

`/api/subscribe` expects these Cloudflare Worker variables:

- `KIT_API_KEY`
- `KIT_SUBSCRIBERS_URL` (optional; defaults to the Kit v4 subscribers endpoint)
- `KIT_TAG_ID` (optional)
- `KIT_FORM_ID` (optional)

For local development, copy `.env.example` to `.env` and fill in only the values you need. The
deployed Worker should receive the runtime values as Cloudflare secrets, not environment files.

Run `tools/sync-kit-broadcasts.mjs` with `npm run sync:kit-broadcasts`. The script accepts
`KIT_API_KEY`, `KIT_BROADCASTS_URL`, `NEWSLETTER_FEED_URL`, `KIT_TAG_ID`,
`KIT_TEST_TAG_ID`, `KIT_EMAIL_TEMPLATE_ID`, `KIT_FROM_EMAIL`, `KIT_SCHEDULE_DELAY_MINUTES`, `DRAFT_ONLY`,
`DRY_RUN`, `SKIP_DEDUP`, `ONLY_GUID`, `ONLY_URL`, and `LIMIT`. Test deliveries should use
`KIT_TEST_TAG_ID`; it overrides `KIT_TAG_ID`, adds `[TEST] ` to subjects, marks broadcasts
private, and prefixes descriptions with `test:`. Local runs load optional values from `.env`;
GitHub Actions uses repository secrets and variables directly.

The VS Code task **tools: Kit broadcast sync** exposes test/dev flags. It reads
`KIT_API_KEY`, `NEWSLETTER_FEED_URL`, and `KIT_BROADCASTS_URL` from the process environment, not
task input prompts. `.github/workflows/kit-broadcast.yml` runs a morning sync and supports manual
dry runs through `workflow_dispatch`.

## Spotify configuration

`/listens` expects these Worker variables:

- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `SPOTIFY_REFRESH_TOKEN`

The required Spotify scopes are:

- `user-read-recently-played`
- `user-read-currently-playing`
- `user-library-read`

For local Worker-style development, put the variables in ignored `.dev.vars`. Do not commit
credentials, `.env`, or `.dev.vars`.

If a new refresh token is needed, place `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and optionally
`SPOTIFY_REDIRECT_URI` in an ignored `.env`, ensure the redirect URI is registered in Spotify, and
run:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\get_spotify_refresh_token.ps1
```

Spotify responses are normalized server-side. The catalog cache is 10 minutes; observed listening
history is merged, deduplicated, and cached for seven days. Missing or failed credentials produce
an explicit unavailable state rather than exposing an error to the client bundle.

## Goodreads configuration

`/reads` is generated from `src/data/reads.json`. The CI deployment workflow runs
`npm run sync:reads` before `npm run build`, refreshing the file from the currently-reading and
featured bookshelf sections of the public Goodreads profile. The public Goodreads user ID and
profile URL are defined once in `src/config/site.ts`. Goodreads retired its RSS feeds, so the
public profile is used instead.

Run a refresh locally with:

```powershell
npm run sync:reads
```

If Goodreads cannot be reached, an existing valid `reads.json` is retained so builds can continue
using the last synchronized data.

## Owner analytics bypass

The `/analytics` dashboard is public and reads aggregate pageviews and outbound-link rollups from
the `ANALYTICS_DB` D1 database.

Configure `ADMIN_ANALYTICS_TOKEN` as a Cloudflare Worker secret. To visit the site without
creating first-party D1 pageview or outbound-click records:

1. Start from `https://carterhughes.dev/?admin_token=<the-secret-value>`.
2. The middleware validates the token, sets an `HttpOnly; Secure; SameSite=Lax` cookie named
   `cf_admin_bypass`, and immediately redirects to the clean `/` URL.
3. Keep the cookie for up to 30 days. It applies to the whole site and suppresses owner pageviews
   and outbound clicks, not only visits to `/analytics`.

You can start the bypass on any public route, but `/` is the simplest entry point. The query
parameter is removed during the redirect and should not be saved or shared.

The bypass is also available for API or automation calls by sending
`X-Admin-Bypass: <the-secret-value>`. Wrong tokens fail with `403`. Never paste the token into
committed source, screenshots, issue text, or logs. Rotate the Cloudflare secret and clear
`cf_admin_bypass` to revoke an existing browser bypass.

The bypass applies to origin/D1 tracking. Cloudflare Web Analytics is a separate edge/beacon
measurement system, so browser-beacon data may not retroactively honor this Worker cookie. The
token must never be committed to source or placed in an example URL, screenshot, issue, or log.

## Deploy to Cloudflare

The workflow in `.github/workflows/deploy.yml` runs on pushes to `main`, supports manual runs, and
rebuilds weekly at 1:00 AM America/New_York. It installs dependencies with `npm ci`, refreshes
Goodreads with `npm run sync:reads`, runs `npm run build`, and deploys the Worker with
`cloudflare/wrangler-action`.

Configure these GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN` — API token with Worker edit access
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account that owns the Worker

Configure runtime Worker secrets in Cloudflare rather than GitHub Actions. They are required at
runtime, not during the build:

- `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` for `/listens`.
- `KIT_API_KEY`, plus optional `KIT_SUBSCRIBERS_URL`, `KIT_TAG_ID`, and `KIT_FORM_ID`, for the
  newsletter subscription endpoint.
- `ADMIN_ANALYTICS_TOKEN` for owner-only site-wide analytics bypass. Generate a separate
  high-entropy value and store it only as a Worker secret.

The `LINK_CLICKS` KV binding in `wrangler.jsonc` stores total and daily counts for tracked
No KV binding is used for tracked links; `/go/<slug>` counts are stored in the
`ANALYTICS_DB` D1 database. After the first deployment:

1. Verify the generated `workers.dev` URL, including `/listens`.
2. Attach `carterhughes.dev` as a Worker custom domain.
3. Review the active Cloudflare zone and existing DNS records before changing routes.

## Theme and content conventions

- Brand colors and font families are defined once in `src/styles/tokens.css`.
- Theme preference is persisted as `theme` in `localStorage`; system preference is the fallback.
- Site identity and social links are defined in `src/config/site.ts`.
- Images in the public image folder need descriptive alt text.
- Content is excluded from published routes while `draft: true`.
- The print stylesheet hides site chrome and forces a US Letter white/dark resume.
