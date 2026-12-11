// Service worker do EscalaFlow: guarda o aplicativo no aparelho para uso offline.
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
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  // Páginas: rede primeiro (pega atualizações), cache se estiver offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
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
