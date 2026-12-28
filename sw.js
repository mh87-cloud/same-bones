// Keeps a copy of the page so it works without a connection. Change VERSION when a file changes.
const VERSION = 'same-bones-5';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'core.js', 'test.js', 'results.js', 'fonts/lexend.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('same-bones-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// The network first, so a new version shows at once; the saved copy when there is no connection.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
