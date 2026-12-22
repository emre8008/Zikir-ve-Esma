import { S } from "../core/state.js";
import { damga, katla } from "./prayer-ics.ts";

/** g: 0 her gün, 1 pazartesi … 7 pazar */
export interface Ozel {
  id: string;
  ad: string;
  s: string;
  g: number;
}
export interface Hatirlatici extends Ozel {
  not: string;
}
export const GUNLER = ["Her gün", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const KOD = ["", "MO", "TU", "WE", "TH", "FR", "SA", "SU"];
/** Hazır hatırlatıcılar: [kimlik, ad, not, gün] */
export const HAZIR: [string, string, string, number][] = [
  ["sabah", "Sabah zikri", "Zikirmatik › Zikir", 0],
  ["aksam", "Akşam zikri", "Zikirmatik › Zikir", 0],
  ["ayet", "Günün âyeti", "Zikirmatik › Ana Sayfa", 0],
  ["dua", "Dua vakti", "Zikirmatik › Daha Fazla › Dua ve zikir kütüphanesi", 0],
  ["kuran", "Kur’an okuma", "Zikirmatik › Kur’an", 0],
  ["hedef", "Günlük ibadet hedefi", "Zikirmatik › Ana Sayfa", 0],
  ["cuma", "Hayırlı cumalar", "Zikirmatik › Ana Sayfa", 5],
];
export const EN_COK = 20;
export const saatOku = (id: string): string =>
  id === "sabah" ? S.rAm : id === "aksam" ? S.rPm : (S.hatS as Record<string, string>)[id];
export function saatYaz(id: string, s: string): void {
  if (id === "sabah") S.rAm = s;
  else if (id === "aksam") S.rPm = s;
  else S.hatS[id] = s;
}
export const secilenler = (): Hatirlatici[] => [
  ...HAZIR.filter(([id]) => S.hat[id]).map(([id, ad, not, g]) => ({ id, ad, not, g, s: saatOku(id) })),
  ...(S.hatO as Ozel[]).map((o) => ({ ...o, not: "Zikirmatik" })),
];
const iki = (n: number): string => String(n).padStart(2, "0");
/** RFC 5545 metin kaçışı */
const kacis = (t: string): string => t.replace(/[\\;,]/g, "\\$&").replace(/\s+/g, " ");

/** Tekrarlayan hatırlatmalar. Saat yereldir: telefon hangi dilimdeyse o saatte uyarır. */
export function hatirlatmaTakvimi(L: Hatirlatici[], simdi: Date): string {
  const sira = Math.floor(simdi.getTime() / 60000);
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Zikirmatik//TR",
      "CALSCALE:GREGORIAN",
      ...L.flatMap((h) => {
        // İlk gün, tekrar kuralındaki güne denk gelmelidir
        const ileri = h.g ? (h.g - (simdi.getDay() || 7) + 7) % 7 : 0,
          d = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + ileri),
          ad = kacis(h.ad);
        return [
          "BEGIN:VEVENT",
          `UID:zikirmatik-${h.id}@local`,
          "DTSTAMP:" + damga(simdi),
          "SEQUENCE:" + sira,
          `DTSTART:${d.getFullYear()}${iki(d.getMonth() + 1)}${iki(d.getDate())}T${h.s.replace(":", "")}00`,
          "DURATION:PT15M",
          "RRULE:FREQ=" + (h.g ? "WEEKLY;BYDAY=" + KOD[h.g] : "DAILY"),
          "TRANSP:TRANSPARENT",
          "SUMMARY:" + ad,
          "DESCRIPTION:" + kacis(h.not),
          "BEGIN:VALARM",
          "TRIGGER:PT0M",
          "ACTION:DISPLAY",
          "DESCRIPTION:" + ad,
          "END:VALARM",
          "END:VEVENT",
        ];
      }),
      "END:VCALENDAR",
    ]
      .map(katla)
      .join("\r\n") + "\r\n"
  );
}
