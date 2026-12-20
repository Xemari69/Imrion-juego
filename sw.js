// Service worker de Imrion. Generado en la compilación (vite.config.ts → pwa/sw.template.js).
// Guarda en caché todos los archivos del juego para jugar sin conexión.
// No toca la partida: esta vive en localStorage (imrion.save.A/B), fuera de la caché.
const VERSION = 'dc84e7b06af3';
const CACHE = 'imrion-' + VERSION;
const FILES = [
  "./",
  "./assets/index-CxBtnEI4.js",
  "./assets/index-Plc-cyux.css",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-64.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./index.html",
  "./manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // cache: 'reload' evita copiar respuestas viejas de la caché HTTP.
    await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
    // Primera instalación: activa ya. Actualizaciones: esperan a que el jugador acepte.
    if (!self.registration.active) await self.skipWaiting();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('imrion-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Siempre la página del juego desde la caché (los parámetros ?e2e se conservan en location).
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match('./index.html', { ignoreVary: true }) || await cache.match('./', { ignoreVary: true });
      if (hit) return hit;
      return fetch(req);
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    return fetch(req);
  })());
});
