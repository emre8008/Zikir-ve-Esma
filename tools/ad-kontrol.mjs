// İçe aktarılması unutulmuş adları bulur. Test derlemesi bütün adları genel alana açtığı için bu hata testlerde görünmez.
import { spawnSync } from "node:child_process";
const r = spawnSync("npx", ["tsc", "--noEmit", "--allowJs", "--checkJs", "-p", "."], {
  encoding: "utf8",
  maxBuffer: 1e8,
});
if (r.error || r.status === null) throw r.error || new Error("tsc çalışmadı");
// 2304/2552: böyle bir ad yok; 2305/2614/2724: modül bu adı dışa vermiyor; 2307: dosya yok
const T = r.stdout.split("\n").filter((x) => /error TS\d+/.test(x)),
  // Barındıran sayfanın ve derlemenin sağladığı adlar
  BILINEN = /name '(claude|__SURUM__|__DOSYALAR__)'/,
  E = T.filter((x) => /error TS(2304|2552|2305|2307|2614|2724)\b/.test(x) && !BILINEN.test(x));
console.log(E.join("\n") || "Ad kontrolü temiz");
process.exit(E.length ? 1 : 0);
