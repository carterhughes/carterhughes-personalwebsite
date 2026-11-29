# Implementation Plan

## Status

The prototype has been promoted to a working personal site and Cloudflare Worker deployment.
This plan records the shipped architecture and the intended next phases. See `AGENTS.md` for
binding implementation rules.

## Phase 1 — Foundation (complete)

- Scaffold Astro with strict TypeScript, MDX support, Tailwind CSS, RSS, and the Cloudflare
  adapter.
- Establish the production build, Node.js 24 configuration, Wrangler configuration, and
  GitHub Actions deployment.
- Define the shared typography, color tokens, responsive shell, navigation, social footer,
  persisted themes, and pre-paint theme initialization.
- Add canonical, Open Graph, Twitter, icon, and RSS metadata.

## Phase 2 — Authored Content (complete)

- Define blog, portfolio, presentation, and resume content collections with Zod validation.
- Add static blog, portfolio, and presentation listing/detail routes with draft exclusion.
- Add RSS generation from published blog entries.
- Make the resume a Git-backed Markdown source of truth with print/PDF behavior.
- Add shared date formatting, reading-time calculation, tags, external resource links, and
  featured badges.

## Phase 3 — Collection Experience (complete)

- Add URL-addressable filters for featured status, tags, years, roles, events, and locations.
- Add client-side title search and pagination for presentations.
- Add accessible result counts, empty states, mobile filter expansion, and tag search/expansion.
- Establish shared `CollectionFilters` and `CollectionSummaryCard` components.
- Preserve responsive detail-page ordering so mobile readers reach prose before supporting links.

## Phase 4 — Home and Community (complete)

- Build a bespoke homepage with a professional hero and selected recent work.
- Add project, writing, and presentation calls to action.
- Add community-focused content for personal life, Atlas and Esri, Trail & Town Alliance
  volunteering, and HF Trails.
- Replace prototype placeholders with the local portrait, personal, and volunteer images while
  preserving accessible fallbacks.

## Phase 5 — Spotify Podcasts (complete)

- Render `/listens` on the Cloudflare Worker while keeping all content routes static.
- Request current podcast playback, recent episode history, and saved shows from Spotify.
- Keep all Spotify credentials server-side.
- Add a 10-minute catalog cache and seven-day observed listening-history cache using
  Cloudflare Cache API.
- Preserve explicit configured, unavailable, idle, recent, and saved-show UI states.
- Add the PowerShell helper for obtaining a Spotify refresh token.

## Phase 6 — Content and Maintenance (ongoing)

- Publish new Markdown/MDX entries through the existing collection schemas.
- Keep dates, external links, tags, featured status, and `draft` values current.
- Keep resume front matter and professional history synchronized with authored site content.
- Update profile URLs centrally in `src/config/site.ts`.
- Review homepage featured choices whenever the published body of work changes.
- Recheck Spotify scopes and Worker secrets when the integration is changed or tokens expire.

## Phase 7 — Future Work (only when explicitly prioritized)

- Expand automated test coverage around collection filtering, URL initialization, and critical
  page contracts.
- Improve long-form presentation media when slides or recordings are available.
- Add stateful features such as counters, reactions, comments, or a guestbook only after defining
  privacy, persistence, and operational requirements. A database or Supabase is not part of the
  current architecture.
- Consider build-time social images, more content discovery, or additional collections after the
  content volume or user need justifies the added maintenance.
