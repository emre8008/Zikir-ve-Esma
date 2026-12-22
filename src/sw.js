// Derlemede vite.config.js sürümü ve dosya listesini doldurur; çıktı dist/sw.js olur.
const PREFIX = "zikirmatik-",
  CACHE = PREFIX + __SURUM__;
const ASSETS = __DOSYALAR__;
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});
// Aynı alan adındaki (ör. github.io) başka uygulamaların önbelleklerine dokunma
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x.startsWith(PREFIX) && x !== CACHE).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  );
});
const fromCache = async (req) => {
  const c = await caches.open(CACHE);
  return (await c.match(req)) || (req.mode === "navigate" ? c.match("./index.html") : undefined);
};
// Önce ağ; ağ yoksa ya da sunucu hata verirse önbellek. Yalnızca başarılı yanıtlar saklanır.
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    (async () => {
      let r;
      try {
        r = await fetch(req);
      } catch (err) {
        return (await fromCache(req)) || Response.error();
      }
      if (r.status >= 500) return (await fromCache(req)) || r;
      if (r.status === 200 && r.type === "basic") {
        const copy = r.clone();
        e.waitUntil(
          caches
            .open(CACHE)
            .then((c) => c.put(req, copy))
            .catch(() => {}),
        );
      }
      return r;
    })(),
  );
});
