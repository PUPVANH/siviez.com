import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The Dutch and French pages (/nl/..., /fr/...) are made after the build by
// scripts/build-languages.mjs, so we list them here for the sitemap ourselves.
const pages = ['/', '/hike/', '/ski/', '/discover/village/', '/appartement/'];
const languagePages = ['nl', 'fr'].flatMap((lang) => pages.map((p) => `https://siviez.com/${lang}${p}`));

// https://astro.build/config
export default defineConfig({
  site: 'https://siviez.com',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      customPages: languagePages,
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en', nl: 'nl', fr: 'fr' },
      },
    }),
  ],
});
