const CACHE_NAME = "virement-gag-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./logo-ca.png",
  "./logo-bnp.png",
  "./logo-revolut.png",
  "./logo-hsbc.png",
  "./logo-pennylane.png",
  "./logo-cb-visa-mc.png",
  "./apple-pay.mp3",
  "./apple-pay.wav",
  "./apple-pay-failed.mp3"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(ASSETS).catch(function () {});
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (response) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(event.request, copy).catch(function () {});
        });
        return response;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});
