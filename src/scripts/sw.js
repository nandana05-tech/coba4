import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { BASE_URL } from './config';

// Do precaching
precacheAndRoute(self.__WB_MANIFEST);


// ==========================
// 1️⃣ Caching untuk file internal (HTML, JS, CSS, dll)
// ==========================
registerRoute(
  ({ request }) =>
    request.destination === 'document' ||
    request.destination === 'script' ||
    request.destination === 'style',
  new StaleWhileRevalidate({
    cacheName: 'berbagi-cerita-assets',
  }),
);

// ==========================
// 2️⃣ Caching untuk API Cerita Dicoding (https://story-api.dicoding.dev/v1/stories)
// ==========================
registerRoute(
  ({ url }) =>
    url.origin === 'https://story-api.dicoding.dev' &&
    url.pathname.startsWith('/v1/stories'),
  new NetworkFirst({
    cacheName: 'dicoding-story-api',
    networkTimeoutSeconds: 5, // fallback ke cache jika jaringan lambat
  }),
);

// ==========================
// 3️⃣ Caching untuk gambar cerita dari API
// ==========================
registerRoute(
  ({ request, url }) =>
    request.destination === 'image' &&
    url.origin === 'https://story-api.dicoding.dev',
  new StaleWhileRevalidate({
    cacheName: 'dicoding-story-images',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200], // hanya simpan response valid
      }),
    ],
  }),
);

// ==========================
// 4️⃣ Caching untuk tile peta (OpenStreetMap & OpenTopoMap)
// ==========================
registerRoute(
  ({ url }) =>
    url.origin.includes('tile.openstreetmap.org') ||
    url.origin.includes('tile.opentopomap.org'),
  new CacheFirst({
    cacheName: 'leaflet-map-tiles',
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  }),
);

// ==========================
// 5️⃣ Caching untuk font eksternal (Google Fonts)
// ==========================
// registerRoute(
//   ({ url }) =>
//     url.origin === 'https://fonts.googleapis.com' ||
//     url.origin === 'https://fonts.gstatic.com',
//   new CacheFirst({
//     cacheName: 'google-fonts',
//   }),
// );


self.addEventListener("push", (event) => {
  const data = event.data.json();
  self.registration.showNotification(data.title, data.options);
});

