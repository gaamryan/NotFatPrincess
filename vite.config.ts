import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    open: false,
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: { input: {review: 'review.html',  main: 'index.html', meadow: 'meadow.html', royalReview: 'royal-review.html', slashReview: 'slash-review.html', harvest: 'harvest.html' } },
  },
});
