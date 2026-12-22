import L from "../content/yerler.json";
import type { Yer } from "./times.ts";

/** Konum ayarlardan (S) ayrı tutulur: hesap eşitlemesine ve yedek dosyasına girmez. "zm2" öneki "Tüm verileri sil" kapsamındadır. */
const ANAHTAR = "zm2_yer";
const TR = "Europe/Istanbul";
/** [ilçe ya da il, il ("" = il merkezi), enlem, boylam] */
type Kayit = [string, string, number, number];
export const YERLER = L as Kayit[];
export const yerAdi = (k: Kayit): string => (k[1] ? `${k[0]}, ${k[1]}` : k[0]);

export function yerOku(): Yer | null {
  try {
    const y = JSON.parse(localStorage.getItem(ANAHTAR) || "null");
    if (!y || typeof y.ad !== "string" || !(Math.abs(y.lat) <= 90) || !(Math.abs(y.lng) <= 180)) return null;
    if (typeof y.lat !== "number" || typeof y.lng !== "number") return null;
    new Intl.DateTimeFormat("tr", { timeZone: y.dilim });
    return { ad: y.ad.slice(0, 80), lat: y.lat, lng: y.lng, dilim: y.dilim || TR };
  } catch {
    return null;
  }
}
/** Saklanamazsa false döner */
export function yerYaz(y: Yer | null): boolean {
  try {
    if (y) localStorage.setItem(ANAHTAR, JSON.stringify(y));
    else localStorage.removeItem(ANAHTAR);
    return true;
  } catch {
    return false;
  }
}
export const yerSec = (k: Kayit): Yer => ({ ad: yerAdi(k), lat: k[2], lng: k[3], dilim: TR });

const uzaklik = (k: Kayit, lat: number, lng: number): number =>
  Math.hypot((k[2] - lat) * 111, (k[3] - lng) * 111 * Math.cos((lat * Math.PI) / 180));
/** Yaklaşık (1 km) konum; ad, listedeki en yakın yerden türetilir */
export function konumdan(lat: number, lng: number): Yer {
  const la = Math.round(lat * 100) / 100,
    ln = Math.round(lng * 100) / 100,
    e = YERLER.reduce((a, b) => (uzaklik(b, la, ln) < uzaklik(a, la, ln) ? b : a));
  return {
    ad: uzaklik(e, la, ln) < 40 ? "Konumum · " + yerAdi(e) + " yakını" : "Konumum",
    lat: la,
    lng: ln,
    dilim: Intl.DateTimeFormat().resolvedOptions().timeZone || TR,
  };
}
/** Konumu bir kez ister; takip etmez. Hata metni kullanıcıya gösterilir. */
export function konumAl(): Promise<Yer> {
  return new Promise((ok, hata) => {
    if (!navigator.geolocation) return hata(new Error("Bu tarayıcı konum vermiyor. Listeden şehir seçebilirsin."));
    navigator.geolocation.getCurrentPosition(
      (p) => ok(konumdan(p.coords.latitude, p.coords.longitude)),
      (e) =>
        hata(
          new Error(
            e.code === 1
              ? "Konum izni verilmedi. Listeden şehir seçebilirsin."
              : "Konum alınamadı. Listeden şehir seçebilirsin.",
          ),
        ),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
    );
  });
}
