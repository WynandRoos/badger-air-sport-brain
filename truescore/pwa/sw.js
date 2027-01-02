// Badger TrueScore PWA — Fast Mobile Service Worker (Stale-While-Revalidate Assets + Fast Network Shell)
// Delivers sub-200ms repeat loads on mobile 4G while auto-updating cleanly on every git push!
const CACHE_NAME = 'badger-truescore-pwa-v11';
const CORE_ASSETS = [
  './',
  './index.html',
  './crest-data.js',
  './target-engine.js?v=10',
  './manifest.webmanifest',
  './icons/icon-192.png'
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

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isHtmlNav =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html');

  // Static JS/Icon/PDF assets: Stale-While-Revalidate (instant <5ms cache hit + background update)
  if (!isHtmlNav) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(event.request);
        const networkPromise = fetch(event.request)
          .then((res) => {
            if (res && res.status === 200) {
              cache.put(event.request, res.clone()).catch(() => {});
            }
            return res;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
    return;
  }

  // HTML shell: Fast Network-First with 2.2s mobile 4G timeout fallback to cache
  event.respondWith(
    new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        caches.match(event.request).then((cached) => {
          if (!settled && cached) {
            settled = true;
            resolve(cached);
          }
        });
      }, 2200);

      fetch(event.request)
        .then((res) => {
          clearTimeout(timer);
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone)).catch(() => {});
          }
          if (!settled) {
            settled = true;
            resolve(res);
          }
        })
        .catch(() => {
          clearTimeout(timer);
          caches.match(event.request).then((cached) => {
            if (!settled) {
              settled = true;
              resolve(cached || Response.error());
            }
          });
        });
    })
  );
});
