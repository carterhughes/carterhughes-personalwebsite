# AGENTS.md — carterhughes.dev

This file defines the architecture, conventions, design system, and boundaries for Carter Hughes's personal website (`https://carterhughes.dev`). All AI coding assistants (GitHub Copilot, Cline) must follow these rules.

---

## 1. Project Identity & Purpose

- **Owner:** Carter Hughes — Principal Data Engineer & Spatial Data Architect (Montgomery Parks / M-NCPPC), Penn State MSDS graduate student, Chair of the Trail & Town Alliance of Harpers Ferry & Bolivar, and dog owner (Atlas & Esri, two black-and-white dogs).
- **Tone & Aesthetic:** Clean, grounded, personal yet professional. Inspired by parks, trails, spatial data, and Harpers Ferry, WV. Avoid flashy animations, heavy JavaScript bundles, or corporate boilerplate.

---

## 2. Tech Stack & Architectural Constraints

- **Framework:** Astro (latest stable) with TypeScript in `strict` mode.
- **Styling:** Tailwind CSS paired with semantic CSS custom properties in `src/styles/tokens.css`.
- **Hosting & Runtime:** Cloudflare Pages / Workers via `@astrojs/cloudflare`.
  - Default all content pages (`index`, `blog`, `portfolio`, `presentations`, `resume`) to static pre-rendering (`export const prerender = true`).
  - Only dynamic endpoints/pages (`/listens` or `/api/podcasts.json`) should execute server-side on Cloudflare.
- **Database Policy (CRITICAL):**
  - **DO NOT install, configure, or scaffold Supabase** in v1.
  - All core written content lives in Git-backed Markdown/MDX files via Astro Content Collections (`src/content/`).
  - Only introduce Supabase in a future phase if stateful user interactions (e.g., view counters, guestbook) are explicitly requested.

---

## 3. Shared Design Tokens & Theme Rules

- **Single Source of Truth:** All colors and font families MUST be defined in `src/styles/tokens.css` and referenced via CSS variables (`var(--...)`) or mapped Tailwind theme tokens. Never hardcode hex codes inside individual `.astro` components.
- **Color Palette:**
  - **Light Mode (`:root`):** Soft off-white page background (`#f7f8f6`), crisp white card surfaces (`#ffffff`), dark forest-charcoal text (`#1a211d`).
  - **Dark Mode (`:root[data-theme="dark"]`):** Warm light-black page background (`#141715`), elevated charcoal surfaces (`#1c201e`), soft off-white text (`#eef2ef`).
  - **Primary Accent (Tree/Canopy Green):** `#2b593f` (light) / `#5ca479` (dark).
  - **Secondary Accent (Water/Sky Blue):** `#25639a` (light) / `#63b3ed` (dark) — used for links, interactive hover states, and secondary badges.
- **Typography:**
  - Display headings: `Plus Jakarta Sans` (`--font-display`)
  - Body copy: `Inter` (`--font-sans`)
  - Code / technical metadata: `JetBrains Mono` (`--font-mono`)
- **Theme Switcher:**
  - Must persist selection in `localStorage` under key `theme` (`"light"` or `"dark"`), defaulting to `window.matchMedia('(prefers-color-scheme: dark)')`.
  - Include a synchronous inline `<script is:inline>` in `BaseLayout.astro` `<head>` to set `data-theme` before first paint to prevent FOUC.

---

## 4. Directory Structure & Content Collections

