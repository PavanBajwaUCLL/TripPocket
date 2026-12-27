import { defineConfig } from 'vitest/config';

// Far from Brussels, to prove that dates do not shift in another time zone.
process.env.TZ = 'America/Los_Angeles';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    setupFiles: ['./vitest.setup.mts'],
  },
});
