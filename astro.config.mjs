import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.publifuturo.com',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
});
