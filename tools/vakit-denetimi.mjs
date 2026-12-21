/* Vakit hesabını resmî takvimle karşılaştırır. Kullanım: node tools/vakit-denetimi.mjs <takvim.json>
   Biçim: {"İstanbul":{"2026-12-22":["06:47",…6 vakit]}}. Takvim verisi depoya konmaz. */
import fs from "fs";
const { vakitler, saat } = await import("../src/services/times.ts");
const Y = JSON.parse(fs.readFileSync(new URL("../src/content/yerler.json", import.meta.url))),
  D = JSON.parse(fs.readFileSync(process.argv[2])),
  dk = (s) => +s.slice(0, 2) * 60 + +s.slice(3),
  V = ["İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"];
const buyuk = [];
for (const [ad, G] of Object.entries(D)) {
  const k = Y.find((x) => !x[1] && x[0].toLocaleLowerCase("tr") === ad.toLocaleLowerCase("tr"));
  if (!k) {
    console.log("yok", ad);
    continue;
  }
  const F = V.map(() => ({}));
  for (const [g, L] of Object.entries(G)) {
    const H = vakitler({ ad, lat: k[2], lng: k[3], dilim: "Europe/Istanbul" }, new Date(g + "T09:00:00Z"));
    H.forEach((v, i) => {
      const f = dk(saat(v.an, "Europe/Istanbul")) - dk(L[i]);
      F[i][f] = (F[i][f] || 0) + 1;
      if (Math.abs(f) > 2) buyuk.push([ad, g, V[i], L[i], f]);
    });
  }
  console.log(
    ad,
    Object.keys(G).length,
    "gün |",
    F.map(
      (o, i) =>
        V[i] +
        " " +
        Object.entries(o)
          .sort((a, b) => a[0] - b[0])
          .map(([f, n]) => f + ":" + n)
          .join(" "),
    ).join(" | "),
  );
}
console.log(">2 dk:", buyuk.length, buyuk.slice(0, 12).join(" ; "));
process.exitCode = buyuk.length ? 1 : 0;
