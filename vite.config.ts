import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  server: { host: true },
  // three.js alone is ~550 kB minified; it is one chunk on purpose.
  build: { chunkSizeWarningLimit: 800 },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
