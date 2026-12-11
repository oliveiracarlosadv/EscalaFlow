// Service worker do EscalaFlow: guarda o aplicativo no aparelho para uso offline.
// Revisão 4: página sempre da rede (sem cache HTTP) e versao.json fora do cache.
const CACHE = 'escalaflow-v3';
const ESSENCIAIS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ESSENCIAIS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      // Remove só versões antigas do próprio app: os caches do modelo de IA
      // (WebLLM) não podem ser apagados, pois têm 1 a 2 GB.
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('escalaflow-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  // Arquivo de versão: sempre da internet (é por ele que o app sabe que há atualização).
  if (url.pathname.endsWith('/versao.json')) return;

  // Páginas: rede primeiro (pega atualizações), cache se estiver offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      // no-store: ignora o cache HTTP do servidor, para abrir sempre a versão publicada.
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          const copia = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copia));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreVary: true })),
    );
    return;
  }

  // Demais arquivos (JS, CSS, ícones): cache primeiro, atualizando em segundo plano.
  e.respondWith(
    caches.match(req, { ignoreVary: true, ignoreSearch: false }).then((emCache) => {
      const daRede = fetch(req)
        .then((res) => {
          if (res.ok) {
            const copia = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copia));
          }
          return res;
        })
        .catch(() => emCache);
      return emCache || daRede;
    }),
  );
});
