# AGENTS.md — carterhughes.dev

This file defines the architecture, conventions, design system, and boundaries for Carter
Hughes's personal website (`https://carterhughes.dev`). Follow these rules in this repository.

## 1. Project Identity and Purpose

- **Owner:** Carter Hughes — Principal Data Engineer and Spatial Data Architect at Montgomery
  Parks / M-NCPPC, Penn State MSDS graduate student, Chair of the Trail & Town Alliance of
  Harpers Ferry & Bolivar, and owner of two black-and-white dogs, Atlas and Esri.
- **Purpose:** Present Carter's professional work, technical writing, presentations, resume, and
  community involvement, plus a live view of podcast listening activity.
- **Tone:** Clean, grounded, personal, and professional. The site should evoke public lands,
  trails, maps, and Harpers Ferry without becoming rustic-themed or visually noisy.
- **Content principles:** Be specific, accessible, and technically credible. Prefer authored,
  maintainable content over corporate language, empty marketing copy, or heavy visual effects.

## 2. Technology and Runtime

- Use Astro with TypeScript in strict mode. The project extends `astro/tsconfigs/strict`.
- Use Tailwind CSS through `@tailwindcss/vite` alongside semantic CSS in
  `src/styles/global.css` and `src/styles/tokens.css`.
- Use Astro MDX support for authored content, although Markdown is currently the primary format.
- Deploy through `@astrojs/cloudflare` to a Cloudflare Worker with Wrangler.
- The Astro output mode is `server`. Individual content routes must explicitly opt into static
  prerendering.
- Keep `trailingSlash: 'always'` and `build.inlineStylesheets: 'always'`. The former prevents mixed
  canonical URL forms; the latter removes small route/global stylesheets from the critical
  render path.
- Prerender marketing and content routes plus the RSS, newsletter, search-index, and sitemap
  endpoints. Treat `/listens`, `/pets`, `/go/[slug]`, and request-time `/api/*` routes as
  server-rendered only when their current runtime behavior requires it.
- The subscription endpoint is the only public JSON mutation endpoint.
- Keep runtime secrets available only to the Worker. Never expose Spotify or Kit credentials in
  HTML, client scripts, imported client modules, or repository files.
- Do not introduce a database or Supabase into this website without an explicit request for a
  stateful feature. Project content may describe databases used by other projects; that is not
  an instruction to add them here.

## 3. Current Application Structure

```text
.
├── .github/workflows/deploy.yml
├── public/
│   ├── _headers
│   ├── _redirects
│   └── images/
├── src/
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── Hero.astro
│   │   ├── CommunityCard.astro
│   │   ├── SiteSearch.astro
│   │   ├── CollectionFilters.astro
│   │   ├── CollectionSummaryCard.astro
│   │   ├── ContentCard.astro
│   │   └── FeaturedBadge.astro
│   ├── config/site.ts
│   ├── content/
│   │   ├── blog/
│   │   ├── projects/
│   │   ├── presentations/
│   │   └── resume/
│   ├── layouts/BaseLayout.astro
│   ├── middleware.ts
│   ├── lib/
│   │   ├── collectionFilters.ts
│   │   ├── content.ts
│   │   ├── spotify.ts
│   │   ├── structuredData.ts
│   │   └── syncContentDetailOrder.ts
│   ├── pages/
│   │   ├── blog/
│   │   ├── projects/
│   │   ├── presentations/
│   │   ├── index.astro
│   │   ├── listens.astro
│   │   ├── newsletter.xml.ts
│   │   ├── resume.astro
│   │   ├── rss.xml.ts
│   │   └── api/subscribe.ts
│   └── styles/
│       ├── tokens.css
│       ├── global.css
│       ├── content-detail.css
│       └── print.css
├── tools/
│   ├── get_spotify_refresh_token.ps1
│   ├── generate-og-image.mjs
│   └── optimize-site-images.mjs
├── astro.config.mjs
├── package.json
└── wrangler.jsonc
```

Prefer shared components and helpers over copying collection-page logic. Reuse `@/*` imports,
shared design tokens, `CollectionFilters`, `CollectionSummaryCard`, `ContentCard`, and the detail
page patterns already established in the repository.

### External web-quality skills

- The `accessibility`, `best-practices`, `core-web-vitals`, `performance`, `seo`, and
  `web-quality-audit` skills are installed from `addyosmani/web-quality-skills` and pinned in
  `skills-lock.json`. Treat their installed `SKILL.md` files as upstream-managed source; do not
  edit or duplicate their guidance in project-specific skills.
