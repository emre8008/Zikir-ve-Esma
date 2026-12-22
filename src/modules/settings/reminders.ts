import { S, save } from "../../core/state.js";
import { TIME_RE } from "../../core/schema.js";
import { mk } from "../../ui/dom.js";
import { foot, grp, secT, srow } from "../../ui/controls.js";
import { toast } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { downloadText } from "../stats/data.js";
import { EN_COK, GUNLER, HAZIR, hatirlatmaTakvimi, saatOku, saatYaz, secilenler } from "../../services/reminder-ics.ts";
import type { Ozel } from "../../services/reminder-ics.ts";

function saatKutusu(ad: string, deger: string, yaz: (s: string) => void): HTMLInputElement {
  const i = mk("input", "hsaat") as HTMLInputElement;
  i.type = "time";
  i.value = deger;
  i.setAttribute("aria-label", ad + " saati");
  i.onchange = () => {
    if (TIME_RE.test(i.value)) yaz(i.value);
    else i.value = deger;
  };
  return i;
}
/** `bitince`: saat ya da seçim değişince çağıran ekranı yeniler */
export function remindSheet(bitince?: () => void): void {
  sheet("Hatırlatmalar", (a: HTMLElement) => {
    const ozet = mk("p", "cap"),
      ozel = mk("div"),
      indir = mk("button", "full", "Takvim dosyasını indir (.ics)") as HTMLButtonElement,
      metin = mk("button", "full", "Metni kopyala") as HTMLButtonElement,
      kapat = mk("button", "full", "Kapat");
    ozet.setAttribute("role", "status");
    const guncel = () => {
      const n = secilenler().length;
      ozet.textContent = n ? n + " hatırlatma seçili" : "Hatırlatma seçilmedi";
      indir.disabled = metin.disabled = !n;
      if (typeof bitince === "function") bitince();
    };
    const kaydet = () => {
      save();
      guncel();
    };
    const hazir = HAZIR.map(([id, ad, , g]) => {
      const sw = mk("button", "sw" + (S.hat[id] ? " on" : ""));
      sw.onclick = () => {
        if (S.hat[id]) delete S.hat[id];
        else S.hat[id] = 1;
        sw.classList.toggle("on", !!S.hat[id]);
        kaydet();
      };
      const r = srow(ad, sw, g ? "Her " + GUNLER[g].toLocaleLowerCase("tr") : ""),
        s = saatKutusu(ad, saatOku(id), (v) => {
          saatYaz(id, v);
          kaydet();
        });
      s.onclick = (e) => e.stopPropagation();
      r.classList.add("hsatir");
      const sag = mk("span", "hsag");
      sw.replaceWith(sag);
      sag.append(s, sw);
      return r;
    });
    const ozelCiz = () => {
      ozel.innerHTML = "";
      if (!S.hatO.length) return;
      ozel.append(
        grp(
          ...(S.hatO as Ozel[]).map((o) => {
            const sil = mk("button", "btn ghost", "Sil");
            sil.setAttribute("aria-label", o.ad + " hatırlatmasını sil");
            sil.onclick = () => {
              S.hatO = S.hatO.filter((x: Ozel) => x.id !== o.id);
              kaydet();
              ozelCiz();
            };
            return srow(o.ad, sil, `${GUNLER[o.g]} · ${o.s}`);
          }),
        ),
      );
    };
    const ad = mk("input") as HTMLInputElement,
      gun = mk("select", "hgun") as HTMLSelectElement,
      ekle = mk("button", "full", "Ekle"),
      saat = saatKutusu("Yeni hatırlatma", "12:00", () => {});
    ad.type = "text";
    ad.maxLength = 60;
    ad.placeholder = "Örneğin: İkindi zikri";
    ad.setAttribute("aria-label", "Yeni hatırlatmanın adı");
    gun.setAttribute("aria-label", "Yeni hatırlatmanın günü");
    GUNLER.forEach((g, i) => gun.append(new Option(g, String(i))));
    ekle.onclick = () => {
      const t = ad.value.trim();
      if (!t) {
        toast("Hatırlatmaya bir ad yaz");
        ad.focus();
        return;
      }
      if (S.hatO.length >= EN_COK) return toast(`En fazla ${EN_COK} hatırlatma eklenebilir`);
      S.hatO = [...S.hatO, { id: "h" + Date.now().toString(36), ad: t, s: saat.value || "12:00", g: +gun.value }];
      ad.value = "";
      kaydet();
      ozelCiz();
    };
    const dosya = () => hatirlatmaTakvimi(secilenler(), new Date());
    indir.onclick = () => downloadText("zikirmatik-hatirlatma.ics", dosya(), "text/calendar");
    metin.onclick = () => {
      const olmadi = () => toast("Kopyalama engellendi");
      if (navigator.clipboard) navigator.clipboard.writeText(dosya()).then(() => toast("Kopyalandı"), olmadi);
      else olmadi();
    };
    kapat.onclick = closeSheet;
    const yeni = mk("div", "hyeni");
    yeni.append(gun, saat);
    ozelCiz();
    guncel();
    a.append(
      foot("Uyarıyı telefonunun takvimi verir. Seçtikten sonra dosyayı takvimine ekle."),
      grp(...hazir),
      secT("Kendi hatırlatmaların"),
      ozel,
      ad,
      yeni,
      ekle,
      ozet,
      indir,
      metin,
      foot("Sonradan değiştirirsen ya da kapatırsan, takvimindeki eski kayıtları silip dosyayı yeniden ekle."),
      foot("Yazdığın adlar takvime de geçer. Takvimin bir hesapla eşitleniyorsa kayıtlar o hesaba gider."),
      foot("Namaz vakitleri Namaz ekranından, kandil ve bayramlar Dini günler ekranından takvime eklenir."),
      kapat,
    );
  });
}
