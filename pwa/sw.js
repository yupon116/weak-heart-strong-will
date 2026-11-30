/* Weak heart, Strong will — Service Worker
   アプリ一式をキャッシュし、2回目以降はオフラインでも遊べるようにする。
   ゲームを更新したときは CACHE_NAME のバージョンを上げること。 */
const CACHE_NAME = "wh-cache-v1";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-512-maskable.png",
  "./trailer-title.png",
  "./portraits/ho1-default.png",
  "./portraits/ho2-default.png",
  "./portraits/ho3-default.png",
  "./portraits/ho4-default.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return; // GET以外は素通り
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 他オリジンは素通り
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit; // キャッシュ優先
      return fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