- These skills live in the universal project directory `.agents/skills/`, which is the
  shared project skill source for both GitHub Copilot and Cline. Do not rely on
  `.claude/skills/` links or agent-specific copies for project skill discovery.
- Use `web-quality-audit` for a broad site audit, `seo` for search visibility and crawl/index work,
  `core-web-vitals` or `performance` for measured speed and page-experience work, `accessibility`
  for WCAG review, and `best-practices` for compatibility, security, and code-quality review.
- Follow these skills' evidence-led workflows before making web-quality claims. Prefer rendered-page
  measurements and focused browser/Lighthouse results when available; label source-only findings
  as hypotheses and keep field-data verification separate from local lab results.
- Use `design-taste-frontend` in audit-first, non-destructive mode before redesign or visual/CSS
  proposals. Existing light/dark theme tokens, Source Serif 4/Public Sans/IBM Plex Mono typography,
  the Harpers Ferry river-confluence logo, photography, routes, navigation, and content structure
  take precedence over its starter palettes or generic presentation. Keep WCAG 2.2 AA contrast,
  `.sr-only` link context, existing metadata hierarchy, and the configured motion/density
  constraints; do not introduce third-party font or CDN bloat.
- Keep local project rules in this file and the Astro/newsletter skills narrowly focused on this
  repository's architecture, content, deployment, and safety boundaries. Do not copy external
  skill guidance into `AGENTS.md`.
- Restore tracked skills with `npx skills install --frozen-lockfile`. Update them intentionally
  with the skills CLI rather than hand-editing installed upstream files.

### Local accessibility audit routing

- Use `.agents/skills/accessibility/` for WCAG 2.2 AA patterns and manual checks.
- Use `.agents/skills/a11y-audit-runner/` for the repository's local two-pass audit protocol.
- Use `.agents/skills/astro-content-collections/` when findings involve content frontmatter or
  collection schemas.
- Use Playwright MCP only for interactive state verification; the `playwright` MCP server is
  configured locally alongside the existing Astro and Cloudflare MCP servers.
- The Playwright config uses 12 workers by default. Set `A11Y_WORKERS` to tune concurrency for the
  machine; do not report faster benchmark settings as a conformance or coverage change.
- Use narrow rendered checks during route or component iteration:
  - For one route, run `npm run audit:a11y:web:narrow -- --grep="/privacy/"`, replacing the route
    fragment as needed.
  - Narrow checks must cover the affected route, the relevant light/dark themes, and the
    desktop, tablet, mobile, 320px, and 400%-equivalent viewports where that viewport applies.
  - The narrow script rebuilds the site before Playwright, so use it for fast route feedback rather
    than as a substitute for the complete sitemap audit.
- Run `npm run audit:a11y` for the complete static and rendered audit. This is mandatory before
  merging a branch into `main` and should include every sitemap route plus `/search/`, with
  0 source findings and 0 rendered violations as the required local gate.
- Keep generated reports in `artifacts/a11y/`, which is ignored by Git.
- Triage source findings from `source-findings.json` and rendered findings from the
  `axe-*.json` reports. Cite a source file and line or DOM selector plus axe rule ID in remediation
  work. Re-run verification after fixes.
- Before the pre-merge full audit, rerun `npm run build` separately only when the audit runner's
  successful build-and-review-date flow is not being used. Do not report a full pass if only a
  narrow route subset ran.
- Shared layout, header, footer, navigation, theme, filter, form, image, or media changes can affect
  many routes. Start with the directly affected page for iteration, but complete the full
  sitemap/site-wide audit before merge even when the narrow checks pass.
- Do not route a contrast result to a human unless it is genuinely nondeterminable after the
  Playwright computed-style contrast check. If a manual item remains, report exact route,
  viewport/theme, target, rule, and step-by-step manual procedure; never add an unexplained
  blanket "manual review" status.

## 4. Content Collections

All authored content lives under `src/content/` and is validated by
`src/content.config.ts`.

Shared fields for blog, project, and presentation entries:

- `title`: string
- `description`: string
- `date`: coerced date
- `role`: string
- `org`: string
- `links`: array of `{ label, url }`, defaulting to `[]`
- `tags`: string array, defaulting to `[]`
- `draft`: boolean, defaulting to `false`
- `featured`: boolean, defaulting to `false`
- `notify`: boolean, defaulting to `false`

