const CACHE_NAME = 'melano-pwa-v2';
const ASSETS = [
  '/',
  '/index.html',
  '/favicon.png'
];

// Content-hashed build output and images never change under the same URL,
// so they can be served from cache first instead of revalidating on every
// scroll-triggered image load.
const IMMUTABLE = /\/assets\/|\/images\//;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const { request } = e;

  // Only handle safe, same-origin GETs. Letting POST/PUT through untouched
  // keeps Supabase mutations off the service worker thread entirely.
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (err) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (IMMUTABLE.test(url.pathname)) {
    e.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  // Navigations and the HTML shell stay network-first so deploys are picked up
  // immediately, with the cached shell only as an offline fallback.
  e.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});
