const CACHE_NAME = 'ridwan-todo-v2'; // Incremented version
const assets = [
  './', 
  './index.html', 
  './manifest.json', 
  './icon.svg',
  'https://cdn.tailwindcss.com',
  'https://cdn.jsdelivr.net/npm/chart.js',
  'https://cdn.jsdelivr.net/npm/fullcalendar@6.1.8/index.global.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

self.addEventListener('install', (e) => {
  // Skip waiting forces the new service worker to become active immediately
  self.skipWaiting(); 
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(assets)));
});

self.addEventListener('activate', (e) => {
  // Clean up old caches to ensure fresh code
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Network-First Strategy
// 1. Try to get the latest from the internet (Auto-Update)
// 2. If offline, use the cache
self.addEventListener('fetch', (e) => {
  // Handle API calls or non-GET requests differently if needed, but for static assets:
  if (e.request.method !== 'GET') return;

  e.respondWith(
    fetch(e.request)
      .then((networkResponse) => {
        // If we got a valid response, update the cache for next time
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
                cache.put(e.request, responseToCache);
            });
        }
        return networkResponse;
      })
      .catch(() => {
        // If network fails (Offline), return from cache
        return caches.match(e.request);
      })
  );
});