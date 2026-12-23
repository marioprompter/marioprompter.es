// @ts-check
import { defineConfig } from 'astro/config';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://marioprompter.es',
  integrations: [
    mdx(),
    // Charlas sigue fuera de buscadores hasta que tenga contenido.
    sitemap({ filter: (url) => !url.endsWith('/charlas/') }),
  ],
});