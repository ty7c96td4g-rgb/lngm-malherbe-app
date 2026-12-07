const CACHE = "lngm-malherbe-github-v1";
const CORE = [
  "./", "./index.html", "./styles.css", "./script.js",
  "./manifest.webmanifest", "./mentions-legales.html",
  "./confidentialite.html", "./cgv.html",
  "./icons/icon-192.png", "./icons/icon-512.png",
  "./assets/logo-visuel-lngm.webp", "./assets/collection-tshirts.webp",
  "./assets/collection-details.webp", "./assets/tshirt-noir.webp",
  "./assets/tshirt-blanc.webp", "./assets/casquette-1.webp",
  "./assets/casquette-2.webp"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    if (response && response.status === 200 && new URL(event.request.url).origin === self.location.origin) {
      const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match("./index.html"))));
});
