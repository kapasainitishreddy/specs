const CACHE_NAME = 'specs-static-v3';
const STATIC_ASSETS = [
  '/', '/index.html', '/icon.svg', '/app.webmanifest', '/src/main.js', '/src/styles.css',
  '/src/modules/planner.js', '/src/modules/evidence.js', '/src/modules/safety.js', '/src/modules/simulator.js',
  '/src/modules/storage.js', '/src/modules/speech.js', '/src/modules/media.js',
  '/home.html', '/home.webmanifest', '/src/home.js', '/src/home.css', '/src/modules/household.js',
  '/lens-native/Assets/Fonts/Atkinson%20Hyperlegible%20Next.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('specs-static-') && key !== CACHE_NAME).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  // A private pairing link uses a fragment. Cache and look up the same document.
  url.hash = '';
  event.respondWith(caches.match(url.href).then((cached) => cached || fetch(request).then((response) => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
    }
    return response;
  })));
});

self.addEventListener('notificationclick', event => {
  if (!event.notification.tag.startsWith('specs-home-laundry-')) return;
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
    const home = clients.find(client => new URL(client.url).pathname === '/home.html');
    return home ? home.focus() : self.clients.openWindow('/home.html#laundry');
  }));
});
