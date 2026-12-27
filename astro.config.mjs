import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://ascedency.pages.dev',
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.endsWith('/404/') &&
        !page.endsWith('/404') &&
        !page.endsWith('/accessibility/') &&
        !page.endsWith('/accessibility'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Three.js WebGL runtime is isolated in its own dynamically imported async chunk (~546 KB raw, ~135 KB gzip)
      chunkSizeWarningLimit: 600,
    },
  },
});
