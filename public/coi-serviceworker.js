/*
 * Adds the cross-origin isolation headers that CheerpX needs.
 *
 * GitHub Pages does not allow custom response headers, so this service worker
 * re-issues every same-origin response with COOP/COEP/CORP attached. The page
 * reloads once after the worker takes control, at which point
 * `window.crossOriginIsolated` becomes true.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Let the browser handle non-GET, non-http and only-if-cached requests.
  if (request.method !== 'GET') return;
  if (!request.url.startsWith('http')) return;
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;

  event.respondWith(
    (async () => {
      const response = await fetch(request);
      if (response.status === 0 || response.type === 'opaque') return response;

      const headers = new Headers(response.headers);
      headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
      headers.set('Cross-Origin-Resource-Policy', 'cross-origin');

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    })()
  );
});
