import { S, dk } from "../../core/state.js";
import { adOf } from "../../core/counts.js";
import { NL, mk } from "../../ui/dom.js";
import { type Dilim, dilimler, gunOnce } from "./summary.ts";

type Tur = "gun" | "hafta" | "ay";
const TURLER: [Tur, string, string][] = [
  ["gun", "Gün", "Son 7 gün"],
  ["hafta", "Hafta", "Son 8 hafta"],
  ["ay", "Ay", "Son 12 ay"],
];
let tur: Tur = "gun";
const say = (n: number) => n.toLocaleString(NL());

function cubuklar(L: Dilim[], baslik: string): HTMLElement {
  const kutu = mk("div", "bars"),
    enCok = Math.max(1, ...L.map((d) => d.n));
  kutu.setAttribute("role", "img");
  kutu.setAttribute("aria-label", baslik + ": " + L.map((d) => d.uzun + " " + say(d.n)).join(", "));
  L.forEach((d, i) => {
    const c = mk("div", "bc"),
      b = mk("i", i === L.length - 1 ? "td" : "");
    b.style.height = Math.max(6, (d.n / enCok) * 100) + "%";
    c.title = d.uzun + ": " + say(d.n);
    c.append(b, mk("small", "", d.ad));
    kutu.append(c);
  });
  return kutu;
}

/** Gün / hafta / ay çubukları ve son 35 günün ısı haritası */
export function appendCharts(h: HTMLElement): void {
  const kart = mk("div", "card grafik");
  const ciz = () => {
    kart.innerHTML = "";
    const seg = mk("div", "seg"),
      [, , baslik] = TURLER.find((t) => t[0] === tur)!,
      L = dilimler(tur),
      toplam = L.reduce((a, d) => a + d.n, 0);
    seg.style.setProperty("--n", String(TURLER.length));
    seg.style.setProperty("--i", String(TURLER.findIndex((t) => t[0] === tur)));
    TURLER.forEach(([k, ad]) => {
      const b = mk("button", k === tur ? "on" : "", ad);
      b.setAttribute("aria-pressed", String(k === tur));
      b.onclick = () => {
        tur = k;
        ciz();
      };
      seg.append(b);
    });
    kart.append(seg, mk("div", "sec", baslik + " · " + say(toplam)), cubuklar(L, baslik));
  };
  ciz();
  h.append(kart);

  const c3 = mk("div", "card"),
    hm = mk("div", "heat"),
    hist = S.hist as Record<string, number>,
    v35: number[] = [];
  for (let i = 34; i >= 0; i--) v35.push(hist[dk(gunOnce(i))] || 0);
  const m35 = Math.max(1, ...v35);
  hm.setAttribute("role", "img");
  hm.setAttribute("aria-label", "Son 35 günün " + v35.filter((v) => v > 0).length + " gününde zikir var");
  v35.forEach((v) => {
    const e = mk("i", v ? "on" : "");
    if (v) e.style.opacity = (0.3 + (0.7 * v) / m35).toFixed(2);
    hm.append(e);
  });
  const hepsi = Object.entries(S.all as Record<string, number>),
    enCok = hepsi
      .filter(([id, n]) => n > 0 && adOf(id))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  c3.append(
    mk("div", "sec", "Son 35 gün"),
    hm,
    mk(
      "div",
      "foot",
      "Toplam " +
        say(hepsi.reduce((a, [, n]) => a + n, 0)) +
        " zikir · " +
        Math.round((S.totalMs || 0) / 60000) +
        " dk · " +
        (S.sessions || 0) +
        " seans" +
        (enCok.length ? " · en çok: " + enCok.map(([id, n]) => adOf(id).slice(0, 22) + " (" + n + ")").join(", ") : ""),
    ),
  );
  h.append(c3);
}
