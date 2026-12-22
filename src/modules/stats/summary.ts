import { S, dk } from "../../core/state.js";

const H = () => S.hist as Record<string, number>;
export const gunOnce = (n: number, t = new Date()): Date => new Date(t.getFullYear(), t.getMonth(), t.getDate() - n);
/** İki tarih arasındaki (ikisi dahil) toplam. */
export function aralik(a: Date, b: Date): number {
  let t = 0;
  const x = dk(a),
    y = dk(b);
  for (const g in H()) if (g >= x && g <= y) t += H()[g];
  return t;
}
export interface Dilim {
  ad: string;
  uzun: string;
  n: number;
}
const tr = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("tr-TR", o);

export function dilimler(tur: "gun" | "hafta" | "ay", t = new Date()): Dilim[] {
  const L: Dilim[] = [];
  if (tur === "gun")
    for (let i = 6; i >= 0; i--) {
      const d = gunOnce(i, t);
      L.push({
        ad: ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"][d.getDay()],
        uzun: tr(d, { day: "numeric", month: "long" }),
        n: H()[dk(d)] || 0,
      });
    }
  else if (tur === "hafta") {
    // Haftalar pazartesi başlar
    const pzt = gunOnce((t.getDay() + 6) % 7, t);
    for (let i = 7; i >= 0; i--) {
      const a = gunOnce(i * 7, pzt),
        b = gunOnce(-6, a);
      L.push({
        ad: a.getDate() + "." + (a.getMonth() + 1),
        uzun: tr(a, { day: "numeric", month: "long" }) + " haftası",
        n: aralik(a, b),
      });
    }
  } else
    for (let i = 11; i >= 0; i--) {
      const a = new Date(t.getFullYear(), t.getMonth() - i, 1),
        b = new Date(a.getFullYear(), a.getMonth() + 1, 0);
      L.push({ ad: tr(a, { month: "short" }), uzun: tr(a, { month: "long", year: "numeric" }), n: aralik(a, b) });
    }
  return L;
}

/** Son 12 haftada ortalaması en yüksek haftanın günleri. İki haftadan az kayıt varsa ya da hiç sayım yoksa null. */
export function enAktifGunler(t = new Date()): { ad: string; ort: number }[] | null {
  const ilk = Object.keys(H())
    .filter((g) => H()[g] > 0)
    .sort()[0];
  if (!ilk || ilk > dk(gunOnce(13, t))) return null;
  const top = Array(7).fill(0),
    say = Array(7).fill(0);
  for (let i = 0; i < 84; i++) {
    const d = gunOnce(i, t);
    if (dk(d) < ilk) break;
    top[d.getDay()] += H()[dk(d)] || 0;
    say[d.getDay()]++;
  }
  const L = top
    .map((n, g) => ({ ad: tr(new Date(2026, 1, 1 + g), { weekday: "long" }), ort: Math.round(n / say[g]) }))
    .filter((x) => x.ort > 0)
    .sort((a, b) => b.ort - a.ort)
    .slice(0, 3);
  return L.length ? L : null;
}

/** Son 30 günde günlük hedefe ulaşılan gün oranı; ilk kayıttan önceki günler sayılmaz. Veri yoksa null. */
export function hedefOrani(t = new Date()): { dolan: number; gun: number; yuzde: number } | null {
  const ilk = Object.keys(H())
    .filter((g) => H()[g] > 0)
    .sort()[0];
  if (!ilk) return null;
  let gun = 0,
    dolan = 0;
  for (let i = 0; i < 30; i++) {
    const g = dk(gunOnce(i, t));
    if (g < ilk) break;
    gun++;
    if ((H()[g] || 0) >= S.goal) dolan++;
  }
  return gun ? { dolan, gun, yuzde: Math.round((dolan / gun) * 100) } : null;
}
