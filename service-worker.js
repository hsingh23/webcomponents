const CACHE_NAME = 'webcomponent-hub-cache-v2'; // Incremented cache version
const DATA_CACHE_NAME = 'webcomponent-hub-data-cache-v2'; // Incremented data cache version

// Own files are relative to this script, so the site also works under a path like /webcomponents/
const CORE_ASSETS = [
  './',
  'index.html',
  'style.css',
  'script.js',
  'manifest.json',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/themes/prism-okaidia.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/prism.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/plugins/toolbar/prism-toolbar.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/prism/1.29.0/plugins/copy-to-clipboard/prism-copy-to-clipboard.min.js'
];

const DEMOS_JSON_URL = new URL('public/data/demos.json', self.location.href).href;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Core assets cache opened');
        return cache.addAll(CORE_ASSETS);
      })
      .then(() => {
        // Pre-cache demos.json separately in the data cache
        return caches.open(DATA_CACHE_NAME).then(cache => {
          console.log('Data cache opened, caching demos.json');
          return cache.add(DEMOS_JSON_URL);
        });
      })
      .then(() => self.skipWaiting()) // Activate new service worker immediately
  );
});

self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME, DATA_CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
    .then(() => self.clients.claim()) // Take control of all open clients
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const requestUrl = new URL(request.url);

  if (requestUrl.href === DEMOS_JSON_URL) {
    event.respondWith(serveDemosJson(event));
  } else if (requestUrl.origin === self.location.origin) {
    event.respondWith(serveOwnFile(event));
  } else if (CORE_ASSETS.includes(requestUrl.href)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});

// Stale-while-revalidate: answer from the cache, then refresh it and tell the page if it changed
async function serveDemosJson(event) {
  const cache = await caches.open(DATA_CACHE_NAME);
  const cached = await cache.match(event.request);
  const refresh = refreshDemosJson(cache, event.request, cached && cached.clone());
  if (!cached) return refresh;
  event.waitUntil(refresh.catch(error => console.error('Fetch failed for demos.json:', error)));
  return cached;
}

async function refreshDemosJson(cache, request, cached) {
  const response = await fetch(request);
  if (response.ok) {
    const changed = cached && (await cached.text()) !== (await response.clone().text());
    await cache.put(request, response.clone());
    if (changed) notifyClientsOfUpdate();
  }
  return response;
}

// Network first, so a deploy shows up at once; the cache is only for being offline
async function serveOwnFile(event) {
  const { request } = event;
  try {
    const response = await fetch(request);
    if (request.method === 'GET' && response.status === 200) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(request, copy)));
    }
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw error;
  }
}

function notifyClientsOfUpdate() {
  self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
    clients.forEach(client => {
      client.postMessage({ type: 'NEW_CONTENT_AVAILABLE' });
    });
  });
}
