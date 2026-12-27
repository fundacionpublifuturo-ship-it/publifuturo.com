import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.publifuturo.com',
  trailingSlash: 'ignore',
  // Scripts siempre en archivo: el portal usa una política que prohíbe scripts dentro del HTML.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap({ filter: (u) => !/\/admin\//.test(u) })],
});
