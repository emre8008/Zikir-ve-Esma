import { S, save } from "../../core/state.js";
import { downloadText } from "../stats/data.js";
import { mk } from "../../ui/dom.js";
import { foot, grp, secT, segc, srow } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { GUN, vakitTakvimi } from "../../services/prayer-ics.ts";
import { VAKITLER } from "../../services/times.ts";
import type { Yer } from "../../services/times.ts";

export function vakitHatirlat(y: Yer): void {
  sheet("Vakitleri takvime ekle", (a: HTMLElement) => {
    const sec = S.vHat as Record<string, number>,
      ozet = mk("p", "cap"),
      indir = mk("button", "full", "Takvim dosyasını indir") as HTMLButtonElement,
      kapat = mk("button", "full", "Kapat");
    ozet.setAttribute("role", "status");
    const yaz = () => {
      const t = vakitTakvimi(y, sec, S.vOnce, new Date());
      indir.disabled = !t.adet;
      ozet.textContent = t.son
        ? `${t.adet} hatırlatma, son gün ${t.son.toLocaleDateString("tr-TR", { timeZone: y.dilim, day: "numeric", month: "long" })}`
        : "En az bir vakit seç.";
    };
    const satirlar = VAKITLER.map(([k, ad]) => {
      const sw = mk("button", "sw" + (sec[k] ? " on" : ""));
      sw.onclick = () => {
        if (sec[k]) delete sec[k];
        else sec[k] = 1;
        sw.classList.toggle("on", !!sec[k]);
        save();
        yaz();
      };
      return srow(ad, sw);
    });
    indir.onclick = () =>
      downloadText("namaz-vakitleri.ics", vakitTakvimi(y, sec, S.vOnce, new Date()).metin, "text/calendar");
    kapat.onclick = closeSheet;
    yaz();
    a.append(
      mk("p", "cap", `${y.ad} · önümüzdeki ${GUN} gün`),
      grp(...satirlar),
      secT("Ne zaman uyarsın?"),
      segc(
        [
          [0, "0 dk"],
          [5, "5 dk"],
          [10, "10 dk"],
          [15, "15 dk"],
          [30, "30 dk"],
        ],
        "vOnce",
        yaz,
      ),
      foot("Vakitten kaç dakika önce uyaracağını gösterir. 0 dk: tam vaktinde."),
      ozet,
      indir,
      foot("Vakitler yaklaşık hesaptır. Ayrı bir takvime eklersen sonra topluca silmek kolay olur."),
      foot("Şehrini değiştirirsen eski hatırlatmaları silip dosyayı yeniden ekle."),
      foot("Google Takvim’e dosya bilgisayardan eklenir; uyarı süresini takvimin kendi ayarı belirleyebilir."),
      foot("Şehir adın dosyada yazmaz. Takvimin bir hesapla eşitleniyorsa kayıtlar o hesaba da gider."),
      kapat,
    );
  });
}
