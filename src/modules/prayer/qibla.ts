import { mk } from "../../ui/dom.js";
import { foot } from "../../ui/controls.js";
import { kible, sapma, yonAdi } from "../../services/times.ts";
import type { Yer } from "../../services/times.ts";

type YonOlayi = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };
let dinleyici: ((e: Event) => void) | null = null,
  bekle = 0;
const OLAYLAR = ["deviceorientationabsolute", "deviceorientation"];
export function pusulaKapat(): void {
  clearTimeout(bekle);
  if (dinleyici) OLAYLAR.forEach((o) => window.removeEventListener(o, dinleyici as EventListener));
  dinleyici = null;
}
/** Telefonun üst kenarının baktığı yön (manyetik kuzeyden derece); bilinmiyorsa null */
export function bakis(e: YonOlayi, ekran = 0): number | null {
  if (typeof e.webkitCompassHeading === "number" && e.webkitCompassHeading >= 0)
    return (e.webkitCompassHeading + ekran + 360) % 360;
  if (e.absolute && typeof e.alpha === "number") return (360 - e.alpha + ekran + 360) % 360;
  return null;
}
/** Pusulanın bildirdiği olası sapma (derece). null: telefon bildirmiyor; Infinity: pusula ayarsız */
export function pusulaSapmasi(e: YonOlayi): number | null {
  const d = e.webkitCompassAccuracy;
  return typeof d !== "number" ? null : d < 0 ? Infinity : d;
}
const SEKIZ = "Telefonu metalden uzakta, havada birkaç kez 8 çizer gibi döndür.";
export function kibleKarti(y: Yer): HTMLElement {
  const a = kible(y),
    m = sapma(y),
    k = mk("div", "card kible"),
    d = mk("div", "kdaire"),
    ok = mk("div", "kok2"),
    durum = mk("div", "rsub"),
    b = mk("button", "btn", "Canlı pusulayı aç");
  d.setAttribute("aria-hidden", "true");
  d.append(mk("span", "kkuzey", "K"), ok);
  ok.innerHTML =
    '<svg viewBox="0 0 100 100"><path d="M50 4 L64 38 L54 34 V92 H46 V34 L36 38 Z" fill="currentColor"/></svg>';
  ok.style.transform = `rotate(${a}deg)`;
  durum.setAttribute("role", "status");
  durum.textContent = "Ok, daire üzerindeki K (kuzey) yukarıdayken kıbleyi gösterir.";
  // Aynı cümle yeniden yazılmaz; ekran okuyucu her ölçümde tekrar etmesin
  const yaz = (t: string) => {
    const k = t.replace(/\d+/, "");
    if (k !== durum.textContent?.replace(/\d+/, "")) durum.textContent = t;
  };
  const kapat = (t: string) => {
    pusulaKapat();
    b.textContent = "Canlı pusulayı aç";
    d.style.transform = "";
    d.classList.remove("tam");
    durum.textContent = t;
  };
  b.onclick = async () => {
    if (dinleyici) return kapat("Pusula kapatıldı.");
    const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
    if (!D) return kapat("Bu cihazda pusula yok. Kıble açısını kullanabilirsin.");
    if (D.requestPermission) {
      const izin = await D.requestPermission().catch(() => "denied");
      if (izin !== "granted") return kapat("Pusula izni verilmedi. Kıble açısını kullanabilirsin.");
    }
    if (!k.isConnected || dinleyici) return;
    let geldi = false;
    dinleyici = (e) => {
      const s = pusulaSapmasi(e as YonOlayi);
      if (s === Infinity) {
        clearTimeout(bekle);
        geldi = false;
        d.classList.remove("tam");
        yaz("Pusula ayar istiyor. " + SEKIZ);
        return;
      }
      const b0 = bakis(e as YonOlayi, screen.orientation?.angle || 0);
      if (b0 === null) return;
      // Telefon manyetik kuzeyi ölçer; gerçek kuzeye çevrilir
      const v = b0 + (m || 0);
      if (!geldi) {
        geldi = true;
        clearTimeout(bekle);
      }
      const zayif = s !== null && s > 20;
      yaz(
        zayif
          ? `Pusula ${Math.round(s)}° kadar şaşabilir. ` + SEKIZ
          : "Telefonu yatay tut, ok yukarıyı gösterene kadar dön.",
      );
      d.style.transform = `rotate(${-v}deg)`;
      const fark = Math.abs(((a - v + 540) % 360) - 180);
      d.classList.toggle("tam", fark < 5 && !zayif);
    };
    OLAYLAR.forEach((o) => window.addEventListener(o, dinleyici as EventListener));
    b.textContent = "Pusulayı kapat";
    durum.textContent = "Pusula bekleniyor…";
    bekle = window.setTimeout(() => kapat("Pusula verisi gelmedi. Kıble açısını kullanabilirsin."), 4000);
  };
  k.append(
    mk("div", "vkal", Math.round(a) + "°"),
    mk("div", "rsub", `Kuzeyden saat yönünde · ${yonAdi(a)}`),
    d,
    durum,
    b,
    foot(
      (m === null
        ? "Açı gerçek kuzeye göredir; pusulanın gösterdiği manyetik kuzey bulunduğun yere göre farklı olabilir. "
        : `Açı gerçek kuzeye göredir. Ayrı bir pusulayla bakıyorsan yaklaşık ${Math.round(a - m)}° yönüne dön. `) +
        "Metal eşyalar ve mıknatıslı kılıf pusulayı şaşırtabilir. Ok yanlış ya da takılmış görünüyorsa: " +
        SEKIZ,
    ),
  );
  return k;
}
