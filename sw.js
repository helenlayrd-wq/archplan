const cacheName = "archplan-pages-96b3aeaf428c6182";
const assets = [
  "./index.html",
  "./archplan.svg",
  "./manifest.webmanifest",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
].map((x) => new URL(x, self.location.href).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) => c.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const path = url.origin + url.pathname;
  const key =
    path === new URL("./", self.location.href).href ? assets[0] : path;
  if (!assets.includes(key)) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      try {
        const hit = await cache.match(key);
        if (hit) return hit;
        return await fetch(key);
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
