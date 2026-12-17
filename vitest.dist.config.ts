import { defineConfig } from 'vitest/config';
import { loadBuildFlags } from './build-flags.mjs';

// Runs against the built site in dist/ (last step of `npm run build`), with the
// same flags the build used.
export default defineConfig({
  define: { __GP_BUILD__: JSON.stringify(loadBuildFlags('production')) },
  test: {
    include: ['tests/dist/**/*.test.ts'],
    environment: 'node',
  },
});
