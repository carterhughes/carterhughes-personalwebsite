---
name: astro-cloudflare-deploy
description: Build, validate, and review deployment of this Astro site to Cloudflare Workers. Load when editing astro.config.mjs, wrangler.jsonc, SSR routes, runtime secrets, Spotify Worker code, or .github/workflows/deploy.yml.
---

## Workflow

1. Keep `astro.config.mjs` on `output: 'server'` with the `@astrojs/cloudflare` adapter.
2. Preserve static prerendering for content and marketing pages. Only introduce server rendering
   for a verified dynamic requirement; `/listens` is the current dynamic page.
3. Review runtime bindings and settings in `wrangler.jsonc`. The current configuration declares no
   KV, D1, R2, or other bindings and does not enable `nodejs_compat`.
4. Keep Worker environment values typed in `src/env.d.ts`. Spotify credentials must remain
   server-only Worker secrets and must never be imported into browser code.
5. Run `npm run build`. This runs both `astro check` and `astro build`.
6. For deployment changes, also inspect `.github/workflows/deploy.yml`. It installs with
   `npm ci`, runs `npm run build`, and deploys `main` with `cloudflare/wrangler-action@v4`.
7. Do not assume Cloudflare Pages. This repository deploys a generated Astro Worker with Wrangler.
8. Do not add or enable bindings, compatibility flags, or secrets without an explicit feature
   requirement and matching runtime typing.

