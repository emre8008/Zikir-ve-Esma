import { $ } from "../../core/state.js";
import { mk, TAB } from "../../ui/dom.js";
import { act, foot, grp, lnk, secT } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toast } from "../../ui/feedback.js";
import { nz, openCat } from "../library/library.js";
import { openSub } from "../settings/settings.js";
import { konumAl, YERLER, yerAdi, yerOku, yerSec, yerYaz } from "../../services/place.ts";
import { kalan, saat, siradaki, vakitler } from "../../services/times.ts";
import type { Yer } from "../../services/times.ts";
import { vakitHatirlat } from "./reminder.ts";
import { kibleKarti, pusulaKapat } from "./qibla.ts";

/** Yer seçilince çalışır; başka ekrandan açıldığında o ekranı yeniler */
let sonra: ((y: Yer) => void) | null = null;
function kaydet(y: Yer): void {
  if (!yerYaz(y)) toast("Seçim bu cihazda saklanamadı");
  closeSheet();
  if (sonra) sonra(y);
  else renderPrayer(y);
}
function konumDugmesi(sinif: string): HTMLElement {
  const b = mk("button", sinif, "Konumumu bir kez kullan") as HTMLButtonElement;
  b.onclick = () => {
    b.disabled = true;
    b.textContent = "Konum alınıyor…";
    konumAl().then(kaydet, (e: Error) => {
      b.disabled = false;
      b.textContent = "Konumumu bir kez kullan";
      toast(e.message);
    });
  };
  return b;
}
export function yerSheet(bitince: ((y: Yer) => void) | null = null): void {
  sonra = bitince;
  sheet("Şehir veya ilçe seç", (a: HTMLElement) => {
    const i = mk("input") as HTMLInputElement,
      g = mk("div", "yliste");
    i.type = "search";
    i.placeholder = "Örneğin Ankara ya da Alanya";
    i.setAttribute("aria-label", "Şehir veya ilçe ara");
    const ciz = () => {
      const q = nz(i.value.trim()),
        ilk = (k: (typeof YERLER)[number]) => (nz(k[0]).startsWith(q) ? 0 : 1),
        L = q
          ? YERLER.filter((k) => nz(yerAdi(k)).includes(q)).sort((x, y) => ilk(x) - ilk(y))
          : YERLER.filter((k) => !k[1]);
      g.innerHTML = "";
      g.append(
        L.length
          ? grp(...L.slice(0, 81).map((k) => act(yerAdi(k), () => kaydet(yerSec(k)))))
          : mk("div", "empty", "Bulunamadı. İlçen listede yoksa ilini seçebilirsin."),
      );
    };
    i.oninput = ciz;
    ciz();
    const k = mk("button", "full", "Kapat");
    k.onclick = closeSheet;
    a.append(
      i,
      konumDugmesi("full"),
      foot(
        "Konum yalnızca düğmeye bastığında bir kez istenir. Yaklaşık yer bu cihazda kalır, hiçbir yere gönderilmez.",
      ),
      g,
      k,
    );
  });
}
function tablo(y: Yer, gun: number): void {
  sheet(gun + " günlük vakitler", (a: HTMLElement) => {
    const t = mk("table", "vhafta"),
      bas = mk("tr");
    ["", "İms", "Gün", "Öğl", "İki", "Akş", "Yat"].forEach((x, i) => {
      const h = mk("th", "", x);
      h.setAttribute("scope", "col");
      h.setAttribute("aria-label", ["Tarih", "İmsak", "Güneş", "Öğle", "İkindi", "Akşam", "Yatsı"][i]);
      bas.append(h);
    });
    t.append(bas);
    const simdi = new Date();
    for (let i = 0; i < gun; i++) {
      const L = vakitler(y, simdi, i);
      if (!L) continue;
      const r = mk("tr"),
        h = mk("th", "", L[2].an.toLocaleDateString("tr-TR", { timeZone: y.dilim, day: "numeric", weekday: "short" }));
      h.setAttribute("scope", "row");
      r.append(h, ...L.map((v) => mk("td", "", saat(v.an, y.dilim))));
      t.append(r);
    }
    const k = mk("button", "full", "Kapat");
    k.onclick = closeSheet;
    const kay = mk("div", "vkay");
    kay.tabIndex = 0;
    kay.setAttribute("role", "region");
    kay.setAttribute("aria-label", gun + " günlük vakit tablosu");
    kay.append(t);
    a.append(mk("p", "cap", y.ad), kay, foot("Yaklaşık hesaptır."), k);
  });
}

