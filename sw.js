/* Nouravie service worker.
   The app is a handful of static files with no backend, so everything it needs
   is cached on install and served from the cache first. A new CACHE name is a
   new release: the old one is deleted the next time this file changes. */
const CACHE = 'nouravie-v8';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './css/app.css', './css/social.css', './css/mobile.css', './css/plan.css',
  './js/core.js', './js/demo-data.js', './js/state.js', './js/plate.js', './js/recipes.js',
  './js/family.js', './js/fridge.js', './js/tree.js', './js/community.js',
  './js/settings.js', './js/profile.js', './js/plan.js', './js/main.js',
  './assets/logo-mark.png', './assets/icon-192.png', './assets/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;              // fonts and anything else: straight to the network

  // Navigations: try the network so a new release is picked up, fall back to the cached page offline.
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('./index.html').then(r => r || Response.error())));
    return;
  }
  // Everything else: cache first, and quietly refresh the copy in the background.
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(res => {
      if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
      return res;
    }).catch(() => hit || Response.error());
    return hit || net;
  }));
});
