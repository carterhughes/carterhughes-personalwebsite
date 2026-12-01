import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://carterhughes.dev',
  output: 'server',
  session: false,
  adapter: cloudflare(),
  redirects: {
    '/portfolio': {
      status: 301,
      destination: '/projects',
    },
    '/portfolio/[slug]': {
      status: 301,
      destination: '/projects/[slug]',
    },
  },
  integrations: [mdx()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
    },
  },
});
