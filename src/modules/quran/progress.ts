import { day, S, save } from "../../core/state.js";
import { SURELER, sure, TOPLAM } from "./text.ts";

/** Bu hatimde sûrenin kaçıncı âyetine kadar okunduğu */
export const okunan = (s: number): number => S.kIl[s] || 0;
export const hatimToplam = (): number => Object.values(S.kIl as Record<string, number>).reduce((a, b) => a + b, 0);
export const bitenSure = (): number => SURELER.filter((s) => okunan(s.no) >= s.ayet.length).length;
export const bugunAyet = (): number => S.kGun[day()] || 0;
export const yuzde = (): number => Math.floor((hatimToplam() / TOPLAM) * 100);

/** Sûrenin başından bu âyete kadar okundu. Geri alma işlevini döndürür. */
export function okundu(s: number, a: number): () => void {
  const g = day(),
    onceki = okunan(s),
    fark = Math.max(0, Math.min(a, sure(s).ayet.length) - onceki);
  S.kIl[s] = onceki + fark;
  S.kGun[g] = (S.kGun[g] || 0) + fark;
  save();
  return () => {
    S.kIl[s] = onceki;
    S.kGun[g] = Math.max(0, (S.kGun[g] || 0) - fark);
    save();
  };
}
/** Hatim bittiyse tarihini saklar; ilerlemeyi sıfırlar. Günlük sayılar ve favoriler kalır. */
export function yeniHatim(): void {
  if (hatimToplam() >= TOPLAM) S.kBit = [...S.kBit, day()];
  S.kIl = {};
  S.kHat++;
  save();
}
