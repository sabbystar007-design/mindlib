const CACHE_NAME = 'mindlib-shell-v21';
const APP_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './icon.png',
  './js/store.js',
  './js/data.js',
  './js/audio.js',
  './js/ai.js',
  './js/export.js',
  './js/features.js',
  './js/app.js'
];
const BYPASS_HOSTS = [
  'mindlib-proxy.sabbystar007.workers.dev',
  'generativelanguage.googleapis.com',
  'openlibrary.org',
  'archive.org',
  'gutendex.com',
  'api.crossref.org'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)).then(() => self.skipWaiting())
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
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (BYPASS_HOSTS.some((h) => url.hostname.includes(h))) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('index.html')) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./index.html', clone));
        }
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  if (url.origin === location.origin) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone));
        }
        return res;
      }))
    );
  }
});