```text
src/
├── components/
│   ├── Header.astro          # Minimalist nav + Light/Dark toggle
│   ├── Footer.astro          # Social links (LinkedIn, Facebook, Instagram, YouTube) + RSS
│   ├── Hero.astro            # Home portrait + professional/personal intro
│   ├── CommunityCard.astro   # Off-the-trail spotlight (Trail & Town Alliance, Atlas & Esri)
│   └── ...
├── config/
│   └── site.ts               # Site title, domain, and social profile URLs
├── content/
│   ├── blog/                 # Markdown/MDX blog posts
│   ├── portfolio/            # Individual Markdown project case studies
│   ├── presentations/        # Markdown talk entries with slides/video URLs
│   └── resume/               # Single resume.md source of truth
├── layouts/
│   └── BaseLayout.astro      # HTML shell, SEO meta, font imports, theme init
├── lib/
│   └── spotify.ts            # Spotify OAuth refresh & podcast API helpers
├── pages/
│   ├── index.astro           # Custom component-driven Home page
│   ├── blog/
│   ├── portfolio/
│   ├── presentations.astro
│   ├── resume.astro
│   └── listens.astro
├── styles/
│   ├── tokens.css            # Shared color and font variables
│   ├── global.css            # Base styles & Tailwind imports
│   └── print.css             # @media print rules for Resume PDF export
└── content.config.ts         # Zod schemas for all Content Collections
```

### Content Collection Schemas (`src/content.config.ts`)

- **`blog`:** `title` (string), `description` (string), `pubDate` (date), `updatedDate` (optional date), `tags` (string[]), `draft` (boolean, default `false`).
- **`portfolio`:** `title` (string), `description` (string), `date` (date), `role` (string), `featured` (boolean, default `false`), `tags` (string[]), `liveUrl` (optional URL), `repoUrl` (optional URL), `coverImage` (optional image).
- **`presentations`:** `title` (string), `event` (string), `date` (date), `location` (string), `slidesUrl` (optional URL), `videoUrl` (optional URL), `tags` (string[]).
- **`resume`:** `name` (string), `title` (string), `location` (string), `email` (string), `website` (URL), `linkedin` (URL), `github` (URL).

---

## 5. Feature-Specific Implementation Rules

### Home Page (`/`)

- May use bespoke Astro components rather than raw Markdown for visual polish.
- Must tastefully display Carter's portrait photo, core professional focus (spatial data engineering, lakehouses, GIS), and personal highlights (Harpers Ferry trail stewardship with Trail & Town Alliance, and daily walks with black-and-white dogs **Atlas** and **Esri**).

### Resume & PDF Export (`/resume`)

- Content is authored exclusively in `src/content/resume/resume.md`.
- Include a "Download / Print PDF" button that triggers `window.print()`.
- Maintain `src/styles/print.css` with `@media print` rules that:
  - Hide `<header>`, `<footer>`, theme toggles, and action buttons (`.no-print`).
  - Force pure white background (`#ffffff`) and dark ink (`#111111`) regardless of active dark mode.
  - Set `@page { size: letter; margin: 0.5in; }` and avoid awkward page breaks inside list items or headings (`break-after: avoid`).

### Podcast Listens (`/listens`)

- Features **podcast episodes and subscribed shows** via the Spotify Web API (not music tracks).
- Must pass `additional_types=episode` when calling `/v1/me/player/currently-playing` and `/v1/me/player/recently-played`.
- Also fetch `/v1/me/shows?limit=12` to display saved/subscribed podcasts alongside recent episodes.
- Cache Spotify API responses using Cloudflare's Cache API (`caches.default`) for at least 5–10 minutes to prevent rate-limiting.
- Never expose `SPOTIFY_CLIENT_SECRET` or `SPOTIFY_REFRESH_TOKEN` to client-side bundles.

### Social Links

- Include clean, accessible icon links in the Footer (and Home/About where appropriate) for:
  - **LinkedIn:** `https://www.linkedin.com/in/carterhughes`
  - **Facebook**, **Instagram**, and **YouTube** (read URLs from `src/config/site.ts` so placeholder handles can be updated in one place).

---

## 6. Coding & Quality Standards

- **Accessibility:** Semantic HTML5 landmarks (`<header>`, `<main>`, `<nav>`, `<article>`, `<footer>`), descriptive `alt` text on all photos (including portrait and podcast artwork), and WCAG AA contrast ratios in both light and dark modes.
- **No Unnecessary Client JS:** Prefer zero-JS Astro components; use minimal vanilla `<script>` tags only for the theme toggle, print trigger, or lightweight client filtering.
- **Verification:** Before finishing any task, ensure `npm run build` (and `astro check`) passes with zero TypeScript or schema errors.
