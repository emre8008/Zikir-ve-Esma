import { S, save } from "./state.js";

/** Saatli kayıt: aynı zikre 5 dakikadan kısa arayla yapılan sayımlar tek satırdır. */
export interface Kayit {
  /** gün (YYYY-AA-GG) */
  g: string;
  /** zikir kodu */
  i: string;
  /** başlangıç ve son dokunuş (ms) */
  b: number;
  s: number;
  /** sayı */
  n: number;
  /** bu kayıtta hedef tamamlandıysa 1 */
  t?: 1;
}
export type GunSayilari = Record<string, number>;
export interface Arsiv {
  kayitlar: Kayit[];
  gunler: Record<string, GunSayilari>;
}

const ARA = 5 * 60_000;
const LOG_GUN = 180;
const GUN = /^\d{4}-\d{2}-\d{2}$/;
const KOD = /^[\w.-]{1,40}$/;
const durum = S as unknown as { day: string; ses: Kayit[]; log: Record<string, GunSayilari> };
const st = () => S as unknown as typeof durum;
const anahtar = (k: Kayit) => k.g + "|" + k.i + "|" + k.b;

/* --- Bugünün kayıtları: durum nesnesinde (localStorage), yani her dokunuşta güvende --- */

/** Sayı değişimini saatli kayda işler. `tamam`: bu değişimle hedefe ulaşıldı. */
export function kaydet(i: string, fark: number, tamam: boolean, simdi = Date.now()): void {
  if (!fark) return;
  const d = st();
  const bugun = d.ses.filter((k) => k.g === d.day && k.i === i).sort((a, b) => a.s - b.s);
  if (fark > 0) {
    let k = bugun.at(-1);
    if (!k || simdi - k.s > ARA || simdi < k.b) {
      k = { g: d.day, i, b: simdi, s: simdi, n: 0 };
      d.ses.push(k);
    }
    k.n += fark;
    k.s = simdi;
    if (tamam) k.t = 1;
    return;
  }
  // Azaltma: en son kayıttan geriye doğru düş
  let kalan = -fark;
  for (const k of bugun.reverse()) {
    const x = Math.min(k.n, kalan);
    k.n -= x;
    kalan -= x;
    if (!tamam) delete k.t;
  }
  d.ses = d.ses.filter((k) => k.n > 0);
}
export const anlik = (i: string): Kayit[] =>
  st()
    .ses.filter((k) => k.i === i && k.g === st().day)
    .map((k) => ({ ...k }));
/** "Geri al" sonrasında kayıtları özgün saatleriyle geri koyar. */
export function geriKoy(i: string, eski: Kayit[]): void {
  const d = st();
  d.ses = d.ses.filter((k) => !(k.i === i && k.g === d.day)).concat(eski);
}

export function temizKayitlar(v: unknown, enCok = 200_000): Kayit[] {
  if (!Array.isArray(v)) return [];
  const m = new Map<string, Kayit>();
  for (const k of v.slice(-enCok)) {
    if (!k || typeof k !== "object" || !GUN.test(k.g) || typeof k.i !== "string" || !KOD.test(k.i)) continue;
    const b = +k.b,
      s = +k.s,
      n = Math.floor(+k.n);
    if (!(b > 0 && b < 4e12 && s >= b && s < 4e12 && n > 0 && n <= 1e9)) continue;
    const r: Kayit = { g: k.g, i: k.i, b, s, n };
    if (k.t) r.t = 1;
    m.set(anahtar(r), r);
  }
  return [...m.values()];
}
/** İki kopyayı birleştirir; aynı kaydın büyük olanı kalır. */
export function birlestir(a: Kayit[] = [], b: Kayit[] = []): Kayit[] {
  const m = new Map<string, Kayit>();
  for (const k of [...a, ...b]) {
    const o = m.get(anahtar(k));
    if (!o || k.n >= o.n) m.set(anahtar(k), k);
  }
  return [...m.values()];
}

/* --- Geçmiş günler: IndexedDB --- */

let vt: Promise<IDBDatabase> | null = null;
function ac(): Promise<IDBDatabase> {
  return (vt ??= new Promise<IDBDatabase>((tamam, hata) => {
    const r = indexedDB.open("zikirmatik", 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore("kayitlar").createIndex("gun", "g");
      r.result.createObjectStore("gunler");
    };
    r.onsuccess = () => {
      r.result.onversionchange = () => {
        r.result.close();
        vt = null;
      };
      tamam(r.result);
    };
    r.onerror = () => hata(r.error);
    r.onblocked = () => hata(new Error("veritabanı meşgul"));
  }).catch((e) => {
    vt = null;
    throw e;
  }));
}
async function islem(mod: IDBTransactionMode, is: (k: IDBObjectStore, g: IDBObjectStore) => void): Promise<void> {
  const db = await ac();
  await new Promise<void>((tamam, hata) => {
    const t = db.transaction(["kayitlar", "gunler"], mod);
    t.oncomplete = () => tamam();
    t.onerror = t.onabort = () => hata(t.error);
    is(t.objectStore("kayitlar"), t.objectStore("gunler"));
  });
}

/**
 * Eski günleri veritabanına taşır. Kayıt, ancak yazma kesinleşince durum nesnesinden silinir;
 * yarıda kalırsa bir sonraki açılışta aynı anahtarla yeniden yazılır (çift kayıt oluşmaz).
 */
