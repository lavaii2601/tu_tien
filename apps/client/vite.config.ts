import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // Consume the shared package straight from TypeScript source (instant HMR on data edits).
      '@tmvd/shared': page('../../packages/shared/src/index.ts'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
      '/socket.io': { target: 'http://localhost:3000', ws: true },
    },
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2500,
    rolldownOptions: {
      // Two pages: the game (/) and the admin dashboard (/admin/).
      input: { game: page('index.html'), admin: page('admin/index.html') },
    },
  },
});
