// sw.js
const CACHE_NAME = 'snake-pwa-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './sw.js',
  // 必要に応じてアイコン・フォント等も
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(k => (k === CACHE_NAME) ? null : caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Cache First（オフラインでも動く）
self.addEventListener('fetch', (e) => {
  const req = e.request;
  e.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        // 同一オリジンのGETだけキャッシュ
        const url = new URL(req.url);
        if (req.method === 'GET' && url.origin === location.origin) {
          const resClone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, resClone));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
