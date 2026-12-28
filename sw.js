// Copia del gioco per giocare senza rete. `offline.ts` riempie versione ed elenco dei file a ogni build.
const VERSION = '1d3784d0a520';
const FILES = ["assets/index-BW14iHt_.js","assets/index-DElj2SCP.css","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png","icon.svg","./","manifest.webmanifest"];
// Il percorso fa parte del nome: due copie del gioco sullo stesso sito non si cancellano a vicenda.
const PREFIX = `gioco-calcio ${self.registration.scope} `;
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (e) => {
  // O si scarica tutto o niente: una versione a metà non deve mai partire.
  e.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true });
    return saved ?? fetch(request);
  })());
});

self.addEventListener('message', (e) => {
  if (e.data === 'update') self.skipWaiting();
});
