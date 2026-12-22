import { lnk } from "../../ui/controls.js";
import { TAB } from "../../ui/dom.js";
import { goTab } from "../../app/navigation.js";
import { yerOku } from "../../services/place.ts";
import { kalan, saat, siradaki } from "../../services/times.ts";

let saatci = 0;
/** Ana Sayfa satırı: sıradaki vakit, yer ve kalan süre */
export function namazSatiri(): HTMLElement {
  clearInterval(saatci);
  const y = yerOku(),
    r = lnk("🕌 Namaz vakitleri", "Şehrini seçince burada görünür", () => goTab("prayer")) as HTMLElement;
  if (!y) return r;
  const m = r.querySelector(".rm") as HTMLElement;
  const ciz = () => {
    const simdi = new Date(),
      s = siradaki(y, simdi);
    (m.children[0] as HTMLElement).textContent = s
      ? `🕌 ${s.sonraki.ad} ${saat(s.sonraki.an, y.dilim)}`
      : "🕌 Namaz vakitleri";
    (m.children[1] as HTMLElement).textContent = s
      ? `${kalan(s.sonraki.an.getTime() - simdi.getTime())} kaldı · ${y.ad}`
      : y.ad;
  };
  ciz();
  saatci = window.setInterval(() => {
    if (!r.isConnected || TAB !== "today") return clearInterval(saatci);
    if (!document.hidden) ciz();
  }, 10000);
  return r;
}
