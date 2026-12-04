const CACHE_NAME = "aniline-shell-v3";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window", includeUncontrolled: true }))
      .then((clients) => {
        for (const client of clients) {
          client.postMessage({ type: "ANILINE_SW_RESET" });
        }
      })
      .catch(() => {})
  );
});

self.addEventListener("fetch", (event) => {
  // Network-only passthrough; no caching while debugging/local.
});