Collection-specific fields:

- **Blog:** optional `updatedDate`
- **Projects:** optional optimized `coverImage`
- **Presentations:** required `event` and `location`
- **Resume:** `name`, `title`, `location`, `email`, `website`, `linkedin`, and `github`

Do not invent alternate field names such as `pubDate`, `liveUrl`, `repoUrl`, `slidesUrl`, or
`videoUrl`. Use the shared `links` array for external actions.

Entry filenames become route IDs. Keep IDs stable after publication so links, bookmarks, and RSS
items do not break. Filter drafts consistently with `getCollection(..., ({ data }) => !data.draft)`.

## 5. Design Tokens and Visual System

- Treat `src/styles/tokens.css` as the single source of truth for colors and font families.
- Do not hardcode brand colors in components. Use `var(--...)` or Tailwind tokens mapped to these
  variables. Print-specific white and ink values belong only in `print.css`.
- Current light colors: off-white `#f7f8f6`, white surfaces, forest-charcoal text, canopy-green
  primary accents, and water-blue secondary accents.
- Current dark colors: warm near-black `#141715`, elevated charcoal surfaces, soft off-white
  text, muted green primary accents, and sky-blue secondary accents.
- Fonts:
  - Headings: Source Serif 4 (`--font-display`)
  - Body: Public Sans (`--font-sans`)
  - Technical metadata: IBM Plex Mono (`--font-mono`)
- Preserve responsive layouts and the compact mobile presentation used by headers, cards,
  collection controls, and detail pages.
- Avoid decorative animation and unnecessary client JavaScript. The small approved browser-side
  interactions are:
  - theme persistence and the mobile navigation;
  - collection filters, pagination, and expandable tags;
  - detail-page resource ordering for mobile;
  - resume print and collapsed resume sections.

## 6. Shared Layout and Theme Behavior

- `BaseLayout.astro` owns the document shell, Google font loading, canonical/OG/Twitter metadata,
  RSS discovery, skip link, theme initialization, and global styles.
- Keep the Google Fonts stylesheet non-blocking. The layout loads it with a preload plus inline
  activation and retains a `<noscript>` stylesheet fallback; do not regress it to a render-blocking
  stylesheet link.
- The synchronous inline head script must read `localStorage["theme"]`, accept only `"light"` or
  `"dark"`, and otherwise follow `prefers-color-scheme` to prevent a first-paint theme flash.
- Theme controls update `data-theme` on `<html>` and persist the selection under the `theme` key.
- Site identity, domain, email, and social URLs belong in `src/config/site.ts`. Do not duplicate
  profile URLs inside components.
- Keep semantic landmarks and accessible labels in `Header.astro` and `Footer.astro`. Navigation
  must have a usable desktop and mobile presentation.
- Keep personal pages grouped under the `Personal` dropdown, after `Resume`, in both desktop and
  mobile navigation. Add future personal pages inside that dropdown rather than adding more
  top-level links.

## 7. Page and Component Rules

### Home page

- Keep `/` component-driven and statically prerendered.
- `Hero.astro` introduces Carter's spatial-data work and Harpers Ferry context.
- The "Latest work" section combines the latest writing, selected project, and latest
  presentation.
- `CommunityCard.astro` presents personal life with Atlas and Esri and Carter's Trail & Town
  Alliance / HF Trails work. Keep its two-column visual structure responsive and its image
  fallbacks accessible.

### Blog, projects, and presentations

- Collection indexes sort newest first and exclude drafts.
- All collection indexes use URL-addressable filters and `CollectionFilters` for their controls.
- Featured filters, year filters, and tag filters are shared behavior. Projects also filter by
  role; presentations also support title search, event, location, and pagination.
- Tag matching currently uses OR semantics. Preserve that behavior unless the UX is deliberately
  redesigned and documented.
- Use `CollectionSummaryCard` for index summaries and `FeaturedBadge` for featured entries.
- Detail routes use `render()`, shared `content-detail.css`, tags, and labeled external links.
- On mobile, place the prose before supporting tags and links via
  `syncContentDetailOrder.ts`; preserve the content's accessible reading order and heading structure.
- `/newsletter.xml` includes only non-draft entries with `notify: true`, newest first, capped at 10
  items. Each item has a stable absolute URL/GUID, title, description, publication date, and tags.

