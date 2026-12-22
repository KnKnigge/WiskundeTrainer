/*
 * Service worker: keeps every file of the app on the device, so it also
 * works without internet. The build fills in the file list and version
 * (see vite.config.ts). Nothing is sent anywhere; only our own files are cached.
 */
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = `wiskunde-trainer-${VERSION}`;

const PREFIX = 'wiskunde-trainer-';

const isPage = (url) => !/\.[a-z0-9]+$/i.test(url);
const isHtml = (response) => (response.headers.get('content-type') ?? '').includes('text/html');

/**
 * While a new version is being put online, files can be missing for a moment
 * or belong to another version. The host then answers with the start page
 * instead of an error. Such a mix must never be stored: installing fails, the
 * old version stays, and the browser tries again at the next visit.
 */
async function checkFile(url, response) {
  if (!response.ok) throw new Error(`Could not cache ${url}`);
  if (isPage(url) !== isHtml(response)) throw new Error(`Unexpected content for ${url}`);
  if (!isPage(url)) return;
  const html = await response.clone().text();
  for (const [asset] of html.matchAll(/\/assets\/[\w.-]+/g)) {
    if (!FILES.includes(asset)) throw new Error(`${url} belongs to another version`);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const url of FILES) {
      const response = await fetch(url, { cache: 'reload' });
      await checkFile(url, response);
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
    // Keep the previous version: a page that is still open may need its files.
    const old = (await caches.keys()).filter((key) => key.startsWith(PREFIX) && key !== CACHE);
    for (const key of old.slice(0, -1)) await caches.delete(key);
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
    const key = cacheKey(url);
    const cached = await cache.match(key, { ignoreSearch: true });
    if (cached) return cached;
    // A file of the previous version, for a page that was still open.
    const previous = isPage(key) ? undefined : await caches.match(key, { ignoreSearch: true });
    return previous && !isHtml(previous) ? previous : fetch(event.request);
  })());
});
