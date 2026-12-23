import { S, save } from "../../core/state.js";
import { siraPenceresi } from "../../ui/order.ts";
import { HADIS_VAR } from "../hadith/hadith.ts";

/* Ana Sayfa bölümlerinin sırası. Saklanan listede olmayan (yeni eklenen) bölüm sona gelir. */
const AD: Record<string, string> = {
  soz: "Gönül Sözleri",
  hiz: "Hızlı erişim",
  namaz: "Namaz, ibadet ve dini günler",
  devam: "Kaldığın zikir",
  soru: "Günün sorusu",
  zikir: "Zikir hedefi ve sayaç",
  kisi: "Kendin için",
  fav: "Favori zikirlerim",
  prog: "Programım ve süreçlerim",
  hadis: "Günün hadisi",
};
export function evSirasi(): string[] {
  const s = (S.evSira as string[]).filter((x) => x in AD);
  return [...s, ...Object.keys(AD).filter((x) => !s.includes(x))].filter((x) => x !== "hadis" || HADIS_VAR);
}
export function evSiraSheet(bitti: () => void): void {
  const yaz = (s: string[]): void => {
    (S as { evSira: string[] }).evSira = s;
    save();
  };
  siraPenceresi(
    () => evSirasi().map((id) => ({ id, ad: AD[id] })),
    yaz,
    bitti,
    () => yaz([]),
  );
}
