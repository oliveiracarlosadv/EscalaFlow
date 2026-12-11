import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite publicar em subpasta (ex.: GitHub Pages) ou abrir localmente.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 3000 },
});