let saatci = 0;
function baglantilar(): HTMLElement[] {
  return [
    secT("Namaz için"),
    grp(
      lnk("🕌 Namaz sûre ve duaları", "Okunuş ve anlam", () => openCat("m")),
      lnk("⏰ Zikir hatırlatması", "Sabah ve akşam zikri için", () => openSub("remind", "Namaz")),
    ),
  ];
}
/** @param secili Yeni seçilen yer; saklama başarısız olsa bile gösterilir */
export function renderPrayer(secili?: Yer): void {
  const h = $("prayer") as HTMLElement,
    y = secili || yerOku();
  sonra = null; // vazgeçilen eski seçim penceresinin geri çağrısı kalmasın
  clearInterval(saatci);
  pusulaKapat();
  h.innerHTML = "";
  h.append(mk("h1", "lg", "Namaz"));
  if (!y) {
    const b = mk("button", "btn vsec", "Şehir seç");
    b.onclick = () => yerSheet();
    h.append(
      mk(
        "div",
        "card bilgi",
        "Vakitleri ve kıbleyi görmek için şehrini seç ya da konumunu bir kez kullan. Bu bilgi yalnızca bu cihazda kalır.",
      ),
      b,
      konumDugmesi("btn vsec"),
      ...baglantilar(),
    );
    return;
  }
  const yer = mk("button", "btn vyer", "📍 " + y.ad),
    govde = mk("div");
  yer.setAttribute("aria-label", y.ad + ", yeri değiştir");
  yer.onclick = () => yerSheet();
  h.append(yer, govde);
  let imza = "";
  const ciz = () => {
    const simdi = new Date(),
      s = siradaki(y, simdi),
      L = vakitler(y, simdi);
    if (!s || !L) {
      govde.replaceChildren(mk("div", "card bilgi", "Bu yer için vakitler güvenilir biçimde hesaplanamıyor."));
      return;
    }
    const im = s.sonraki.an.getTime() + "|" + L[0].an.getTime();
    if (im !== imza) {
      imza = im;
      const k = mk("div", "card vkart"),
        g = mk("div", "group");
      k.append(
        mk("div", "vad", s.sonraki.ad + " vaktine"),
        mk("div", "vkal"),
        mk("div", "rsub", saat(s.sonraki.an, y.dilim)),
      );
      L.forEach((v, i) => {
        const r = mk("div", "row vrow" + (i === s.simdiki ? " on" : ""));
        r.append(mk("div", "rm", v.ad), mk("b", "", saat(v.an, y.dilim)));
        if (i === s.simdiki) r.setAttribute("aria-current", "time");
        g.append(r);
      });
      govde.replaceChildren(k, g);
    }
    (govde.querySelector(".vkal") as HTMLElement).textContent = kalan(s.sonraki.an.getTime() - simdi.getTime());
  };
  ciz();
  saatci = window.setInterval(() => {
    if (!h.isConnected || TAB !== "prayer") return clearInterval(saatci);
    if (!document.hidden) ciz();
  }, 5000);
  h.append(
    mk("div", "vara"),
    grp(
      lnk("📅 7 günlük vakitler", "", () => tablo(y, 7)),
      lnk("🗓️ 30 günlük vakitler", "", () => tablo(y, 30)),
      lnk("🔔 Vakitleri takvime ekle", "Seçtiğin vakitlerde telefonun uyarsın", () => vakitHatirlat(y)),
    ),
    foot(
      "Yaklaşık hesap: resmî Diyanet takvimi değildir, birkaç dakika fark olabilir. " +
        "Oruca başlarken ve iftarda resmî takvimi ya da ezanı esas al." +
        (y.dilim === "Europe/Istanbul" ? "" : " Yöntem Türkiye içindir; yurt dışında fark büyüyebilir."),
    ),
    secT("Kıble"),
    kibleKarti(y),
    ...baglantilar(),
    foot("Yer koordinatları: GeoNames (CC BY 4.0). Hesap: Adhan kütüphanesi."),
  );
}
