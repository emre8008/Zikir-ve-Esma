import { damga, katla } from "./prayer-ics.ts";

const AYLAR = [
  "Muharrem",
  "Safer",
  "Rebiulevvel",
  "Rebiulahir",
  "Cemaziyelevvel",
  "Cemaziyelahir",
  "Recep",
  "Şaban",
  "Ramazan",
  "Şevval",
  "Zilkade",
  "Zilhicce",
];
const GUN_MS = 86400000;
/** Ümmü'l-Kurâ takvimi; 22.12.2026–31.12.2027 arası resmî Türkiye takvimiyle gün gün karşılaştırıldı */
const F = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const VAR = F.resolvedOptions().calendar === "islamic-umalqura";
/** Bu yılın sonuna kadarki dini günler yayımlanmış listelerle karşılaştırıldı; sonrası tahminîdir */
export const DOGRULANAN_YIL = 2027;

/** Cihazın bugünü, UTC gece yarısı olarak (yaz saati kaymalarından etkilenmez) */
export const gunBasi = (d: Date): Date => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));

export interface Hicri {
  g: number;
  a: number;
  y: number;
}
/** @param d UTC gece yarısı. Tarayıcı bu takvimi bilmiyorsa null. */
export function hicri(d: Date): Hicri | null {
  if (!VAR) return null;
  const p = F.formatToParts(d),
    al = (t: string) => parseInt(p.find((x) => x.type === t)?.value || "", 10),
    h = { g: al("day"), a: al("month"), y: al("year") };
  return h.g && h.a && h.y ? h : null;
}
export const hicriMetin = (h: Hicri): string => `${h.g} ${AYLAR[h.a - 1]} ${h.y}`;

export interface DiniGun {
  ad: string;
  /** UTC gece yarısı */
  bas: Date;
  /** Kaç gün sürdüğü */
  sure: number;
  /** Akşam başlayan gece (o günü ertesi güne bağlayan) */
  gece: boolean;
  hicri: string;
  tahmini: boolean;
}
/** [hicrî ay, gün, ad, süre, gece mi]. Geceler, akşamı kandil olan günle yazılır. */
const SABIT: [number, number, string, number, boolean][] = [
  [1, 1, "Hicrî Yılbaşı", 1, false],
  [1, 10, "Aşure Günü", 1, false],
  [3, 11, "Mevlid Kandili", 1, true],
  [7, 1, "Üç ayların başlangıcı", 1, false],
  [7, 26, "Miraç Kandili", 1, true],
  [8, 14, "Berat Kandili", 1, true],
  [9, 1, "Ramazan’ın başlangıcı", 1, false],
  [9, 26, "Kadir Gecesi", 1, true],
  [10, 1, "Ramazan Bayramı", 3, false],
  [12, 9, "Kurban Bayramı arefesi", 1, false],
  [12, 10, "Kurban Bayramı", 4, false],
];
/** `bas` gününden itibaren `gun` gün içindeki (süren bayramlar dahil) dini günler */
export function diniGunler(bas: Date, gun = 370): DiniGun[] {
  const L: DiniGun[] = [];
  const ekle = (d: Date, ad: string, sure: number, gece: boolean) => {
    const son = d.getTime() + (sure - 1) * GUN_MS;
    if (son < bas.getTime() || d.getTime() >= bas.getTime() + gun * GUN_MS) return;
    const h = hicri(d);
    if (h) L.push({ ad, bas: d, sure, gece, hicri: hicriMetin(h), tahmini: d.getUTCFullYear() > DOGRULANAN_YIL });
  };
  for (let i = -4; i <= gun + 1; i++) {
    const d = new Date(bas.getTime() + i * GUN_MS),
      h = hicri(d);
    if (!h) return [];
    for (const [a, g, ad, sure, gece] of SABIT) if (h.a === a && h.g === g) ekle(d, ad, sure, gece);
    const dun = new Date(d.getTime() - GUN_MS);
    if (h.a === 10 && h.g === 1) ekle(dun, "Ramazan Bayramı arefesi", 1, false);
    // Regaib: Recep ayının ilk cuma gecesi, yani perşembeyi cumaya bağlayan gece
    if (h.a === 7 && h.g <= 7 && d.getUTCDay() === 5) ekle(dun, "Regaib Kandili", 1, true);
  }
  return L.sort((x, y) => x.bas.getTime() - y.bas.getTime());
}
export const kalanGun = (x: DiniGun, bugun: Date): number =>
  Math.max(0, Math.round((x.bas.getTime() - bugun.getTime()) / GUN_MS));

const BAGLA = [
  "pazarı pazartesiye",
  "pazartesiyi salıya",
  "salıyı çarşambaya",
  "çarşambayı perşembeye",
  "perşembeyi cumaya",
  "cumayı cumartesiye",
  "cumartesiyi pazara",
];
export const geceMetni = (d: Date): string => BAGLA[d.getUTCDay()] + " bağlayan gece";

const kimlik = (t: string): string =>
  t
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[^\w ]/g, "")
    .replace(/ /g, "-")
    .toLowerCase();
/** Tam gün etkinlikler; o gün sabah 9'da uyarır */
export function diniGunTakvimi(L: DiniGun[], simdi: Date): string {
  const g = (d: Date) => damga(d).slice(0, 8),
    X = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Zikirmatik//TR",
      "CALSCALE:GREGORIAN",
      "X-WR-CALNAME:Dini Günler",
    ];
  for (const x of L) {
    const ad = x.ad + (x.tahmini ? " (tahminî)" : "");
    X.push(
      "BEGIN:VEVENT",
      `UID:zikirmatik-gun-${kimlik(x.ad + " " + x.hicri.split(" ")[2])}@local`,
      "DTSTAMP:" + damga(simdi),
      "SEQUENCE:" + Math.floor(simdi.getTime() / 60000),
      "DTSTART;VALUE=DATE:" + g(x.bas),
      "DTEND;VALUE=DATE:" + g(new Date(x.bas.getTime() + x.sure * GUN_MS)),
      "TRANSP:TRANSPARENT",
      "SUMMARY:" + ad,
      "DESCRIPTION:" + x.hicri + (x.gece ? " - " + geceMetni(x.bas) : ""),
      "BEGIN:VALARM",
      "TRIGGER:PT9H",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + ad,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  X.push("END:VCALENDAR");
  return X.map(katla).join("\r\n") + "\r\n";
}
