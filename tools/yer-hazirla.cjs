/* Türkiye il ve ilçe koordinatları: GeoNames (CC BY 4.0), npm "cities.json" paketinden.
   Kullanım: node tools/yer-hazirla.cjs <cities.json paket klasörü> */
const fs = require("fs"),
  path = require("path");
const d = process.argv[2];
if (!d) throw new Error("Paket klasörü gerekli");
const oku = (f) => JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
const nz = (s) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z]/g, "");
/** Kaynaktaki il adı → Türkçe adı */
const AD = { Istanbul: "İstanbul", Canakkale: "Çanakkale", Hakkâri: "Hakkâri" };
/** Adı ilden farklı olan il merkezleri */
const MERKEZ = { Hatay: "Antakya", Sakarya: "Adapazarı", Kocaeli: "İzmit" };
const sehir = oku("cities.json").filter((x) => x.country === "TR"),
  iller = oku("admin1.json").filter((x) => x.code.startsWith("TR.")),
  ilce = oku("admin2.json").filter((x) => x.code.startsWith("TR."));
const km = (a, b) => Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 111 * Math.cos((a.lat * Math.PI) / 180));
const orta = (d) => d.map(Number).sort((a, b) => a - b)[d.length >> 1];
/** İlçe kodundaki yerleşimlerin ortancası */
const merkezi = (k, a2) => {
  const t = sehir.filter((x) => x.admin1 === k && x.admin2 === a2);
  return t.length ? { lat: orta(t.map((x) => x.lat)), lng: orta(t.map((x) => x.lng)) } : null;
};
/** Kaynakta eski ya da hatalı yazılmış ilçe adları; "" olan ilçe değildir */
const ILCE = { "Muradiye / Berkri": "Muradiye", Şemdinni: "Şemdinli", "Doski Aşireti Bölgesi": "" };
const yuvarla = (x) => Math.round(+x * 1000) / 1000,
  L = [],
  yok = [],
  tahmini = [];
for (const i of iller) {
  const k = i.code.slice(3),
    ham = i.name.replace(/ Province$/, ""),
    il = AD[ham] || ham,
    // Aynı adlı köyler var (ör. Kadıköy): ilçe kodu tutmalı ya da ilçenin yerleşimlerine yakın olmalı
    bul = (ad, a2) => {
      const o = merkezi(k, a2),
        t = sehir.filter((x) => x.admin1 === k && nz(x.name) === nz(ad)),
        s = t.filter((x) => x.admin2 === a2 || (o && km(o, x) < 15)).sort((x, y) => (o ? km(o, x) - km(o, y) : 0))[0];
      if (!s && o) tahmini.push(ad + "/" + il);
      return s || o;
    };
  const ilceler = ilce.filter((x) => x.code.startsWith(i.code + ".")),
    mAd = MERKEZ[il] || il,
    mA2 = ilceler.find((x) => [nz(mAd), "merkez", nz(il) + "merkez"].includes(nz(x.name.replace(/ İlçesi$/, ""))));
  const adaylar = sehir.filter((x) => x.admin1 === k && nz(x.name) === nz(mAd)),
    m = adaylar.find((x) => x.admin2 === mA2?.code.split(".")[2]) || (adaylar.length === 1 ? adaylar[0] : null);
  if (!m) throw new Error("İl merkezi belirsiz: " + il + " " + JSON.stringify(adaylar));
  L.push([il, "", yuvarla(m.lat), yuvarla(m.lng)]);
  for (const c of ilceler) {
    const ham2 = c.name.replace(/ (İlçesi|District)$/, ""),
      ad = ILCE[ham2] ?? ham2;
    if (!ad || nz(ad) === nz(il) || /merkez/i.test(ad)) continue;
    const s = bul(ad, c.code.split(".")[2]);
    if (s) L.push([ad, il, yuvarla(s.lat), yuvarla(s.lng)]);
    else yok.push(ad + "/" + il);
  }
}
L.sort(
  (a, b) =>
    (a[1] || a[0]).localeCompare(b[1] || b[0], "tr") || a[1].length - b[1].length || a[0].localeCompare(b[0], "tr"),
);
if (L.filter((x) => !x[1]).length !== 81) throw new Error("81 il olmalı");
if (L.some((x) => x[2] < 35.8 || x[2] > 42.2 || x[3] < 25.6 || x[3] > 44.9))
  throw new Error("Türkiye dışında koordinat");
const c = path.join(__dirname, "../src/content/yerler.json");
fs.writeFileSync(c, "[\n" + L.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
console.log(
  L.length +
    " yer; koordinatı bulunamayan ilçe " +
    yok.length +
    ": " +
    yok.join(", ") +
    "\nyerleşimlerinin ortancası kullanılan " +
    tahmini.length +
    ": " +
    tahmini.join(", "),
);
