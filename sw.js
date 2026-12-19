/* Weak heart, Strong will — Service Worker
   アプリ一式をキャッシュし、2回目以降はオフラインでも遊べるようにする。
   ゲームを更新したときは CACHE_NAME のバージョンを上げること。 */
const CACHE_NAME = "wh-cache-v142";
const BGM_CACHE = "wh-bgm-cache-v2"; // BGMは通常版上げで消さない（再取得を避ける。M5）。v141は全曲差し替えのため wh-bgm-cache-v2 に上げて旧曲キャッシュを破棄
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
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== BGM_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return; // GET以外は素通り
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // 他オリジンは素通り
  if (url.pathname.endsWith("/sw.js")) return; // 第18次 X1: 更新チェック（ページ側の版数照合）が古いキャッシュで誤判定しないよう、sw.js 自身は常にネットワークへ
  const isBgm = url.pathname.includes("/bgm/") && url.pathname.endsWith(".mp3");
  event.respondWith(
    caches.match(req, { ignoreSearch: true, cacheName: isBgm ? BGM_CACHE : CACHE_NAME }).then((hit) => {
      if (hit) return hit; // キャッシュ優先
      return fetch(req).then((res) => {
        // 206（Range部分応答）はcache.putできないため保存しない
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(isBgm ? BGM_CACHE : CACHE_NAME)
            .then((cache) => cache.put(req, copy))
            .catch(() => {});
        }
        return res;
      });
    })
  );
});
