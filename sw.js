/* Weak heart, Strong will — Service Worker
   アプリ一式をキャッシュし、2回目以降はオフラインでも遊べるようにする。
   ゲームを更新したときは CACHE_NAME のバージョンを上げること。 */
const CACHE_NAME = "wh-cache-v139";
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
  "./portraits/ho4-default.png",
  "./portraits/ho5-default.png",
  "./portraits/yasuda-normal.png",
  "./portraits/yasuda-smile.png",
  "./portraits/yasuda-smug.png",
  "./portraits/yasuda-laugh.png",
  "./portraits/yasuda-shy.png",
  "./portraits/yasuda-serious.png",
  "./portraits/yasuda-closed.png",
  "./portraits/yasuda-surprise.png",
  "./portraits/yasuda-shock.png",
  "./portraits/yasuda-shout.png",
  "./portraits/yasuda-angry.png",
  "./portraits/yasuda-despair.png",
  "./portraits/yasuda-shadow.png",
  "./portraits/akina-normal.png",
  "./portraits/akina-smile.png",
  "./portraits/akina-cry.png",
  "./portraits/akina-blood.png"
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
  if (url.pathname.endsWith("/sw.js")) return; // 第18次 X1: 更新チェック（ページ側の版数照合）が古いキャッシュで誤判定しないよう、sw.js 自身は常にネットワークへ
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
