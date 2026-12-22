import { defineConfig } from "vite";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

// Hadis bölümü: HadeethEnc izni gelene kadar kapalı. true yapılınca bütün ekranlarıyla geri gelir.
const HADIS_ACIK = false;
/** Kapalıyken hadis metinleri çıktıya hiç girmez; arayüz boş listeyi görüp bölümü gizler. */
function hadissiz() {
  return {
    name: "hadissiz",
    enforce: "pre",
    transform: (kod, id) =>
      id.endsWith("/hadis.json") ? { code: JSON.stringify({ ...JSON.parse(kod), hadisler: [] }), map: null } : null,
  };
}

// Çevrimdışı çalışma: tüm çıktı dosyalarını sw.js'e yazar. İçerik değişince sürüm de değişir.
function serviceWorker() {
  return {
    name: "zikirmatik-sw",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const pub = readdirSync("public");
      const h = createHash("sha256");
      for (const k of Object.keys(bundle).sort()) h.update(k).update(bundle[k].code ?? bundle[k].source);
      for (const f of pub) h.update(f).update(readFileSync("public/" + f));
      const kaynak = readFileSync("src/sw.js", "utf8");
      const surum = h.update(kaynak).digest("hex").slice(0, 10);
      const dosyalar = ["./", ...[...Object.keys(bundle), ...pub].map((f) => "./" + f)];
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: kaynak
          .replace("__SURUM__", JSON.stringify(surum))
          .replace("__DOSYALAR__", JSON.stringify([...new Set(dosyalar)])),
      });
    },
  };
}

// Yalnızca kendi kodu çalışır, yalnızca kendi dosyalarına bağlanır. Geliştirme sunucusunda uygulanmaz.
function guvenlikIlkesi() {
  const ilke = [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");
  return {
    name: "guvenlik-ilkesi",
    apply: "build",
    transformIndexHtml: () => [
      { tag: "meta", attrs: { "http-equiv": "Content-Security-Policy", content: ilke }, injectTo: "head-prepend" },
      { tag: "meta", attrs: { name: "referrer", content: "no-referrer" }, injectTo: "head-prepend" },
    ],
  };
}

export default defineConfig(({ mode }) => ({
  base: "./",
  build: {
    outDir: mode.startsWith("test") ? "dist-" + mode : "dist",
    target: ["es2022", "safari16.4"],
    assetsInlineLimit: 0,
  },
  plugins: [
    !HADIS_ACIK && mode !== "test-hadis" && hadissiz(),
    serviceWorker(),
    guvenlikIlkesi(),
    mode.startsWith("test") && {
      name: "test-globals",
      transformIndexHtml: {
        order: "pre",
        handler: (h) => h.replace("</body>", '<script type="module" src="/src/app/test-globals.js"></script></body>'),
      },
    },
  ],
}));
