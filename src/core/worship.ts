/** Elle işaretlenen ibadetler. Harfler durum kaydında kullanılır, değiştirilmemeli. */
export const ISARET = {
  i: "Sabah",
  o: "Öğle",
  k: "İkindi",
  a: "Akşam",
  y: "Yatsı",
  d: "Dua",
  r: "Oruç",
} as const;
export type Harf = keyof typeof ISARET;
export const VAKIT_HARF: Harf[] = ["i", "o", "k", "a", "y"];
const SIRA = Object.keys(ISARET).join("");
const GUN = /^\d{4}-\d{2}-\d{2}$/;

const duzenle = (s: string): string => [...SIRA].filter((h) => s.includes(h)).join("");

export function temizIsaret(v: unknown): Record<string, string> {
  const o: Record<string, string> = {};
  if (!v || typeof v !== "object" || Array.isArray(v)) return o;
  for (const [g, s] of Object.entries(v).slice(0, 20000)) {
    const t = GUN.test(g) && typeof s === "string" ? duzenle(s.slice(0, 50)) : "";
    if (t) o[g] = t;
  }
  return o;
}
/** Hiçbir işaret kaybolmaz: iki kayıttaki işaretler birleşir */
export function isaretBirlestir(
  a: Record<string, string> = {},
  b: Record<string, string> = {},
): Record<string, string> {
  const o = { ...a };
  for (const g in b) o[g] = duzenle((o[g] || "") + b[g]);
  return o;
}
export function isaretle(m: Record<string, string>, gun: string, h: Harf): void {
  const s = m[gun] || "",
    y = s.includes(h) ? s.replace(h, "") : duzenle(s + h);
  if (y) m[gun] = y;
  else delete m[gun];
}
