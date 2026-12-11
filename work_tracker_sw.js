const PREVIEW = new URL(self.registration.scope).pathname === '/work-tracker-collaudo/';
const CACHE_PREFIX = 'work-tracker-personal-v15-';
const CACHE_NAME = `${CACHE_PREFIX}personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1`;
const APP_SHELL = [
  './personal-profile.js?personal=personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1',
  './personal_storage.js?personal=personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1',
  './personal_loader.js?personal=personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1',
  './shared_auth.js?personal=personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1',
  './shared_backup.js?personal=personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1',
  './',
  './index.html',
  './manifest.json',
  './flutter_bootstrap.js?personal=personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1',
  './main.dart.js?personal=personal-447ec767712e5754a28e0477809136cb-d4ce9f30bf15-personal-open-r1',
  './assets/AssetManifest.bin',
  './assets/AssetManifest.bin.json',
  './assets/FontManifest.json',
  './assets/fonts/MaterialIcons-Regular.otf',
  './assets/fonts/Roboto-Regular.ttf',
  './assets/fonts/Roboto-Medium.ttf',
  './assets/fonts/Roboto-Bold.ttf',
  './assets/shaders/ink_sparkle.frag',
  './assets/shaders/stretch_effect.frag',
  './canvaskit/canvaskit.js',
  './canvaskit/canvaskit.wasm',
  './canvaskit/chromium/canvaskit.js',
  './canvaskit/chromium/canvaskit.wasm',
  './favicon.png',
  './icons/Icon-192.png',
  './icons/Icon-512.png',
  './icons/Icon-maskable-192.png',
  './icons/Icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(
        APP_SHELL.map((url) => cache.add(new Request(url, {cache: 'reload'})).catch(() => null))
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          return response;
        })
        .catch(() => caches.open(CACHE_NAME).then(c=>c.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(c=>c.match(event.request)).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});

