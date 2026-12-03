import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import path from 'path';

export default defineConfig({
  // The PWA plugin is intentionally not used: its generated service worker
  // would replace the cross-origin-isolation worker at the same scope.
  plugins: [svelte()],
  resolve: {
    alias: {
      $lib: path.resolve('./src/lib'),
      $components: path.resolve('./src/components')
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          'xterm': ['xterm', 'xterm-addon-fit', 'xterm-addon-web-links']
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true
  },
  base: '/LinuxAdmin/'
});
