import { defineConfig } from 'astro/config';

// Static output for GitHub Pages. Legal pages live untouched in /public.
export default defineConfig({
  site: 'https://ramicoapps.github.io',
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
});