### Newsletter subscriptions

- `SubscribeForm.astro` submits JSON to `/api/subscribe`; Kit API credentials and tag/form targeting
  remain server-side.
- `KIT_API_KEY` is a Worker secret. `KIT_SUBSCRIBERS_URL`, `KIT_TAG_ID`, and `KIT_FORM_ID` may be
  configured separately and must never be hardcoded in public source.
- Keep explicit unavailable and failure states. Never present Kit failures as successful
  subscriptions or expose provider responses to the browser.

### Resume

- `src/content/resume/resume.md` remains the single authored resume source. The page header uses
  the collection metadata; the body is rendered from the Markdown.
- Keep the print trigger, collapsed earlier-experience history, and collapsed volunteer
  responsibilities for on-screen reading.
- `print.css` must reveal collapsed content, hide global navigation/actions, force white paper and
  dark ink, use US Letter with a `0.5in` margin, and avoid splitting key headings or list items.

### Spotify listens

- `/listens` supports podcast episodes and saved shows only, not music tracks.
- Always include `additional_types=episode` when requesting currently playing and recently played
  data.
- Read current playback plus `/me/shows?limit=12`, normalize untrusted Spotify responses, and
  retain the unavailable/idle states in the UI.
- Keep the short catalog cache at 10 minutes and the merged observed-history cache at seven days.
  History is deduplicated by episode ID and limited to 20 stored / 8 displayed entries.
- Do not silently consume Spotify errors as empty successful data. Log the failure and return an
  explicit unavailable state.

### Public analytics dashboard

- `/analytics` is public and indexable. Keep its title and subtitle in the established collection
  page pattern; do not add an owner-only or private-page frame around the public dashboard.
- The dashboard and `/api/analytics/summary` must read raw D1 rollups. Never fabricate, scale,
  distribute, or renormalize pageviews, visits, or outbound clicks to make KPI and chart totals
  agree. If source data or range logic is wrong, fix the source row/window calculation rather than
  inventing a match.
- Compute `7d`, `30d`, `90d`, and `all` as inclusive UTC ranges. A 7-day window contains seven
  dates from the cutoff through today, including today; do not use an exclusive 7-day cutoff.
  Exclude the 2026-11-01 seed row from rendered historical data.
- Daily chart values must sum to the selected-window KPI values. Raw first-party rows, normalized
  Cloudflare Web Analytics rows, and KV migrated outbound rows are separate sources; do not merge
  incompatible totals or label one source with another source's units.
- `visits` are not guaranteed to be fewer than `pageviews` at every row. Do not clamp or
  redistribute a visit count to satisfy that appearance; explain source definitions and fix the
  underlying rollup or snapshot first.
- Outbound leaderboards use exact destination URLs and real daily `outbound_click_daily` rows.
  Chart labels may show domains or `/relative-path` names, but table rows retain the full URL.
  Tooltips must show the full label and exact count.
- Top-page data is separate from the total pageview KPI. For `7d`, query first-party path rollups.
  For `30d` and `all`, use the corresponding Cloudflare/authoritative path snapshot only when one
  is available; preserve explicitly unattributed pageviews as an "Unattributed" category instead
  of dropping them.
- Use D3 or semantic SVG with color and text contrast in both themes. Pageview, visit, and outbound
  colors must remain distinguishable; in combined charts, outbound clicks use a separate right
  axis when their magnitude differs substantially from pageviews/visits.
- Add a legend to the daily chart and use a pretty, viewport-bounded, keyboard-visible tooltip.
  Chart labels and bar labels are interactive too, not only SVG marks.
- Truncate or wrap long labels without losing the full label in accessible text and native/custom
  tooltip content. Keep a stable label gutter so labels do not overlap chart bars.
- On mobile, show only the first and last labels on the daily x-axis. Format dates as
  `YYYY-M-D`, and use compact tick density without sideways chart squeezing or horizontal overflow.

## 8. Digital Accessibility (WCAG 2.2 AA)

### Link names

- Keep visible calls to action concise, for example `Read post →`, `View project →`,
  `View presentation →`, and `All writing →`.
- Give repeated concise links unique accessible names by appending target-specific context in a
  `<span class="sr-only">` inside the `<a>` element. Do not replace visible copy or use an
  `aria-label` to override it when visually hidden text can express the same label.
