/* Günün âyeti seçkisini kuran.json'dan harfi harfine alır; Ana Sayfa'nın büyük dosyayı yüklemesi gerekmez.
   Ölçüt: kısa ve tek başına anlaşılır âyetler. Kullanım: node tools/gunun-ayeti-hazirla.cjs */
const fs = require("fs"),
  path = require("path"),
  D = path.join(__dirname, "../src/content/");
const SECKI =
  "2:152 2:153 2:186 3:8 3:134 3:139 4:86 5:8 6:162 7:56 7:199 7:205 13:28 14:41 15:49 16:90 16:97 16:128 17:80 20:114 23:118 28:77 29:69 31:17 31:18 33:41 33:56 35:15 39:53 41:34 42:43 49:10 50:16 55:60 73:8 94:6 99:7";
const { sureler } = JSON.parse(fs.readFileSync(D + "kuran.json", "utf8"));
const L = SECKI.split(" ").map((k) => {
  const [s, a] = k.split(":").map(Number);
  return [s, a, sureler[s - 1].ad, ...sureler[s - 1].ayet[a - 1]];
});
fs.writeFileSync(D + "gunun-ayeti.json", "[\n" + L.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
console.log(L.length + " âyet");
