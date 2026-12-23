import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://gkoyu.github.io',
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } }, // keep scripts external, the server's CSP allows no inline ones
});
