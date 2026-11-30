# Repository Instructions

Follow the complete project guidance in [AGENTS.md](../AGENTS.md). It is the source of truth for
this Astro site's architecture, content collections, design system, runtime boundaries, and
validation requirements.

Repository-specific requirements:

- Use npm and `package-lock.json`; install with `npm ci`.
- The site uses strict TypeScript, Astro Content Layer collections, `@astrojs/cloudflare`, and
  server output. Keep content routes prerendered; `/listens` is the only dynamic page.
- Add official Astro integrations through npm and `astro add`.
- Keep Spotify secrets server-only and typed in `src/env.d.ts`. Do not assume configured Cloudflare
  KV, D1, R2, or other bindings.
- Run `npm run build` after code or content changes. This runs `astro check` and `astro build`.
- Deployment is to Cloudflare Workers through `wrangler.jsonc` and
  `.github/workflows/deploy.yml`, not Cloudflare Pages.

