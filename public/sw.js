// Minimal offline-first service worker.
// This caches the app shell so the POS UI itself loads without network.
// The Google Sheets sync (see lib/queue/sync-engine.ts) is handled
// separately with an IndexedDB queue, NOT via this service worker's
// Background Sync — see the README for why.

const CACHE_NAME = "kasir-laundry-shell-v1";
const APP_SHELL = ["/", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  // Never cache Apps Script calls — those must always hit the network
  // (or fail explicitly, so the app can queue them instead).
  if (request.url.includes("script.google.com")) return;

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request)
          .then((response) => {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            return response;
          })
          .catch(() => caches.match("/"))
    )
  );
});
