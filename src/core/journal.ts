import { dk } from "./state.js";

/**
 * Kişisel yazılar (günlük, soru yanıtları, değerlendirmeler). Zikir kayıtlarından ayrı bir anahtarda durur;
 * yalnızca bu cihazda ve kişinin kendi aldığı yedekte bulunur, hesap eşitlemesine hiç girmez.
 */
export const TURLER = [
  "soru",
  "konu",
  "dusun",
  "gunluk",
  "degerlendirme",
  "hedef",
  "aliskanlik",
  "basari",
  "ders",
  "sukur",
  "soz",
  "mektup",
  "hafta",
  "ay",
] as const;
export type Tur = (typeof TURLER)[number];
export interface Yazi {
  id: string;
  /** yazıldığı an ve gün */
  ts: number;
  g: string;
  tur: Tur;
  /** bağlı olduğu konu, yazı ya da dönem */
  k?: string;
  /** soru ya da başlığın o günkü metni */
  b?: string;
  t?: string;
  /** çok sorulu değerlendirmeler */
  c?: { q: string; a: string }[];
  /** son düzenleme */
  gt?: number;
  /** tamamlanan hedef ya da söz */
  bt?: number;
  /** mektubun açılacağı gün */
  ac?: string;
}
export const DKEY = "zm2_defter",
  DYEDEK = "zm2_defter_yedek",
  TASLAK = "zm2_taslak",
  METIN_BOY = 10_000;
const EN_COK = 20_000,
  GUN = /^\d{4}-\d{2}-\d{2}$/,
  KIM = /^d[0-9a-z]{4,30}$/;
const metin = (v: unknown, n: number): string => (typeof v === "string" ? v.slice(0, n) : "");
const an = (v: unknown): number => {
  const n = Math.floor(Number(v));
  return n > 0 && n < 4e12 ? n : 0;
};

export function temizDefter(v: unknown): Yazi[] {
  if (!Array.isArray(v)) return [];
  const m = new Map<string, Yazi>();
  for (const x of v.slice(-EN_COK)) {
    if (!x || typeof x !== "object" || !KIM.test(x.id) || !GUN.test(x.g) || !TURLER.includes(x.tur) || !an(x.ts))
      continue;
    const y: Yazi = { id: x.id, ts: an(x.ts), g: x.g, tur: x.tur },
      t = metin(x.t, METIN_BOY),
      c = (Array.isArray(x.c) ? x.c : [])
        .slice(0, 12)
        .map((z: { q?: unknown; a?: unknown }) => ({ q: metin(z?.q, 300), a: metin(z?.a, METIN_BOY) }))
        .filter((z: { q: string; a: string }) => z.q && z.a.trim());
    if (!t.trim() && !c.length) continue;
    if (t.trim()) y.t = t;
    if (c.length) y.c = c;
    if (metin(x.k, 40)) y.k = metin(x.k, 40);
    if (metin(x.b, 300)) y.b = metin(x.b, 300);
    if (an(x.gt)) y.gt = an(x.gt);
    if (an(x.bt)) y.bt = an(x.bt);
    if (typeof x.ac === "string" && GUN.test(x.ac)) y.ac = x.ac;
    m.set(y.id, y);
  }
  return [...m.values()];
}
const son = (y: Yazi): number => Math.max(y.ts, y.gt || 0, y.bt || 0);
/** Aynı yazının son düzenlenen hâli kalır. */
export function defterBirlestir(a: Yazi[], b: Yazi[]): Yazi[] {
  const m = new Map(a.map((x) => [x.id, x]));
  for (const x of b) {
    const o = m.get(x.id);
    if (!o || son(x) >= son(o)) m.set(x.id, x);
  }
  return [...m.values()];
}

const al = (k: string): string | null => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const coz = (ham: string | null): Yazi[] | null => {
  if (!ham) return null;
  try {
    const o = JSON.parse(ham);
    return Array.isArray(o?.kayitlar) ? temizDefter(o.kayitlar) : null;
  } catch {
    return null;
  }
};
let sonHam: string | null = null,
  sonL: Yazi[] = [];
