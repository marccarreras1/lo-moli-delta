/* Caché local del estudio (service worker).
 * - assets/: los nombres llevan huella, nunca cambian → se sirven de la caché sin ir a la red.
 * - el resto (index.html, manifest de referencias…): primero la red, la caché solo si no hay conexión.
 * Al publicar una versión nueva, index.html apunta a archivos nuevos y los viejos se van borrando. */
const CACHE = 'estudio-v1';
const MAX_ASSETS = 120;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function recortar(cache) {
  const keys = (await cache.keys()).filter((r) => r.url.includes('/assets/'));
  for (const r of keys.slice(0, Math.max(0, keys.length - MAX_ASSETS))) await cache.delete(r);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/assets/')) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) { await cache.put(req, res.clone()); recortar(cache); }
      return res;
    })());
    return;
  }
  if (url.pathname.endsWith('.jpg')) return; // fotos de referencia: las cachea el navegador, no ocupan la caché del estudio
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
