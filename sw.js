// CFMA Service Worker — enables offline access
const CACHE_NAME = 'cfma-v4';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/about.html',
  '/academics.html',
  '/admissions.html',
  '/results.html',
  '/portal.html',
  '/fees.html',
  '/careers.html',
  '/contact.html',
  '/database.html',
  '/assets/css/style.css',
  '/assets/js/main.js',
  '/manifest.json',
];

// Install — cache all static assets
self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k){ return k !== CACHE_NAME; })
            .map(function(k){ return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

// Fetch pages and scripts from the network when available.
self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const url = new URL(e.request.url);
  if (e.request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.js')) {
    e.respondWith(fetch(e.request).then(function(response) {
      if (response && response.status === 200 && response.type === 'basic') {
        const copy = response.clone();
        e.waitUntil(caches.open(CACHE_NAME).then(function(cache) { return cache.put(e.request, copy); }));
      }
      return response;
    }).catch(function() { return caches.match(e.request); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(cached) {
    return cached || fetch(e.request);
  }));
});
