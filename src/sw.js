// Service worker: keeps a copy of the whole app so it opens and scores with no network.
// scripts/offline-cache.js fills in the two placeholders after each build.
const VERSION = '__VERSION__';
const FILES = __FILES__;

const PREFIX = 'badminton-score-';
const APP_CACHE = PREFIX + VERSION;
const FONT_CACHE = PREFIX + 'fonts';
const INDEX = new URL('index.html', self.registration.scope).href;
const APP_URLS = new Set(FILES.map(file => new URL(file, self.registration.scope).href));
const FONT_WAIT_MS = 2000;

// All files or nothing: a download that breaks off leaves the previous version in place.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE)
      .then(cache => cache.addAll([...APP_URLS].map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Open pages are not reloaded, so a deploy cannot interrupt a game.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(PREFIX) && key !== APP_CACHE && key !== FONT_CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

const appFile = async (url, request) => {
  const cache = await caches.open(APP_CACHE);
  return (await cache.match(url)) || fetch(request);
};

const fetchFont = async (request) => {
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') {
    const cache = await caches.open(FONT_CACHE);
    await cache.put(request, response.clone());
  }
  return response;
};

// The Google Fonts stylesheet blocks the first paint. On Wi-Fi that is connected but dead it
// would leave the page blank, so give up after a moment and use the system fonts.
const fontStylesheet = async (event) => {
  const fresh = fetchFont(event.request);
  event.waitUntil(fresh.catch(() => {}));
  const saved = await caches.match(event.request, { cacheName: FONT_CACHE });
  if (saved) return saved;
  const empty = () => new Response('', { headers: { 'Content-Type': 'text/css' } });
  return Promise.race([
    fresh.catch(empty),
    new Promise(resolve => setTimeout(() => resolve(empty()), FONT_WAIT_MS)),
  ]);
};

const fontFile = async (request) =>
  (await caches.match(request, { cacheName: FONT_CACHE })) || fetchFont(request);

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const file = url.origin + url.pathname;

  if (APP_URLS.has(file)) event.respondWith(appFile(file, request));
  else if (request.mode === 'navigate') event.respondWith(appFile(INDEX, request));
  else if (url.hostname === 'fonts.googleapis.com') event.respondWith(fontStylesheet(event));
  else if (url.hostname === 'fonts.gstatic.com') event.respondWith(fontFile(request));
});
