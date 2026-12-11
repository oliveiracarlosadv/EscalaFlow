import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));
// Identificador único de cada compilação: o app compara com o publicado para saber se há versão nova.
const BUILD = `${version}-${Date.now().toString(36)}`;

/** Gera versao.json, consultado pelo app a cada abertura. */
const versaoJson = () => ({
  name: 'escalaflow-versao',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'versao.json', source: JSON.stringify({ versao: version, build: BUILD }) });
  },
});

// base './' permite publicar em subpasta (ex.: GitHub Pages) ou abrir localmente.
export default defineConfig({
  base: './',
  plugins: [react(), versaoJson()],
  define: { __BUILD__: JSON.stringify(BUILD) },
  build: { chunkSizeWarningLimit: 6000 },
  worker: { format: 'es' },
  // Pastas geradas não devem recarregar o servidor de desenvolvimento.
  server: { watch: { ignored: ['**/_site/**', '**/dist/**', '**/docs/**', '**/Criador/**'] } },
});