export async function arsivle(): Promise<void> {
  const d = st(),
    eski = d.ses.filter((k) => k.g !== d.day),
    gunler = Object.keys(d.log).sort(),
    fazla = gunler.length > LOG_GUN + 20 ? gunler.slice(0, gunler.length - LOG_GUN) : [];
  if (!eski.length && !fazla.length) return;
  try {
    await islem("readwrite", (k, g) => {
      eski.forEach((x) => k.put({ ...x }, anahtar(x)));
      fazla.forEach((x) => g.put(d.log[x], x));
    });
  } catch {
    // Veritabanı yoksa (ör. gizli pencere) veri durumda kalır; yalnızca taşmayı önle
    if (d.ses.length > 2000) d.ses = d.ses.slice(-2000);
    if (gunler.length > 380) gunler.slice(0, gunler.length - 380).forEach((x) => delete d.log[x]);
    return;
  }
  const giden = new Set(eski.map(anahtar)),
    n = st();
  n.ses = n.ses.filter((k) => !giden.has(anahtar(k)));
  fazla.forEach((x) => delete n.log[x]);
  save();
}

/** Bir günün saatli kayıtları ve zikir bazında sayıları (arşiv + güncel). */
export async function gunDetay(g: string): Promise<{ kayitlar: Kayit[]; sayilar: GunSayilari }> {
  let ars: Kayit[] = [],
    say: GunSayilari = {};
  try {
    await islem("readonly", (k, gs) => {
      k.index("gun").getAll(g).onsuccess = (e) => (ars = (e.target as IDBRequest<Kayit[]>).result);
      gs.get(g).onsuccess = (e) => (say = (e.target as IDBRequest<GunSayilari>).result || {});
    });
  } catch {
    /* arşiv açılamadı: eldekiyle devam */
  }
  const d = st();
  return {
    kayitlar: birlestir(
      ars,
      d.ses.filter((k) => k.g === g),
    ).sort((a, b) => a.b - b.b),
    sayilar: d.log[g] || say,
  };
}

export async function arsivOku(): Promise<Arsiv> {
  const a: Arsiv = { kayitlar: [], gunler: {} };
  await islem("readonly", (k, g) => {
    k.getAll().onsuccess = (e) => (a.kayitlar = (e.target as IDBRequest<Kayit[]>).result);
    g.openCursor().onsuccess = (e) => {
      const c = (e.target as IDBRequest<IDBCursorWithValue | null>).result;
      if (!c) return;
      a.gunler[String(c.key)] = c.value;
      c.continue();
    };
  });
  return a;
}
export function temizArsiv(v: unknown): Arsiv {
  const o = (v && typeof v === "object" ? v : {}) as Partial<Arsiv>,
    gunler: Record<string, GunSayilari> = {};
  if (o.gunler && typeof o.gunler === "object")
    for (const [g, m] of Object.entries(o.gunler).slice(0, 20_000)) {
      if (!GUN.test(g) || !m || typeof m !== "object") continue;
      gunler[g] = Object.fromEntries(
        Object.entries(m)
          .filter(([i, n]) => KOD.test(i) && i !== "__proto__" && +n > 0 && +n <= 1e9)
          .map(([i, n]) => [i, Math.floor(+n)]),
      );
    }
  return { kayitlar: temizKayitlar(o.kayitlar), gunler };
}
/** Yedekteki arşivi yazar. `degistir` ise önce eskisini siler; ikisi tek işlemdir, yarım kalmaz. */
export async function arsivYaz(a: Arsiv, degistir: boolean): Promise<void> {
  if (!degistir) {
    const eski = await arsivOku();
    a = { kayitlar: birlestir(eski.kayitlar, a.kayitlar), gunler: gunBirlestir(eski.gunler, a.gunler) };
  }
  await islem("readwrite", (k, g) => {
    if (degistir) {
      k.clear();
      g.clear();
    }
    a.kayitlar.forEach((x) => k.put(x, anahtar(x)));
    Object.entries(a.gunler).forEach(([x, m]) => g.put(m, x));
  });
}
function gunBirlestir(a: Arsiv["gunler"], b: Arsiv["gunler"]): Arsiv["gunler"] {
  const o = { ...a };
  for (const g in b) {
    o[g] = { ...o[g] };
    for (const i in b[g]) o[g][i] = Math.max(o[g][i] || 0, b[g][i]);
  }
  return o;
}
export async function arsivSil(): Promise<void> {
  await arsivYaz({ kayitlar: [], gunler: {} }, true);
}
/** Silinen özel zikri geçmişten de kaldırır. */
export async function zikriSil(i: string): Promise<void> {
  const d = st();
  d.ses = d.ses.filter((k) => k.i !== i);
  await islem("readwrite", (k, g) => {
    for (const s of [k, g])
      s.openCursor().onsuccess = (e) => {
        const c = (e.target as IDBRequest<IDBCursorWithValue | null>).result;
        if (!c) return;
        if (s === k) {
          if (c.value.i === i) c.delete();
        } else if (i in c.value) {
          delete c.value[i];
          c.update(c.value);
        }
        c.continue();
      };
  });
}