- Keep the shared `.sr-only` utility in `src/styles/global.css` and use it for screen-reader-only
  link context and control labels.

### Landmarks and navigation

- Use semantic landmarks (`header`, `nav`, `main`, `article`, `aside`, `footer`) and preserve
  the `Skip to content` link in `src/layouts/BaseLayout.astro` with a valid target.
- When a page has multiple `<nav>` landmarks, give each a distinct `aria-label`, including nested
  menus. In `src/components/Header.astro`, identify primary navigation and the `Personal`
  sub-navigation separately.
- Preserve logical heading order and meaningful reading order across desktop and mobile
  layouts.

### Color and focus

- Define colors in `src/styles/tokens.css`; consume the tokens in `src/styles/global.css` and
  components rather than introducing hardcoded brand colors.
- Verify every foreground/background pairing in both light and dark themes. Normal text must meet
  at least 4.5:1, while large text and non-text UI boundaries/focus indicators must meet at least
  3:1 under WCAG 2.2 AA.
- Keep links, muted metadata, buttons, form controls, validation messages, and `:focus-visible`
  outlines visible and contrast-safe. Never remove focus indicators without an equivalent
  replacement.
- Respect `prefers-reduced-motion` and ensure focused elements are not obscured by authored
  overlays or sticky UI.

### Forms, search, and interactive controls

- Inputs in `SiteSearch.astro`, `SubscribeForm.astro`, `CollectionFilters.astro`, and
  `src/pages/search.astro` must have programmatic `<label>` associations, keyboard-operable
  controls, and clear `:focus-visible` treatment.
- Expose dynamic status and errors with `role="status"`, `role="alert"`, or an appropriate
  `aria-live` region. Set `aria-invalid` and associate explanatory error text when validation
  fails.
- Toggle buttons must expose their current state with `aria-pressed` when applicable. Menus,
  dropdowns, and expandable content must remain keyboard operable and must return focus safely
  when closed.
- Client-side filter result counts must remain announced through accessible live regions. URL
  filters must initialize controls and clear the default featured-only state when a deep link is
  supplied.

### Images and media

- Informative images, including the headshot, volunteer and personal photos, and
  `src/data/pets.ts` entries, require meaningful `alt` text.
- Use explicit width/height or a stable aspect ratio for rendered images. Use `fetchpriority="high"`
  only for a measured or clearly above-the-fold LCP candidate; lazy-load below-the-fold images.
- Site-owned responsive photos use generated WebP candidates with a JPEG fallback and `sizes`
  values matching the rendered layout. Do not bypass the `<picture>` patterns in `Hero.astro` and
  `CommunityCard.astro` by adding the large source JPEG directly to another page.
- `tools/optimize-site-images.mjs` is the authored generator for the favicon and responsive
  headshot/personal/volunteer WebP variants. When the source images or target widths change, run
  `npm run images:optimize` and commit the generated files in `public/`.
- Keep the generated small `favicon-72.webp` for the displayed brand mark and optimized
  `public/favicon.png` for browser/icon fallback metadata.
- Decorative icons, including icons rendered by `src/components/SocialIcon.astro`, must use
  `alt=""` where an image is present and `aria-hidden="true"` for icon-only SVGs.

### Verification and audit scope

- Use a narrow route audit for active implementation iteration. Examples:
  - `npm run audit:a11y:web:narrow -- --grep="/privacy/"`
  - `npm run audit:a11y:web:narrow -- --grep="/pets/"`
  - Use a component name or route fragment only as a Playwright grep filter; do not modify the
    sitemap or disable route coverage to make a narrow run faster.
- Complete `npm run audit:a11y` before any merge or pull request to `main`. A merge gate requires
  the production build, static audit, full sitemap/rendered audit, 0 source findings, 0 rendered
  violations, and a review of manual items. A narrow pass alone is not merge verification.
- Use 320px and 360px/400%-equivalent viewports for reflow findings, plus desktop/tablet/mobile
  coverage. Emulate `prefers-reduced-motion` and exercise keyboard flows for search, filters,
  pet carousels, forms, theme controls, navigation, and YouTube alternatives where present.
- Test mobile and desktop behavior for navigation, filtering, pagination, tag expansion, detail
  ordering, searching, subscribing, and printing. Automated checks supplement, but do not
  replace, keyboard and semantic review.
