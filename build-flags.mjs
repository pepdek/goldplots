// Build-time flags, shared by astro.config.mjs and the test configs so the tests
// check the same values the site was built with.
import { loadEnv } from 'vite';

const bool = (v) => String(v ?? '').trim().toLowerCase() === 'true';

/** @param {Record<string, string | undefined>} env */
export function readBuildFlags(env) {
  return {
    SALES_OPEN: bool(env.SALES_OPEN),
    PAYDIRT_ENABLED: bool(env.PAYDIRT_ENABLED),
    GA4_ID: /^G-[A-Z0-9]+$/.test(env.PUBLIC_GA4_ID ?? '') ? env.PUBLIC_GA4_ID : '',
    SITE_URL: (env.SITE_URL || 'https://goldplots.com').replace(/\/$/, ''),
  };
}

/** @param {'development' | 'production'} mode */
export function loadBuildFlags(mode = 'production') {
  return readBuildFlags({ ...loadEnv(mode, process.cwd(), ''), ...process.env });
}
