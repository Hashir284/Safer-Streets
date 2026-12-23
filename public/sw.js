/* SafeRoute Karachi service worker.
   Caches ONLY public static assets + offline fallback.
   Never caches /api/*, auth pages, dashboards or private data. */
const CACHE = 'saferoute-v1';
const STATIC_ASSETS = ['/offline.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  // Private / dynamic routes: network only, never cached.
  if (
    url.pathname.startsWith('/api/')
    || url.pathname.startsWith('/citizen')
    || url.pathname.startsWith('/authority')
    || url.pathname.startsWith('/field-team')
    || url.pathname.startsWith('/admin')
    || ['/login', '/register', '/forgot-password', '/reset-password', '/verify-email'].includes(url.pathname)
  ) {
    return;
  }
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/offline.html')),
    );
    return;
  }
  if (url.origin === self.location.origin && /\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(event.request).then((cached) => cached || fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return res;
      })),
    );
  }
});
