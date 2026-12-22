// public/icon.svg'den PNG simgeleri üretir. Çalıştırma: node tools/simge-hazirla.cjs (Playwright gerekir)
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path");
const PUB = path.join(__dirname, "../public"),
  svg = fs.readFileSync(PUB + "/icon.svg", "utf8"),
  dolu = svg.replace(' rx="22"', ""), // iPhone ve Android köşeyi kendi yuvarlar
  maske = dolu.replace("translate(9 9.500) scale(.82)", "translate(18 18.500) scale(.64)"); // Android'in güvenli alanı
(async () => {
  const b = await chromium.launch();
  for (const [ad, n, s] of [
    ["icon-32", 32, svg],
    ["icon-180", 180, dolu],
    ["icon-192", 192, dolu],
    ["icon-512", 512, dolu],
    ["icon-maske-512", 512, maske],
  ]) {
    const p = await b.newPage({ viewport: { width: n, height: n } });
    await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${s}`);
    await p.screenshot({ path: `${PUB}/${ad}.png`, omitBackground: true });
  }
  await b.close();
})();
