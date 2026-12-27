// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/site.config.mjs';

// Fully static output. `astro build` writes plain HTML/CSS/JS to dist/,
// which Cloudflare serves as Workers static assets (see wrangler.jsonc).
export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Astro 7 defaults to 'jsx' whitespace handling; keep the classic behaviour
  // so inline elements in prose keep their spaces.
  compressHTML: true,
  markdown: {
    shikiConfig: {
      // Two themes, emitted as CSS variables. src/styles/code.css picks one
      // based on the active theme, so code follows the light/dark toggle.
      themes: { light: 'github-light', dark: 'vitesse-dark' },
      defaultColor: false,
      wrap: false,
    },
  },
  integrations: [
    mdx(),
    // The About page is noindex, so it stays out.
    sitemap({ filter: (page) => !/\/about\/?$/.test(new URL(page).pathname) }),
  ],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
