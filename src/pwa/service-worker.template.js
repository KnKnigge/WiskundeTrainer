/*
 * Service worker: keeps every file of the app on the device, so it also
 * works without internet. The build fills in the file list and version
 * (see vite.config.ts). Nothing is sent anywhere; only our own files are cached.
 */
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = `wiskunde-trainer-${VERSION}`;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const url of FILES) {
      const response = await fetch(url, { cache: 'reload' });
      if (!response.ok) throw new Error(`Could not cache ${url}`);
      // Store a fresh copy: a redirected response may not be used for a page.
      await cache.put(url, new Response(await response.blob(), {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      }));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('wiskunde-trainer-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

/** "/oefenen.html" and "/oefenen" are the same page; "/index.html" is "/". */
function cacheKey(url) {
  let path = url.pathname.replace(/\.html$/, '');
  if (path.endsWith('/index')) path = path.slice(0, -'index'.length);
  return path;
}

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(cacheKey(url), { ignoreSearch: true });
    return cached ?? fetch(event.request);
  })());
});
