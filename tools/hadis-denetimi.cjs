/* sources.json'daki hadis numaralarını eserlerin Arapça metniyle karşılaştırır. Veri uygulamaya girmez.
   Kullanım: node tools/hadis-denetimi.cjs <klasör>   (klasörde fawazahmed0/hadith-api ara-*.json dosyaları) */
const fs = require("fs"),
  path = require("path");
const dizin = process.argv[2];
if (!dizin) throw new Error("Klasör gerekli");
const DOSYA = {
  Buhârî: "bukhari",
  Müslim: "muslim",
  "Ebû Dâvûd": "abudawud",
  Tirmizî: "tirmidhi",
  Nesâî: "nasai",
  "İbn Mâce": "ibnmajah",
  Muvatta: "malik",
};
/** Madde → hadiste birlikte geçmesi gereken ayırt edici ifadeler */
const IFADE = {
  b1: ["على ذكرك وشكرك وحسن عبادتك"],
  h20: ["على ذكرك وشكرك وحسن عبادتك"],
  t1: ["سبحان الله وبحمده", "مائة مرة", "زبد البحر"],
  t2: ["عدد خلقه", "ومداد كلماته"],
  s3: ["عدد خلقه", "ومداد كلماته"],
  t4: ["عياش", "لا شريك له", "رقبة"],
  t6: ["كما ينبغي لجلال وجهك"],
  i1: ["سيد الاستغفار", "الجنة"],
  i5: ["ذنبي كله", "دقه وجله"],
  h11: ["مقلب القلوب", "ثبت قلبي", "أكثر|يكثر"],
  a1: ["السبع المثاني", "أعظم"],
  a11: ["الجحفة|كفيه", "أعوذ برب الفلق"],
  d4: ["حسبي الله لا إله إلا هو", "سبع مرات"],
  d9: ["لا إله إلا أنت سبحانك إني كنت من الظالمين"],
  h13: ["الأحد الصمد", "لم يلد", "باسمه الأعظم"],
  h17: ["بوجه الله الكريم", "لا يجاوزهن بر"],
  h21: ["ما سألك منه نبيك"],
  x3: ["ثلاث آيات من آخر سورة الحشر", "سبعين ألف ملك"],
  x5: ["الكسل والهرم", "والمأثم والمغرم"],
  x7: ["وألجأت ظهري", "الفطرة"],
  x8: ["يا عباس", "خمس عشرة مرة", "خمس وسبعون|خمسة وسبعون"],
  y1: ["قلب القرآن يس"],
  y4: ["عذاب القبر|ثلاثون آية"],
  z5: ["خطيئتي وجهلي", "هزلي"],
  z30: ["لا أحصي ثناء عليك", "كما أثنيت على نفسك"],
};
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
    .replace(/\s+/g, " ")
    .trim();
const eser = {};
for (const [ad, d] of Object.entries(DOSYA))
  eser[ad] = JSON.parse(fs.readFileSync(path.join(dizin, `ara-${d}.json`), "utf8")).hadiths;
const maddeler = JSON.parse(fs.readFileSync(path.join(__dirname, "../src/content/sources.json"), "utf8")).maddeler;
let tamam = 0,
  hata = 0;
for (const [id, m] of Object.entries(maddeler))
  for (const h of m.hadis || []) {
    const [, ad, no] = h.match(/^(.+) (\d+)$/) || [];
    // Müslim'de Abdülbâkî numarası, ötekilerde eserin sıra numarası
    const aday = (eser[ad] || []).filter(
      (x) => (ad === "Müslim" ? Math.floor(x.arabicnumber) : x.hadithnumber) === Number(no),
    );
    const uygun =
      IFADE[id] && aday.some((x) => IFADE[id].every((p) => p.split("|").some((q) => n(x.text).includes(n(q)))));
    if (uygun) tamam++;
    else {
      hata++;
      console.log("UYUŞMADI", id, h);
    }
  }
console.log(`${tamam} numara uyuştu, ${hata} uyuşmadı`);
process.exitCode = hata ? 1 : 0;
