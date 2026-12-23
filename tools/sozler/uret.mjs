// tools/sozler/*.txt dosyalarından src/content/sozler/sozler.json üretir. Kullanım: node tools/sozler/uret.mjs
// Kimlik asıl metin parçasından gelir: Türkçesi düzeltilse de favoriler ve notlar yerinde kalır.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
const KOK = new URL("./", import.meta.url),
  KONU =
    "sevgi ask sabir sukur tevekkul vefa merhamet nefis temiz tevazu ken dunya olum insan ilim hakikat tefekkur huzur kalp".split(
      " ",
    ),
  kaynaklar = [],
  sozler = [],
  kimlik = new Set(),
  metinler = new Set();
const hata = (m) => {
  throw new Error(m);
};
for (const f of readdirSync(KOK)
  .filter((x) => x.endsWith(".txt"))
  .sort()) {
  let k = -1,
    no = "";
  readFileSync(new URL(f, KOK), "utf8")
    .split("\n")
    .forEach((l, i) => {
      l = l.trim();
      if (!l || l[0] === "#") return;
      const yer = f + ":" + (i + 1),
        a = l.split("|").map((x) => x.trim().replaceAll("\\n", "\n"));
      if (l[0] === "@") {
        const [kim, d, eser] = [a[0].slice(1), a[1], a[2]];
        if (a.length !== 4 || !"erd".includes(d)) hata("Başlık bozuk " + yer);
        no = a[3];
        k = kaynaklar.findIndex((x) => x.kim === kim && x.eser === eser && x.d === d);
        if (k < 0) k = kaynaklar.push({ kim, eser, d, ...(/^[34]-turkce/.test(f) || d === "d" ? {} : { c: 1 }) }) - 1;
        return;
      }
      const [asil, konu, t, sor, dus, adim] = a;
      if (a.length !== 6 || a.slice(1).some((x) => !x)) hata("Eksik alan " + yer);
      if (!KONU.includes(konu)) hata("Bilinmeyen konu " + konu + " " + yer);
      const id = createHash("sha1")
        .update(asil === "-" ? t : no + "|" + asil)
        .digest("hex")
        .slice(0, 8);
      if (kimlik.has(id) || metinler.has(t)) hata("Yinelenen söz " + yer);
      kimlik.add(id);
      metinler.add(t);
      sozler.push([id, k, konu, t, sor, dus, adim]);
    });
}
mkdirSync(new URL("../../src/content/sozler/", KOK), { recursive: true });
writeFileSync(
  new URL("../../src/content/sozler/sozler.json", KOK),
  JSON.stringify({ kaynaklar, sozler }, null, 1) + "\n",
);
const say = (d) => sozler.filter((s) => kaynaklar[s[1]].d === d).length,
  boy = sozler.map((s) => s[3].length).sort((a, b) => a - b);
console.log(
  `${sozler.length} söz: ${say("e")} eserden, ${say("r")} rivayet, ${say("d")} doğrulanamadı; ${new Set(kaynaklar.map((x) => x.kim)).size} ad; en uzun ${boy.at(-1)}, %90 ${boy[Math.floor(boy.length * 0.9)]} harf`,
);
console.log(KONU.map((x) => x + " " + sozler.filter((s) => s[2] === x).length).join(", "));
