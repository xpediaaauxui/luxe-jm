const CACHE_NAME = "luxe-jm-v4";
const APP_SHELL = [
  "./",
  "./index.html",
  "./styles.css?v=2",
  "./script.js?v=3",
  "./data/perfumes.json",
  "./manifest.webmanifest",
  "./assets/logo-luxe-jm.jpg",
  "./assets/fondo-textura.jpeg",
  "./assets/eros-najim-referencia.jpeg",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // El Service Worker siempre debe actualizarse desde la red.
  if (url.origin === self.location.origin && url.pathname.endsWith("/service-worker.js")) {
    return;
  }

  // Para el JSON del catálogo: intenta actualizar desde red y usa caché si no hay conexión.
  if (url.origin === self.location.origin && url.pathname.endsWith("/data/perfumes.json")) {
    event.respondWith(
      fetch(request).then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => caches.match(request))
    );
    return;
  }

  // App shell y recursos externos (Bootstrap / fuentes): caché primero, red como respaldo.
  if (url.origin === self.location.origin || url.hostname.includes("jsdelivr.net") || url.hostname.includes("googleapis.com") || url.hostname.includes("gstatic.com")) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (response && (response.ok || response.type === "opaque")) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
