import { persist, S } from "./state.js";

/* Hızlı erişim için ekran açılış sayıları: "dilim|ekran" → sayı. Yalnızca cihazda ve kişinin yedeğinde durur. */
export type Dilim = "sabah" | "gunduz" | "aksam" | "gece";
export const dilim = (h = new Date().getHours()): Dilim =>
  h < 5 ? "gece" : h < 11 ? "sabah" : h < 17 ? "gunduz" : h < 21 ? "aksam" : "gece";
const COK = 40;

export function kullan(ekran: string): void {
  const k = /^q:\d/.test(ekran) ? "kuran" : ekran.startsWith("d:") ? ekran.split(":").slice(0, 2).join(":") : ekran,
    d = dilim(),
    n = S.hizN as Record<string, number>,
    ad = d + "|" + k;
  if (k.length > 50) return;
  n[ad] = (n[ad] || 0) + 1;
  // Eski alışkanlıklar yavaşça geride kalsın
  if (n[ad] >= COK)
    for (const x of Object.keys(n))
      if (x.startsWith(d + "|")) {
        n[x] = Math.floor(n[x] / 2);
        if (!n[x]) delete n[x];
      }
  // Yalnızca gezinmek kaydın tarihini değiştirmesin
  persist();
}
export function puan(ekran: string, d: Dilim = dilim()): number {
  const n = S.hizN as Record<string, number>;
  return (["sabah", "gunduz", "aksam", "gece"] as Dilim[]).reduce(
    (t, x) => t + (n[x + "|" + ekran] || 0) * (x === d ? 3 : 1),
    0,
  );
}