/** Bütün yazılar, en yenisi önce. Her çağrıda depodaki son hâl okunur; iki sekme birbirini ezmez. */
export function defter(): Yazi[] {
  const ham = al(DKEY);
  if (ham !== null && ham === sonHam) return sonL;
  let L = coz(ham);
  if (!L) {
    L = coz(al(DYEDEK)) || [];
    // Okunamayan kayıt silinmez, kenara konur
    if (ham && !al("zm2_defter_bozuk"))
      try {
        localStorage.setItem("zm2_defter_bozuk", ham);
      } catch {
        /* yer yoksa eldeki yedekle devam */
      }
  }
  sonHam = ham;
  sonL = L.sort((a, b) => b.ts - a.ts);
  return sonL;
}
/** Yazılamazsa false döner; çağıran ekran metni silmez ve kişiyi uyarır. */
export function defterYaz(L: Yazi[]): boolean {
  const once = al(DKEY),
    str = JSON.stringify({ s: 1, kayitlar: L });
  const yaz = () => localStorage.setItem(DKEY, str);
  try {
    try {
      yaz();
    } catch {
      // Yer kalmadıysa önce ikinci kopyadan vazgeç
      localStorage.removeItem(DYEDEK);
      yaz();
      return true;
    }
    if (once && coz(once)) localStorage.setItem(DYEDEK, once);
    return true;
  } catch {
    return al(DKEY) === str;
  }
}
export const yeniKimlik = (): string => "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export function ekle(y: Omit<Yazi, "id" | "ts" | "g">): Yazi | null {
  const n = temizDefter([{ ...y, id: yeniKimlik(), ts: Date.now(), g: dk(new Date()) }])[0];
  return n && defterYaz([n, ...defter()]) ? n : null;
}
export function guncelle(id: string, d: Partial<Yazi>): boolean {
  let var_ = false;
  const L = defter().map((x) => {
    if (x.id !== id) return x;
    var_ = true;
    return { ...x, ...d, id: x.id };
  });
  return var_ && defterYaz(L);
}
export function sil(id: string): Yazi | null {
  const y = bul(id);
  return y && defterYaz(defter().filter((x) => x.id !== id)) ? y : null;
}
export const geriEkle = (y: Yazi): boolean => defterYaz([y, ...defter().filter((x) => x.id !== y.id)]);
export const bul = (id: string): Yazi | undefined => defter().find((x) => x.id === id);

/* --- Taslaklar: kaydetmeden çıkılırsa yazı kaybolmasın --- */
const taslaklar = (): Record<string, string[]> => {
  try {
    const o = JSON.parse(al(TASLAK) || "{}");
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
};
export const taslak = (k: string): string[] => {
  const v = taslaklar()[k];
  return Array.isArray(v) ? v.map((x) => metin(x, METIN_BOY)) : [];
};
export function taslakYaz(k: string, v: string[] | null): void {
  const o = taslaklar();
  delete o[k];
  if (v?.some((x) => x.trim())) o[k] = v;
  const L = Object.keys(o);
  L.slice(0, Math.max(0, L.length - 30)).forEach((x) => delete o[x]);
  try {
    if (Object.keys(o).length) localStorage.setItem(TASLAK, JSON.stringify(o));
    else localStorage.removeItem(TASLAK);
  } catch {
    /* taslak kaydedilemezse yazı ekranda durur */
  }
}

/* --- Dönemler --- */
export const haftaBasi = (d = new Date()): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
/** Dönemin anahtarı ve günleri; `geri`: kaç dönem önce */
export function donem(tur: "hafta" | "ay", geri = 0, t = new Date()): { k: string; bas: string; bit: string } {
  if (tur === "hafta") {
    const b = haftaBasi(t);
    b.setDate(b.getDate() - 7 * geri);
    return { k: dk(b), bas: dk(b), bit: dk(new Date(b.getFullYear(), b.getMonth(), b.getDate() + 6)) };
  }
  const b = new Date(t.getFullYear(), t.getMonth() - geri, 1);
  return { k: dk(b).slice(0, 7), bas: dk(b), bit: dk(new Date(b.getFullYear(), b.getMonth() + 1, 0)) };
}
