// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The live domain. Change it here (or set SITE_URL on the host) if it ever changes.
// It is used for canonical URLs, the sitemap, Open Graph tags and structured data.
const SITE_URL = process.env.SITE_URL || 'https://www.flyguide.in';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  image: {
    responsiveStyles: false,
  },
  integrations: [
    sitemap({
      // the credits page is for licence credits only, so it stays out of search results
      filter: (page) => !page.includes('/404') && !page.includes('/credits') && !page.includes('/flights'),
      changefreq: 'monthly',
      lastmod: new Date(),
    }),
  ],
  vite: {
    build: {
      assetsInlineLimit: 2048,
      // three.js for the globe is loaded lazily after the page is ready
      chunkSizeWarningLimit: 700,
    },
  },
});
