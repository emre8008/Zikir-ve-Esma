import { okuDugmesi } from "../../ui/sesli-oku.ts";
import { $, S } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { foot, secT } from "../../ui/controls.js";
import { anlam, ayetSheet, sureAc } from "./reader.ts";
import { metinle } from "./quran.ts";
import { ESER, sure } from "./text.ts";

/** Seçim ölçütü nesneldir: hastalıkla ilgili iki niyaz ve okunuşunda "şifa/yeşfî" geçen bütün âyetler (test denetler) */
export const NIYAZ: [number, number, string][] = [
  [26, 80, "Hz. İbrâhim’in sözü"],
  [21, 83, "Hz. Eyyûb’un niyazı"],
  [21, 84, "Niyazına verilen karşılık"],
];
export const SIFA: [number, number][] = [
  [9, 14],
  [10, 57],
  [16, 69],
  [17, 82],
  [41, 44],
];
function kart(s: number, a: number, ne = ""): HTMLElement {
  const k = `${s}:${a}`,
    v = sure(s).ayet[a - 1],
    d = mk("article", "card gkart"),
    sira = mk("div", "ssira"),
    sec = mk("button", "ano", (S.kFav[k] ? "★ " : "") + `${sure(s).ad} ${k}`),
    ac = mk("button", "ano", "Sûrede aç");
  sec.setAttribute("aria-label", `${sure(s).ad} ${k}, seçenekler`);
  sec.onclick = () => ayetSheet(s, a);
  ac.onclick = () => sureAc(s, a);
  sira.append(
    sec,
    ac,
    okuDugmesi(() => d),
  );
  if (ne) d.append(mk("p", "rsub", ne));
  d.append(mk("p", "kok", v[0]), anlam(v[1]), sira);
  return d;
}
export function renderSifa(): void {
  const h = $("catb") as HTMLElement,
    st = h.dataset.g === "sifa" ? h.scrollTop : 0;
  h.innerHTML = "";
  h.dataset.g = "sifa";
  ($("cnt2") as HTMLElement).textContent = "Şifa âyetleri";
  h.append(
    mk("h1", "lg", "Şifa âyetleri"),
    mk("p", "cap", "Hz. İbrâhim ve Hz. Eyyûb’un hastalıkla ilgili sözleri ve “şifa” kelimesinin geçtiği âyetler."),
  );
  metinle(h, () => {
    h.append(
      secT("Peygamberlerin dilinden"),
      ...NIYAZ.map(([s, a, ne]) => kart(s, a, ne)),
      secT("“Şifa” geçen âyetler"),
      ...SIFA.map(([s, a]) => kart(s, a)),
      foot(
        `Okunuş ve anlam: ${ESER}. Kitapta bu âyetler için okuma sayısı ya da belirli bir hastalık belirtilmediğinden burada da yazılmadı.`,
      ),
      foot("Bu bölüm tıbbi tedavinin yerine geçmez."),
    );
    h.scrollTop = st;
  });
}
