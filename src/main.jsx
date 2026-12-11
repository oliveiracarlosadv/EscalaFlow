import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service worker: habilita instalação e uso offline (somente na versão compilada).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
    // Pré-carrega o módulo de exportação e guarda no cache offline os arquivos
    // já baixados nesta primeira visita (antes de o service worker assumir).
    setTimeout(async () => {
      try {
        await import('./pages/Visualizar.jsx');
        await navigator.serviceWorker.ready;
        const arquivos = performance.getEntriesByType('resource')
          .map((r) => r.name)
          .filter((u) => u.startsWith(window.location.origin) && !u.includes('github'));
        const cache = await caches.open('escalaflow-v2');
        await cache.addAll([...new Set(arquivos)]);
      } catch {
        /* uso offline continua possível após a próxima visita */
      }
    }, 2500);
  });
}
