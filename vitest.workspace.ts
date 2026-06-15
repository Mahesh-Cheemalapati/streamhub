import { defineWorkspace } from 'vitest/config';

export default defineWorkspace([
  'packages/recommender/vitest.config.ts',
  'packages/store/vitest.config.ts',
  'packages/api/vitest.config.ts',
  'apps/shell-react/vitest.config.ts',
]);
