import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { iniciarAtualizacaoAutomatica } from './lib/atualizacao.js';
import ProtecaoErro, { recarregarUmaVez } from './components/ProtecaoErro.jsx';

// Arquivo de uma versão antiga não encontrado (o app foi atualizado com a aba aberta): recarrega.
window.addEventListener('vite:preloadError', (e) => { if (recarregarUmaVez()) e.preventDefault(); });

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProtecaoErro>
      <App />
    </ProtecaoErro>
  </StrictMode>,
);

// Splash screen: fica ao menos 1,4 s desde a abertura da página (para ser vista) e some quando o app está pronto.
// Um clique dispensa na hora.
const splash = document.getElementById('splash');
if (splash) {
  const fechar = () => {
    splash.classList.add('saindo');
    setTimeout(() => splash.remove(), 500);
  };
  splash.addEventListener('click', fechar, { once: true });
  requestAnimationFrame(() => setTimeout(fechar, Math.max(0, 1400 - performance.now())));
}

// Service worker: habilita instalação e uso offline (somente na versão compilada).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((r) => r.update()).catch(() => {});
    // A cada abertura (e ao voltar ao app), busca a versão nova e recarrega se houver.
    iniciarAtualizacaoAutomatica();
    // Pré-carrega o módulo de exportação e guarda no cache offline os arquivos
    // já baixados nesta primeira visita (antes de o service worker assumir).
    setTimeout(async () => {
      try {
        await import('./pages/Visualizar.jsx');
        await navigator.serviceWorker.ready;
        const arquivos = performance.getEntriesByType('resource')
          .map((r) => r.name)
          .filter((u) => u.startsWith(window.location.origin) && !u.includes('github'));
        const cache = await caches.open('escalaflow-v3');
        await cache.addAll([...new Set(arquivos)]);
      } catch {
        /* uso offline continua possível após a próxima visita */
      }
    }, 2500);
  });
}
