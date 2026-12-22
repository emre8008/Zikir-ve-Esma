import { CalculationMethod, Coordinates, HighLatitudeRule, PrayerTimes, Qibla } from "adhan";

export interface Yer {
  /** Görünen ad: "Kadıköy, İstanbul" */
  ad: string;
  lat: number;
  lng: number;
  /** Saat dilimi; Türkiye listesinden seçilenlerde Europe/Istanbul, cihaz konumunda cihazınki */
  dilim: string;
}
export const VAKITLER = [
  ["fajr", "İmsak"],
  ["sunrise", "Güneş"],
  ["dhuhr", "Öğle"],
  ["asr", "İkindi"],
  ["maghrib", "Akşam"],
  ["isha", "Yatsı"],
] as const;
export interface Vakit {
  ad: string;
  an: Date;
}
/** Verilen an, o yerin takviminde hangi gün: [yıl, ay (0-11), gün] */
export function yerGunu(an: Date, dilim: string): [number, number, number] {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: dilim,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(an);
  const al = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return [al("year"), al("month") - 1, al("day")];
}
/**
 * O yerin takvimine göre bugünden `kay` gün sonrasının altı vakti. Diyanet yönteminin yaklaşığıdır.
 * Hesaplanamıyorsa (kutup bölgeleri) null döner.
 */
export function vakitler(y: Yer, simdi: Date, kay = 0): Vakit[] | null {
  const [yil, ay, gun] = yerGunu(simdi, y.dilim),
    k = new Coordinates(y.lat, y.lng),
    p = CalculationMethod.Turkey();
  p.highLatitudeRule = HighLatitudeRule.recommended(k);
  const t = new PrayerTimes(k, new Date(yil, ay, gun + kay), p),
    L = VAKITLER.map(([a, ad]) => ({ ad: ad as string, an: t[a] }));
  return L.every((v, i) => Number.isFinite(v.an.getTime()) && (!i || v.an > L[i - 1].an)) ? L : null;
}
/** Sıradaki vakit ve içinde bulunulan vaktin sırası (-1: günün imsakından önce) */
export function siradaki(y: Yer, simdi: Date): { sonraki: Vakit; simdiki: number } | null {
  const b = vakitler(y, simdi),
    yarin = vakitler(y, simdi, 1);
  if (!b || !yarin) return null;
  const i = b.findIndex((v) => v.an > simdi);
  return { sonraki: i < 0 ? yarin[0] : b[i], simdiki: (i < 0 ? 6 : i) - 1 };
}
export const saat = (d: Date, dilim: string): string =>
  d.toLocaleTimeString("tr-TR", { timeZone: dilim, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** Dakikaya yukarı yuvarlar: vakit girmeden "0 dk" yazmaz */
export function kalan(ms: number): string {
  const dk = Math.max(1, Math.ceil(ms / 60000)),
    s = Math.floor(dk / 60);
  return [s ? s + " sa" : "", dk % 60 ? (dk % 60) + " dk" : ""].filter(Boolean).join(" ");
}
/** Gerçek kuzeyden saat yönünde kıble açısı */
export const kible = (y: Yer): number => Qibla(new Coordinates(y.lat, y.lng));
/**
 * Manyetik kuzeyin gerçek kuzeyden doğuya sapması (derece). Türkiye için WMM2025'e uydurulmuş düzlem
 * (2027 ortası, hata en çok 0,4°; 2029 sonuna kadar değişim ~0,1°). Türkiye dışında null.
 */
export const sapma = (y: Yer): number | null =>
  y.lat > 35.5 && y.lat < 42.5 && y.lng > 25.5 && y.lng < 45
    ? 6.056 + 0.193 * (y.lat - 39) + 0.04 * (y.lng - 35)
    : null;
const YON = ["kuzey", "kuzeydoğu", "doğu", "güneydoğu", "güney", "güneybatı", "batı", "kuzeybatı"];
export const yonAdi = (d: number): string => YON[Math.round(d / 45) % 8];
