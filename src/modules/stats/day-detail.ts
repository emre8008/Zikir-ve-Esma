import { adOf } from "../../core/counts.js";
import { gunDetay } from "../../core/history.ts";
import { NL, mk } from "../../ui/dom.js";
import { sheet } from "../../ui/sheet.js";
import { grp, secT, srow } from "../../ui/controls.js";
import { fmtDate } from "./data.js";

const saat = (t: number) => new Date(t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
const satir = (ad: string, sag: string, alt?: string): HTMLElement => {
  const r = srow(ad.slice(0, 60), mk("span", "pill", sag), alt);
  (r.querySelector(".rm div") as HTMLElement).className = "rtt serif";
  return r;
};

/** Bir günün zikir toplamları ve saat saat kayıtları */
export function gunSayfasi(g: string): void {
  sheet(fmtDate(g), (a: HTMLElement) => {
    const govde = mk("div", "gundetay", "Yükleniyor…");
    a.append(govde);
    void gunDetay(g).then(({ kayitlar, sayilar }) => {
      govde.textContent = "";
      const L = Object.entries(sayilar)
        .filter(([, n]) => n > 0)
        .sort((x, y) => y[1] - x[1]);
      if (L.length)
        govde.append(
          secT("Zikirler"),
          grp(...L.map(([id, n]) => satir(adOf(id) || "Silinmiş zikir", n.toLocaleString(NL())))),
        );
      if (kayitlar.length)
        govde.append(
          secT("Saat saat"),
          grp(
            ...kayitlar.map((k) => {
              const s = saat(k.b) === saat(k.s) ? saat(k.b) : saat(k.b) + " – " + saat(k.s);
              return satir(
                adOf(k.i) || "Silinmiş zikir",
                k.n.toLocaleString(NL()),
                s + (k.t ? " · hedef tamamlandı ✓" : ""),
              );
            }),
          ),
        );
      else
        govde.append(
          mk(
            "p",
            "foot",
            L.length
              ? "Bu gün için saat bilgisi kaydedilmemiş."
              : "Bu gün için ayrıntı yok; yalnızca toplam kaydedilmiş.",
          ),
        );
    });
  });
}
