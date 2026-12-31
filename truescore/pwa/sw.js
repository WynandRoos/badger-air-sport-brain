// Badger TrueScore PWA — Network-First Auto-Updating Service Worker
// Every git push to the central repository updates live clients automatically on next open!
const CACHE_NAME = 'badger-truescore-pwa-v9';
const CORE_ASSETS = [
  './',
  './index.html',
  './crest-data.js',
  './target-engine.js?v=9',
  './Badger-Official-25m-Target.pdf',
  './manifest.webmanifest',
  './icons/badger-crest.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first with cache:'no-cache' so phones NEVER serve stale JS/HTML when online;
// falls back to offline cache when shooting at the range without signal!
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.status === 200 && event.request.url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
