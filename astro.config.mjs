// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/site.ts';

// https://astro.build/config
export default defineConfig({
  // The public URL lives in src/site.ts, so it is changed in one place.
  site: SITE.url || undefined,
  integrations: [react()],
  vite: { plugins: [tailwindcss()] },
});
