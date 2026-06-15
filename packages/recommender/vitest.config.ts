import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    name: 'recommender',
    environment: 'node',
    globals: true,
    include: ['src/**/*.test.ts'],
  },
});
