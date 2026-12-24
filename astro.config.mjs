import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.publifuturo.com',
  trailingSlash: 'ignore',
  // Los textos legales entran al sitemap cuando dejen de ser borrador.
  integrations: [sitemap({ filter: (u) => !u.includes('/legal/') })],
});