- Audit and remediate only first-party routes, layouts, components, styles, and content in this
  repository. Explicitly ignore external websites and external map applications, including
  `hftrails.com`, Spotify, Goodreads, Kit, social platforms, third-party embeds, and outbound
  destinations when auditing or proposing accessibility fixes.
- Make surgical changes. Do not replace the content architecture or add dependencies without a
  concrete requirement.

## 9. Local Verification and Deployment

- Use Node.js 24 as declared in `.nvmrc`.
- Use npm: `package-lock.json` is the lockfile and the project does not support pnpm, Yarn, or Bun
  workflows.
- Install exactly the locked dependency graph with `npm ci`.
- Use `npm run dev` for Astro development and `npm run preview` for the local production build.
- There is no separate `typecheck` script. `npm run build` is the required validation command and
  runs `astro check && astro build`.
- `npm run build` runs `astro check` and `astro build`; it must pass with no TypeScript, Astro, or
  schema errors.
- Goodreads sync is a CI deployment step. `.github/workflows/deploy.yml` runs
  `npm run sync:reads` before `npm run build`; agent validation must use `npm run build` without
  triggering the network sync.
- For SEO-sensitive, routing, metadata, structured-data, sitemap, redirect, header, or image
  changes, inspect the production output rather than relying on the build exit code alone. Use the
  installed `web-quality-audit`, `seo`, `performance`/`core-web-vitals`, and `accessibility`
  skills according to the routing guidance above.
- Add official Astro integrations with npm and Astro's `astro add` command, for example
  `npm exec -- astro add @astrojs/cloudflare`; do not install official integrations with ad hoc
  package commands.
- Keep `tools/og-config.mjs` as the authored inputs for the default Open Graph image. When home
  hero copy, identity assets, or brand tokens change, update that config and run the
  `npm run og:generate` task. Commit the generated `public/og-default.png`; do not add image
  generation to deployment CI.
- Keep `tools/optimize-site-images.mjs` as the authored responsive identity-image pipeline. Run it
  with `npm run images:optimize` after changing its source photos, dimensions, formats, or
  compression settings. Do not move that generation into deployment CI.
- Expose project npm scripts and repository-developed command-line tools through
  `.vscode/tasks.json`. When adding or renaming an npm script or tool under `tools/`, add or update
  its VS Code task in the same change and keep the task's label/action aligned with the documented
  command.
- Inspect `wrangler.jsonc` before changing runtime behavior. It defines the Worker deployment,
  compatibility date, and `LINK_CLICKS` KV binding; `nodejs_compat` is not enabled. Avoid Node.js-only
  APIs in Worker code unless a deliberate compatibility change is made and validated.
- `public/_headers` controls static-asset responses, including the generated WebP/favicon cache
  policy and baseline browser security headers. `src/middleware.ts` applies the equivalent
  security-header set to Worker-served responses. Keep the two sets aligned when security policy
  changes; do not assume Worker middleware runs before static asset serving.
- The current CSP is intentionally limited to `base-uri`, `form-action`, and `object-src` because
  the site contains inline scripts and third-party resources. Do not add a full restrictive
  `script-src`, `style-src`, or `img-src` policy without a measured migration plan for those
  dependencies.
- The GitHub Actions workflow deploys `main` with Wrangler and requires
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- Spotify runtime values are `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and
  `SPOTIFY_REFRESH_TOKEN`. Store them in ignored `.dev.vars` locally and Cloudflare Worker
  secrets in production.
- `tools/get_spotify_refresh_token.ps1` reads client values from an ignored `.env`; its redirect
  URI must be registered in the Spotify application.

## 10. Agent MCP Setup and Newsletter Safety

Keep shared engineering and newsletter behavior in this file and `.agents/skills/`. Do not duplicate
behavioral instructions across client-specific MCP configuration.

GitHub Copilot in VS Code reads the current root `.mcp.json` format with a top-level `mcpServers`
key. `.vscode/mcp.json` is maintained as the legacy `servers` compatibility format.

Kit broadcast automation uses repository scripts and GitHub Actions rather than a committed MCP
provider. `/newsletter.xml` remains the source of truth. Publish an item, verify the generated
payload with `DRY_RUN=true`, then create a test broadcast or draft before any live send.

Keep `KIT_API_KEY`, subscriber tags, form IDs, template IDs, endpoint overrides, and feed selectors
out of committed source and task inputs. Store automation secrets and repository variables only in
their appropriate ignored local or GitHub Actions configuration.
