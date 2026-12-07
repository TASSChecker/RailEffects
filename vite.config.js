import { defineConfig } from 'vite';

export default defineConfig({
  // Required for Electron's file:// loading in packaged builds.
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
