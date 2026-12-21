// Kaynak dosyasındaki âyet numaralarını Kur'an okunuş verisiyle karşılaştırır (yalnızca denetim; veri uygulamaya girmez).
// Kullanım: npm pack quran-json@3.1.2 && tar xzf quran-json-3.1.2.tgz
//           node tools/ayet-denetimi.cjs package/dist/quran_transliteration.json
const oku = (p) => JSON.parse(require("fs").readFileSync(p, "utf8"));
const kok = __dirname + "/../src/content/";
const K = oku(process.argv[2]),
  maddeler = oku(kok + "library.json"),
  kaynak = oku(kok + "sources.json").maddeler;
// İki yazım düzenini ortak ünsüz iskeletine indirger
const iskelet = (t) => {
  t = t.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");
  for (const [a, b] of [
    ["sh", "s"],
    ["th", "s"],
    ["dh", "z"],
    ["kh", "h"],
    ["gh", "g"],
    ["j", "c"],
    ["q", "k"],
    ["w", "v"],
  ])
    t = t.replaceAll(a, b);
  return t
    .replace(/[^a-z]|[aeiouy]/g, "")
    .replace(/[dt]/g, "z")
    .replace(/(.)\1+/g, "$1");
};
const parca = (t) => {
  const s = iskelet(t),
    g = new Set();
  for (let i = 0; i + 4 <= s.length; i++) g.add(s.slice(i, i + 4));
  return g;
};
const ayetler = (r, kay = 0) => {
  const [s, a] = r.split(":"),
    [b, e = b] = a.split("-").map(Number),
    v = K[s - 1].verses,
    n = v.length;
  if (e > n || b < 1) throw new Error("geçersiz âyet: " + r);
  return v
    .slice(b - 1, e)
    .map((x) => v[(x.id - 1 + kay) % n].transliteration)
    .join(" ");
};
const ortak = (a, b) => {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n;
};
let hata = 0,
  n = 0;
for (const m of maddeler) {
  const refs = kaynak[m[1]].ayet;
  if (!refs) continue;
  // Madde birden çok parçadan oluşabilir: her âyet, en iyi uyan parçayla ölçülür
  const P = [m[2], ...m[2].split(/[;·.…]/)].map(parca).filter((x, i) => !i || x.size > 3);
  const uyum = (G) => Math.max(...P.map((T) => ortak(T, G) / Math.min(T.size, G.size || 1)));
  for (const r of refs) {
    n++;
    const G = parca(ayetler(r)),
      o = uyum(G);
    // Komşu âyetler aynı ölçüde uyuyorsa eşleşme ayırt edici değildir
    const kom = r.includes("-")
      ? 0
      : Math.max(
          ...[1, -1].map((k) => {
            const v = K[r.split(":")[0] - 1].verses.length,
              H = parca(ayetler(r, (k + v) % v));
            return uyum(H);
          }),
        );
    if (o < 0.4 || kom * 2 > o) {
      hata++;
      console.log("UYUŞMUYOR", m[1], r, o.toFixed(2), "komşu", kom.toFixed(2));
    }
  }
}
console.log(n + " âyet aralığı, " + hata + " uyuşmazlık");
process.exitCode = hata ? 1 : 0;
