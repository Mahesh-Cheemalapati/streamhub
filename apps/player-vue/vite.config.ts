import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

const STENCIL_TAGS = ['app-button', 'media-card', 'app-badge', 'loading-skeleton', 'row-title'];

export default defineConfig({
  plugins: [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: tag => STENCIL_TAGS.includes(tag),
        },
      },
    }),
  ],
  server: {
    port: 3003,
    proxy: {
      '/api': { target: 'http://localhost:4000', changeOrigin: true },
    },
  },
});
