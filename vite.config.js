import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite publicar em subpasta (ex.: GitHub Pages) ou abrir localmente.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 6000 },
  worker: { format: 'es' },
  // Pastas geradas não devem recarregar o servidor de desenvolvimento.
  server: { watch: { ignored: ['**/_site/**', '**/dist/**', '**/docs/**', '**/Criador/**'] } },
});
