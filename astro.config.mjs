// @ts-check
import { defineConfig, sessionDrivers } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import { loadBuildFlags } from './build-flags.mjs';

// Build-time flags. Static pages and server code read the SAME baked-in values,
// so the site and the API can never disagree. Change => rebuild + redeploy.
const BUILD = loadBuildFlags(process.argv.includes('dev') ? 'development' : 'production');

export default defineConfig({
  site: BUILD.SITE_URL,
  output: 'static', // pages are prerendered unless they export `prerender = false`
  adapter: cloudflare({ imageService: 'passthrough' }),
  // Sessions are unused; the memory driver stops the adapter from provisioning a KV namespace.
  // (`memory` exists at runtime but is missing from Astro's driver types, hence the cast.)
  session: { driver: /** @type {any} */ (sessionDrivers).memory() },
  trailingSlash: 'never',
  build: { inlineStylesheets: 'always', format: 'file' },
  vite: {
    define: { __GP_BUILD__: JSON.stringify(BUILD) },
  },
});
