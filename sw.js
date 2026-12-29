/*
 * Service worker: keeps the app usable without a connection.
 * - Pages: network first, then the saved app shell, then offline.html.
 * - Built files (/assets/, hashed names): saved copy first, they never change.
 * - Other files of this site: network first, then the saved copy.
 * Requests to your API or to other sites are left alone.
 * Raise VERSION to drop everything that was saved before.
 */
const VERSION = 'v1';
const CACHE = `codescrab-${VERSION}`;
const SHELL = ['./', 'offline.html', 'manifest.webmanifest', 'logo.png'];
const scope = new URL(self.registration.scope);
/** Newest files kept; older ones go first. */
const MAX_FILES = 400;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL.map((u) => new Request(new URL(u, scope), { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith('codescrab-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

async function save(request, response) {
  if (!response.ok || response.type !== 'basic') return;
  const cache = await caches.open(CACHE);
  await cache.put(request, response);
  const shell = new Set(SHELL.map((u) => new URL(u, scope).href));
  const files = (await cache.keys()).filter((key) => !shell.has(key.url));
  for (const key of files.slice(0, Math.max(0, files.length - MAX_FILES))) await cache.delete(key);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const path = url.pathname.slice(scope.pathname.length);
  // Your own API: never answer from a saved copy.
  if (path.startsWith('api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Every page is the same index.html, so one copy is enough.
          if (response.ok && (response.headers.get('content-type') || '').includes('text/html')) event.waitUntil(save(new Request(scope), response.clone()));
          return response;
        })
        .catch(async () => (await caches.match(new Request(scope))) || (await caches.match(new URL('offline.html', scope))) || Response.error()),
    );
    return;
  }

  const fromNetwork = () =>
    fetch(request).then((response) => {
      event.waitUntil(save(request, response.clone()));
      return response;
    });
  if (/^assets\/[^/]+\.(js|css|woff2?)$/.test(path)) event.respondWith(caches.match(request).then((hit) => hit || fromNetwork()));
  else event.respondWith(fromNetwork().catch(async () => (await caches.match(request)) || Response.error()));
});
