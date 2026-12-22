import { VAKITLER, saat, vakitler } from "./times.ts";
import type { Yer } from "./times.ts";

export const GUN = 30;
export interface TakvimDosyasi {
  metin: string;
  /** Vakit etkinliği sayısı (yenileme hatırlatması hariç) */
  adet: number;
  son: Date | null;
}
export const damga = (d: Date): string => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
/** RFC 5545: satır 75 baytı geçemez; devamı boşlukla başlar */
export function katla(s: string): string {
  const e = new TextEncoder();
  let out = "",
    n = 0;
  for (const c of s) {
    const b = e.encode(c).length;
    if (n + b > 75) {
      out += "\r\n ";
      n = 1;
    }
    out += c;
    n += b;
  }
  return out;
}
/**
 * Seçilen vakitler için 30 günlük takvim dosyası. Geçmiş vakitler atlanır, yer adı dosyaya yazılmaz.
 * Kimlikler sabittir: dosya yeniden eklendiğinde takvim uygulaması aynı günün kaydını güncelleyebilir.
 */
export function vakitTakvimi(y: Yer, secili: Record<string, number>, once: number, simdi: Date): TakvimDosyasi {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Zikirmatik//TR", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Namaz"],
    sira = Math.floor(simdi.getTime() / 60000);
  const ekle = (id: string, an: Date, ad: string, not: string, dk: number) =>
    L.push(
      "BEGIN:VEVENT",
      `UID:zikirmatik-${id}@local`,
      "DTSTAMP:" + damga(simdi),
      "SEQUENCE:" + sira,
      "DTSTART:" + damga(an),
      "DURATION:PT10M",
      "TRANSP:TRANSPARENT",
      "SUMMARY:" + ad,
      "DESCRIPTION:" + not,
      "BEGIN:VALARM",
      dk ? `TRIGGER:-PT${dk}M` : "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + ad,
      "END:VALARM",
      "END:VEVENT",
    );
  let adet = 0,
    son: Date | null = null;
  for (let g = 0; g < GUN; g++) {
    const V = vakitler(y, simdi, g);
    if (!V) continue;
    const gun = new Intl.DateTimeFormat("en-CA", { timeZone: y.dilim }).format(V[2].an);
    VAKITLER.forEach(([k, ad], i) => {
      const an = V[i].an;
      if (!secili[k] || an.getTime() - once * 60000 <= simdi.getTime()) return;
      ekle(
        `vakit-${gun}-${k}`,
        an,
        `${ad} ${saat(an, y.dilim)}`,
        "Yaklaşık hesaptır. Resmî Diyanet takvimi değildir. Oruçta ve iftarda resmî takvimi ya da ezanı esas al.",
        once,
      );
      adet++;
      son = an;
    });
  }
  if (son)
    ekle(
      "vakit-yenile",
      new Date((son as Date).getTime() - 86400000),
      "Namaz hatırlatmalarını yenile",
      "Takvimdeki namaz vakitleri yarın bitiyor. Kalp › Zikir › Namaz ekranından yeniden ekleyebilirsin.",
      0,
    );
  L.push("END:VCALENDAR");
  return { metin: L.map(katla).join("\r\n") + "\r\n", adet, son };
}
