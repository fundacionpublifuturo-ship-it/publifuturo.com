import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.publifuturo.com',
  trailingSlash: 'ignore',
  // Scripts siempre en archivo: el portal usa una política que prohíbe scripts dentro del HTML.
  vite: { build: { assetsInlineLimit: 0 } },
  // Los textos legales entran al sitemap cuando dejen de ser borrador.
  integrations: [sitemap({ filter: (u) => !/\/(legal|admin)\//.test(u) })],
});
