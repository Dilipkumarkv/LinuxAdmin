/*
 * Migration worker.
 *
 * Earlier deployments registered a Workbox service worker at /LinuxAdmin/sw.js
 * that precached the app shell. Removing the PWA plugin left that old worker
 * installed forever, serving a stale index.html. This file replaces it, drops
 * every cache and reloads open tabs once, after which the page registers
 * coi-serviceworker.js at the same scope (which replaces this registration).
 */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.clients.claim();

      const windows = await self.clients.matchAll({ type: 'window' });
      await Promise.all(
        windows.map((client) => client.navigate(client.url).catch(() => undefined))
      );
    })()
  );
});

// Network-only while this worker is briefly in control.
self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET') {
    event.respondWith(fetch(event.request));
  }
});
