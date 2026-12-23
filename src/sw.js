// Derlemede vite.config.js sürümü ve dosya listesini doldurur; çıktı dist/sw.js olur.
const PREFIX = "zikirmatik-",
  CACHE = PREFIX + __SURUM__;
const ASSETS = __DOSYALAR__;
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(async (c) => {
        // Tarayıcının kendi önbelleğindeki eski sayfa yeni sürüme karışmasın: her dosya sunucuya sorulur
        await c.addAll(ASSETS.map((u) => new Request(u, { cache: "no-cache" })));
        // Yayın sırasında sunucu eski sayfayı verirse kurulum bırakılır; tarayıcı sonra yeniden dener
        const s = await (await c.match("./index.html")).text();
        const js = ASSETS.find((u) => /assets\/index-.*\.js$/.test(u));
        if (js && !s.includes(js.slice(2))) throw new Error("sayfa ve sürüm uyuşmuyor");
      })
      .catch(async (e) => {
        await caches.delete(CACHE);
        throw e;
      })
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
// Önce telefondaki kopya: açılış ağı beklemez. Yeni sürüm sw.js değişince arkada iner.
const KOK = new URL("./", location.href).pathname;
self.addEventListener("fetch", (e) => {
  const req = e.request,
    u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin) return;
  const sayfa = req.mode === "navigate" && (u.pathname === KOK || u.pathname === KOK + "index.html");
  e.respondWith(
    (async () => {
      const c = await caches.open(CACHE),
        r = await c.match(sayfa ? "./index.html" : req);
      if (r) return r;
      try {
        return await fetch(req);
      } catch (err) {
        return (req.mode === "navigate" && (await c.match("./index.html"))) || Response.error();
      }
    })(),
  );
});
