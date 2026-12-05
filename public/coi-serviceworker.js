/*
 * Adds the cross-origin isolation headers that CheerpX needs, plus a
 * Content-Security-Policy for the application.
 *
 * GitHub Pages does not allow custom response headers, so this service worker
 * re-issues every same-origin response with COOP/COEP/CORP attached. The page
 * reloads once after the worker takes control, at which point
 * `window.crossOriginIsolated` becomes true.
 */
const CSP = [
  "default-src 'self'",
  // CheerpX loads its runtime from its CDN and uses WebAssembly + dynamic code.
  "script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cxrtnc.leaningtech.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' https://disks.webvm.io wss://disks.webvm.io https://cxrtnc.leaningtech.com",
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join('; ');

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
      // The body is already decompressed when it reaches the service worker.
      // Keeping the origin's encoding headers can make the browser try to
      // decode it a second time.
      if (!headers.has('content-range')) {
        headers.delete('content-encoding');
        headers.delete('content-length');
        headers.delete('transfer-encoding');
      }
      headers.set('Cross-Origin-Opener-Policy', 'same-origin');
      headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
      headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
      headers.set('X-Content-Type-Options', 'nosniff');

      if (request.mode === 'navigate' || response.headers.get('content-type')?.includes('text/html')) {
        headers.set('Content-Security-Policy', CSP);
        headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
        headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
      }

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    })()
  );
});
