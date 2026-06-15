import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const stencilStub = path.resolve(__dirname, 'src/test/mocks/empty.ts');

export default defineConfig({
  plugins: [react()],
  test: {
    name: 'shell-react',
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
  },
  resolve: {
    alias: {
      // Stub the Stencil bundle — custom elements register fine at runtime
      // but their browser-specific bootstrap code breaks in jsdom
      '@streamhub/ui-stencil': stencilStub,
      '@streamhub/ui-stencil/loader': stencilStub,
    },
  },
});
