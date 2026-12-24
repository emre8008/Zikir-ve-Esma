import { S, day, save } from "../../core/state.js";
import { defter, donem } from "../../core/journal.ts";
import type { Yazi } from "../../core/journal.ts";
import { mk } from "../../ui/dom.js";
import { okuDugmesi } from "../../ui/sesli-oku.ts";
import { openCat } from "../library/library.js";
import { SORULAR } from "../../content/kisisel/sorular.ts";
import { DUSUNCELER } from "../../content/kisisel/dusunceler.ts";
import type { Dusunce } from "../../content/kisisel/dusunceler.ts";
import { KONULAR } from "../../content/kisisel/konular.ts";
import { TUR, kapali } from "./entries.ts";

/* Günün sorusu ve düşüncesi: takvim gününe göre sırayla gelir, liste bitmeden yinelenmez */
export const gunNo = (d = new Date()): number =>
  Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
export const gununSorusu = (d?: Date): string => SORULAR[gunNo(d) % SORULAR.length];
export const gununDusuncesi = (d?: Date): Dusunce => DUSUNCELER[gunNo(d) % DUSUNCELER.length];
export const imza = (x: Dusunce): string => (x.kim ? `${x.kim} · ${x.eser}` : "Uygulamanın kendi metni");
/** Bugün verilen yanıt: metin `soru` ile eşleşir */
export const yanit = (soru: string, g = day()): Yazi | undefined =>
  defter().find((y) => y.tur === "soru" && y.g === g && y.b === soru);

export function soruKarti(): HTMLElement {
  const q = gununSorusu(),
    y = yanit(q),
    d = mk("article", "card gkart dgun1"),
    b = mk("button", "btn", y ? "Cevabımı gör" : "Cevap yaz");
  b.onclick = () => openCat("d:soru");
  d.append(mk("div", "sec", "Günün sorusu"), mk("p", "dbuyuk serif", q));
  if (y) d.append(mk("p", "rsub", "✓ Bugün yazdın"));
  const alt = mk("div", "halt");
  alt.append(
    b,
    okuDugmesi(() => d),
  );
  d.append(alt);
  return d;
}
export function favYildizi(x: Dusunce): HTMLElement {
  const b = mk("button", "ano dfav"),
    ciz = () => {
      const v = !!(S.dFav as Record<string, number>)[x.id];
      b.textContent = v ? "★" : "☆";
      b.setAttribute("aria-pressed", String(v));
      b.setAttribute("aria-label", "Favori düşünce");
    };
  b.onclick = () => {
    const f = S.dFav as Record<string, number>;
    if (f[x.id]) delete f[x.id];
    else f[x.id] = 1;
    save();
    ciz();
  };
  ciz();
  return b;
}
export function dusunceKarti(x = gununDusuncesi()): HTMLElement {
  const d = mk("article", "card gkart ddus"),
    alt = mk("div", "halt"),
    b = mk("button", "ano", "Üzerine düşün");
  b.onclick = () => openCat("d:dusun:" + x.id);
  alt.append(
    b,
    okuDugmesi(() => d),
    favYildizi(x),
  );
  d.append(mk("div", "sec", "Günün düşüncesi"), mk("p", "dbuyuk serif", x.t), mk("p", "rsub", imza(x)), alt);
  return d;
}
/** Ana sayfadaki "Kendin için" satırları: [etiket, alt yazı, görünüm] */
export function kisiselSatirlar(): [string, string, string][] {
  const L = defter(),
    k = KONULAR.find((x) => x.id === S.dSon),
    son = L.find((y) => !kapali(y)),
    hf = L.some((y) => y.tur === "hafta" && y.k === donem("hafta").k),
    acik = L.filter((y) => y.tur === "mektup" && y.ac && y.ac <= day() && gunFarki(y.ac) < 7);
  return [
    ...acik.map((y): [string, string, string] => [
      "✉️ Kendine yazdığın mektup açıldı",
      "Okumak için dokun",
      "d:oku:" + y.id,
    ]),
    [
      k ? `${k.im} ${k.ad}` : "🪞 Kendini tanımaya başla",
      k ? "Son baktığın konu" : "26 konu, kendi hızında",
      "d:konu:" + (k || KONULAR[0]).id,
    ],
    ["📔 Günlüğüm", son ? "Son yazın: " + TUR[son.tur][1].toLocaleLowerCase("tr") : "Düşüncelerini yaz", "d:gunluk"],
    ["🗓️ Haftalık değerlendirme", hf ? "Bu hafta yazıldı ✓" : "Haftana kısa bir bakış", "d:hafta"],
  ];
}
const gunFarki = (g: string): number => gunNo() - gunNo(new Date(g + "T12:00:00"));
