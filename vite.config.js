import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    // Three.js + cena procedural ficam em um único chunk esperado (~640 kB min / ~165 kB gzip).
    chunkSizeWarningLimit: 800,
  },
});
