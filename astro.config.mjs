// Static Astro 7 build with React islands and Tailwind v4 (default shadcn/ui).
// Served by one Cloudflare Worker with static assets (wrangler.jsonc).
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { isPathEnabled } from './src/data/page-flags.ts';

export default defineConfig({
  site: 'https://chirag127.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    react(),
    sitemap({
      filter: page => {
        const pathname = new URL(page).pathname;
        return isPathEnabled(pathname);
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
