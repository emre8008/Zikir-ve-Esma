/* Gönül Sözleri: hangi sözün gösterileceği. Son gösterilenler yalnızca bu cihazda durur, yedeğe girmez. */
import { GONUL } from "../content/sozler/sozler.ts";
import type { Soz } from "../content/sozler/sozler.ts";

const ANAHTAR = "zm2_gonul",
  SON = 30;
let bellek: string[] = [],
  simdi: Soz | null = null,
  an = 0;

function sonlar(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(ANAHTAR) || "[]");
    if (Array.isArray(v)) return v.filter((x) => typeof x === "string").slice(-SON);
  } catch (e) {}
  return bellek;
}
/** Son 30 sözün dışından rastgele yeni bir söz */
export function yeniSoz(): Soz {
  const L = sonlar(),
    A = GONUL.filter((x) => !L.includes(x.id));
  simdi = A[Math.floor(Math.random() * A.length)];
  an = Date.now();
  bellek = [...L, simdi.id].slice(-SON);
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(bellek));
  } catch (e) {}
  return simdi;
}
/** Ekrandaki söz; verilen süreden uzun zamandır duruyorsa yenisi gelir */
export const simdikiSoz = (enCok = Infinity): Soz => (simdi && Date.now() - an < enCok ? simdi : yeniSoz());

/** Takvim gününe bağlıdır: gün boyu değişmez, bütün sözler bitmeden yinelenmez */
export function gununSozu(d = new Date()): Soz {
  const n = GONUL.length,
    obeb = (a: number, b: number): number => (b ? obeb(b, a % b) : a);
  // Aynı kişinin sözleri art arda gelmesin diye listede aralıklı ilerler
  let adim = 101;
  while (obeb(adim, n) > 1) adim++;
  const gun = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000);
  return GONUL[(gun * adim) % n];
}
