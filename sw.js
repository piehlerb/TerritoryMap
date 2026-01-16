// Service Worker for Territory Map PWA
const CACHE_NAME = 'territory-map-v1';

// Base path - change to '/' for root hosting, '/TerritoryMap/' for GitHub Pages
const BASE_PATH = '/TerritoryMap/';

// Files to cache for offline use
const STATIC_ASSETS = [
    BASE_PATH,
    BASE_PATH + 'index.html',
    BASE_PATH + 'app.js',
    BASE_PATH + 'zip-data-nh.js',
    BASE_PATH + 'zip-data-me.js',
    BASE_PATH + 'manifest.json',
    BASE_PATH + 'icons/icon-72.png',
    BASE_PATH + 'icons/icon-96.png',
    BASE_PATH + 'icons/icon-128.png',
    BASE_PATH + 'icons/icon-144.png',
    BASE_PATH + 'icons/icon-152.png',
    BASE_PATH + 'icons/icon-192.png',
    BASE_PATH + 'icons/icon-384.png',
    BASE_PATH + 'icons/icon-512.png'
];

// External resources to cache
const EXTERNAL_ASSETS = [
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
    'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

// Install event - cache all static assets
self.addEventListener('install', (event) => {
    console.log('[SW] Installing service worker...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('[SW] Caching static assets...');
                // Cache static assets
                const staticPromise = cache.addAll(STATIC_ASSETS).catch(err => {
                    console.log('[SW] Error caching static assets:', err);
                });
                // Cache external assets
                const externalPromise = Promise.all(
                    EXTERNAL_ASSETS.map(url =>
                        fetch(url, { mode: 'cors' })
                            .then(response => {
                                if (response.ok) {
                                    return cache.put(url, response);
                                }
                            })
                            .catch(err => console.log('[SW] Error caching:', url, err))
                    )
                );
                return Promise.all([staticPromise, externalPromise]);
            })
            .then(() => {
                console.log('[SW] All assets cached');
                return self.skipWaiting();
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating service worker...');
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => name !== CACHE_NAME)
                        .map((name) => {
                            console.log('[SW] Deleting old cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => {
                console.log('[SW] Service worker activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - serve from cache, fall back to network
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // Handle tile requests separately (OpenStreetMap tiles)
    if (url.hostname.includes('tile.openstreetmap.org')) {
        event.respondWith(
            caches.open(CACHE_NAME + '-tiles')
                .then((cache) => {
                    return cache.match(event.request)
                        .then((cachedResponse) => {
                            if (cachedResponse) {
                                return cachedResponse;
                            }
                            return fetch(event.request)
                                .then((networkResponse) => {
                                    // Cache tile for future offline use
                                    if (networkResponse.ok) {
                                        cache.put(event.request, networkResponse.clone());
                                    }
                                    return networkResponse;
                                })
                                .catch(() => {
                                    // Return a placeholder or empty response for missing tiles
                                    return new Response('', { status: 404 });
                                });
                        });
                })
        );
        return;
    }

    // For all other requests, try cache first, then network
    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    return cachedResponse;
                }
                return fetch(event.request)
                    .then((networkResponse) => {
                        // Don't cache non-GET requests or chrome-extension URLs
                        if (event.request.method !== 'GET' ||
                            url.protocol === 'chrome-extension:') {
                            return networkResponse;
                        }
                        // Cache successful responses
                        if (networkResponse.ok) {
                            const responseClone = networkResponse.clone();
                            caches.open(CACHE_NAME)
                                .then((cache) => {
                                    cache.put(event.request, responseClone);
                                });
                        }
                        return networkResponse;
                    })
                    .catch(() => {
                        // If both cache and network fail, return offline page for HTML
                        if (event.request.headers.get('accept').includes('text/html')) {
                            return caches.match(BASE_PATH + 'index.html');
                        }
                    });
            })
    );
});

// Listen for messages from the main app
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});
