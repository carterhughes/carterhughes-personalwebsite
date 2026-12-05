# carterhughes.dev

Carter Hughes's personal website: a project archive, technical-writing library, presentation library,
printable resume, and live podcast listening page.

The production site is an Astro application deployed to a Cloudflare Worker. Authored content is
stored as Git-backed Markdown/MDX in `src/content/`; all content pages and RSS are prerendered.
The `/reads` page is prerendered from a Goodreads dataset refreshed during builds, while only
`/listens` renders on demand to retrieve current Spotify podcast data.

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
| `/reads` | Static | Currently reading and recently finished books |
| `/listens` | Server-rendered | Current podcast, recent episodes, and saved shows |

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

## Newsletter and Brevo configuration

`/newsletter.xml` is a prerendered RSS feed for Brevo RSS campaigns. Only entries with
`notify: true` and `draft: false` are included, with a 10-item maximum. Configure the RSS campaign,
template field mapping, target list, and schedule in Brevo's web UI; use a manual/draft campaign
first.

`/api/subscribe` expects these Cloudflare Worker secrets:

- `BREVO_API_KEY`
- `BREVO_LIST_ID`

For local development, copy `.env.example` to `.env` and fill in only the values you need. The
deployed Worker should receive the runtime values as Cloudflare secrets, not environment files.

For Brevo MCP in GitHub Copilot, set `BREVO_MCP_KEY` in the environment where VS Code starts. The
root `.mcp.json` references that variable, while `.vscode/mcp.json` remains as a compatibility
format that prompts for the key. Cline has a separate global `cline_mcp_settings.json`; add the
Brevo server there with `type: "streamableHttp"` and do not assume root MCP changes are inherited.
The key grants full Brevo account read/write access.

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

`/reads` is generated from `src/data/reads.json`. `npm run build` runs `npm run sync:reads` first
and refreshes the file from the public Goodreads `currently-reading` and `read` shelf RSS feeds.
Set these GitHub Actions secrets:

- `GOODREADS_USER_ID`
- `GOODREADS_RSS_KEY` (only when the Goodreads shelf feed requires a key)

For local synchronization, add the same values to an ignored `.env`, then run:

```powershell
node --env-file=.env .\tools\sync-goodreads.mjs
```

Without `GOODREADS_USER_ID`, the sync exits successfully and preserves the committed fallback
dataset. If Goodreads cannot be reached, an existing valid `reads.json` is retained so builds can
continue using the last synchronized data.

## Deploy to Cloudflare

The workflow in `.github/workflows/deploy.yml` runs on pushes to `main`, supports manual runs, and
rebuilds weekly at 1:00 AM America/New_York. It installs dependencies with `npm ci`, runs
`npm run build`, and deploys the Worker with `cloudflare/wrangler-action`.

Configure these GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN` — API token with Worker edit access
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account that owns the Worker
- `GOODREADS_USER_ID` — Goodreads user ID used during the static reads sync
- `GOODREADS_RSS_KEY` — optional key for Goodreads shelf RSS feeds

Configure runtime Worker secrets in Cloudflare rather than GitHub Actions. They are required at
runtime, not during the build:

- `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` for `/listens`.
- `BREVO_API_KEY` and `BREVO_LIST_ID` for the newsletter subscription endpoint.

The `LINK_CLICKS` KV binding in `wrangler.jsonc` stores total and daily counts for tracked
`/go/<slug>` links. After the first deployment:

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
