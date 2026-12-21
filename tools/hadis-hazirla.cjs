/* HadeethEnc Türkçe CSV'sinden seçili hadisleri src/content/hadis.json'a aktarır. Metin değiştirilmez.
   Kullanım: node tools/hadis-hazirla.cjs <tr.csv> <klasör>   (klasörde fawazahmed0/hadith-api ara-*.json)
   Numara, ancak hadisin Arapça sözü o numaradaki metinde aynen (üçlü kelime dizileriyle) geçiyorsa yazılır. */
const fs = require("fs"),
  path = require("path");
const [csv, dizin] = process.argv.slice(2);
if (!csv || !dizin) throw new Error("CSV ve klasör gerekli");
const KONULAR = {
  ahlak: "Güzel ahlak",
  insan: "İnsan ilişkileri",
  dua: "Dua ve zikir",
  kalp: "Kalp ve kulluk",
  ilim: "Kur’an ve ilim",
  gunluk: "Günlük hayat",
};
/** HadeethEnc kimlikleri; metinler Arapçasıyla okunarak seçildi */
const SECIM = {
  ahlak:
    "4308 5803 5371 5437 5351 4709 4939 5796 5866 8289 5439 3777 4559 3055 4717 10101 65869 3852 4928 5800 66255 5348 3716 5474 5545 4555 6984 5368",
  insan: "3361 5808 4243 5372 3135 3083 3360 5647 6103 3017 6469 6141",
  dua: "5382 5475 6211 5516 4201 4716 4808 4809 5470 5502 3596 5915 5488 5489 5329 8956 65092 5479 5886 65906 6274",
  kalp: "5449 3701 3702 3581 3591 4797 5814 66221 3475 3157 8900 3779 4205 3592 4963 3162 3733 65013 66219 3715 3508 5434",
  ilim: "10113 65055 5658 65566 65047 65043",
  gunluk: "5798 58122 58121 58123 8930 8960 5452 3795 5936",
};
const ESER = [
  ["bukhari", "Buhârî", "البخاري"],
  ["muslim", "Müslim", "مسلم"],
  ["abudawud", "Ebû Dâvûd", "داود"],
  ["tirmidhi", "Tirmizî", "الترمذي"],
  ["nasai", "Nesâî", "النسا"],
  ["ibnmajah", "İbn Mâce", "ماجه"],
];
const n = (x) =>
  x
    .normalize("NFD")
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ء/g, "")
    .replace(/[^\u0621-\u064a ]/g, " ")
    .trim()
    .split(/\s+/);
const uclu = (k) => k.slice(2).map((_, i) => k.slice(i, i + 3).join(" "));
/** Tırnaklı alanları da çözen küçük CSV okuyucu */
function oku(t) {
  const L = [];
  let r = [],
    a = "",
    q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c !== '"') a += c;
      else if (t[i + 1] === '"') a += t[i++];
      else q = false;
    } else if (c === '"') q = true;
    else if (c === "," || c === "\n") {
      r.push(a);
      a = "";
      if (c === "\n") {
        L.push(r);
        r = [];
      }
    } else if (c !== "\r") a += c;
  }
  return L;
}
const ham = oku(fs.readFileSync(csv, "utf8").replace(/^\uFEFF/, "") + "\n"),
  [, tarih, surum] = ham[0][0].match(/Last update: (\S+) \S+ \(v([\d.]+)\)/),
  bas = ham.findIndex((r) => r[0] === "id"),
  sutun = (r, ad) => r[ham[bas].indexOf(ad)];
const satir = new Map(ham.slice(bas + 1).map((r) => [r[0], r]));
const veri = Object.fromEntries(
  ESER.map(([k]) => [k, JSON.parse(fs.readFileSync(path.join(dizin, `ara-${k}.json`), "utf8")).hadiths]),
);
for (const k in veri) veri[k].forEach((h) => (h.u = new Set(uclu(n(h.text)))));
const temiz = (s) => s.trim().replace(/^\[|\]$/g, "");
const hadisler = [];
for (const [konu, ids] of Object.entries(SECIM))
  for (const id of ids.split(" ")) {
    const r = satir.get(id);
    if (!r) throw new Error("Bulunamadı: " + id);
    if (sutun(r, "grade_ar") !== "صحيح") throw new Error("Sahih değil: " + id);
    const ar = sutun(r, "hadith_text_ar"),
      t = sutun(r, "takhrij_ar"),
      soz = [...ar.matchAll(/[«"“]([^]+?)[»"”]/g)].map((m) => m[1]).sort((a, b) => b.length - a.length)[0] || ar,
      u = uclu(n(soz.length > 18 ? soz : ar)),
      no = [];
    for (const [k, ad, a] of ESER) {
      if (!t.includes(a) && !(t.includes("متفق") && (k === "bukhari" || k === "muslim"))) continue;
      const h = veri[k].find((x) => {
        const s = k === "muslim" ? x.arabicnumber : x.hadithnumber;
        return s && (k === "muslim" || Number.isInteger(s)) && u.every((y) => x.u.has(y));
      });
      if (h) no.push(`${ad} ${Math.floor(k === "muslim" ? h.arabicnumber : h.hadithnumber)}`);
    }
    if (!u.length || !no.length) throw new Error("Numara doğrulanamadı: " + id);
    hadisler.push({
      id,
      konu,
      metin: sutun(r, "hadith_text"),
      ar,
      rivayet: temiz(sutun(r, "takhrij")),
      derece: temiz(sutun(r, "grade")),
      no: no.slice(0, 2),
    });
  }
if (new Set(hadisler.map((h) => h.id)).size !== hadisler.length) throw new Error("Yinelenen hadis");
const cikti = path.join(__dirname, "../src/content/hadis.json");
fs.writeFileSync(
  cikti,
  `{"kaynak":"HadeethEnc.com","surum":${JSON.stringify(surum)},"tarih":${JSON.stringify(tarih)},\n"konular":${JSON.stringify(KONULAR)},\n"hadisler":[\n` +
    hadisler.map((h) => JSON.stringify(h)).join(",\n") +
    "\n]}\n",
);
console.log(hadisler.length + " hadis, sürüm " + surum);
