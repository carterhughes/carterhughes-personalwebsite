import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://carterhughes.dev',
  output: 'server',
  trailingSlash: 'always',
  build: {
    inlineStylesheets: 'always',
  },
  session: false,
  adapter: cloudflare(),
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
