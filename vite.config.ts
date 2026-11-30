import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: 'dist/widget',
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.html'
    }
  },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.tsx',
    css: true
  }
});
