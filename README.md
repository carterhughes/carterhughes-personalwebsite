# carterhughes.dev

Astro site deployed to Cloudflare Workers, with static content and an on-demand podcast page.

## Development

Use Node.js 24 and run `npm ci`, then `npm run dev`. Run `npm run build` to check and build the site.

## Deploy from GitHub Actions

1. Create a Cloudflare API token using the **Edit Cloudflare Workers** template, scoped to the account that will host the site.
2. In GitHub, add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` under **Settings > Secrets and variables > Actions**. The account ID is available in the Cloudflare dashboard.
3. Commit and push the deployment configuration to `main`. The [deployment workflow](.github/workflows/deploy.yml) installs dependencies, runs the checks and build, and deploys `carterhughes-personalwebsite` to Cloudflare Workers. It also supports manual runs from the Actions tab on `main`. This does not require Cloudflare's GitHub integration.
4. After the first successful deployment, check the `workers.dev` URL, including `/listens`. In Cloudflare **Workers & Pages > carterhughes-personalwebsite > Settings > Domains & Routes**, add `carterhughes.dev` as a custom domain. The zone must be active in Cloudflare; review existing DNS records before attaching it.
5. In the Worker's **Settings > Variables & Secrets**, add `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` as runtime secrets and deploy those changes. These are not needed for the build and are not passed through GitHub Actions. Without them `/listens` shows an unavailable state. Check `/listens` after configuring them.

Pushes to `main` trigger deployments. For local Spotify development, put the same variables in an ignored `.dev.vars` file. Do not commit credentials.
