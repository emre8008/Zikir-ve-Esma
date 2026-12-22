import { METIN_BOY, taslak, taslakYaz } from "../../core/journal.ts";
import { mk } from "../../ui/dom.js";
import { foot } from "../../ui/controls.js";
import { toast } from "../../ui/feedback.js";

export interface Form {
  /** taslağın adı; aynı form yeniden açılınca yarım kalan yazı geri gelir */
  anahtar: string;
  alanlar: { q: string; ipucu?: string; ilk?: string }[];
  dugme?: string;
  /** false dönerse yazı ekranda ve taslakta kalır */
  kaydet: (v: string[]) => boolean;
}
export const YER_YOK =
  "Kaydedilemedi: bu cihazda kayıt alanı dolu ya da kapalı. Yazın burada duruyor; kopyalayıp saklayabilirsin.";

/** Bir ya da birkaç yazı alanı ve Kaydet düğmesi. `soruYaz` ilk alanın sorusunu değiştirir. */
export function yaziFormu(f: Form): { el: HTMLElement; soruYaz: (q: string) => void } {
  const el = mk("section", "dform"),
    yarim = taslak(f.anahtar),
    kutular: HTMLTextAreaElement[] = [],
    etiketler: HTMLElement[] = [];
  const yazildi = () =>
    taslakYaz(
      f.anahtar,
      kutular.some((k, i) => k.value !== (f.alanlar[i].ilk || "")) ? kutular.map((k) => k.value) : null,
    );
  f.alanlar.forEach((a, i) => {
    const w = mk("label", "dalan"),
      e = mk("span", "dq", a.q),
      k = mk("textarea", "defyaz") as HTMLTextAreaElement;
    k.maxLength = METIN_BOY;
    k.rows = f.alanlar.length > 1 ? 3 : 5;
    k.placeholder = a.ipucu || "İçinden geldiği gibi yaz";
    k.value = yarim[i] ?? a.ilk ?? "";
    k.oninput = yazildi;
    w.append(e, k);
    kutular.push(k);
    etiketler.push(e);
    el.append(w);
  });
  const b = mk("button", "btn", f.dugme || "Kaydet");
  b.onclick = () => {
    const v = kutular.map((k) => k.value.trim());
    if (!v.some(Boolean)) {
      toast("Önce bir şey yaz");
      kutular[0].focus();
      return;
    }
    // Kaydedince ekran yeniden çizilir; taslak ondan önce kalkmalı
    taslakYaz(f.anahtar, null);
    if (!f.kaydet(v)) {
      yazildi();
      toast(YER_YOK);
    }
  };
  el.append(b, foot("Yazdıkların yalnızca bu cihazda kalır; hiçbir yere gönderilmez."));
  if (yarim.length) el.prepend(mk("p", "rsub", "Yarım kalan yazın geri geldi."));
  return {
    el,
    soruYaz: (q) => {
      etiketler[0].textContent = q;
      kutular[0].focus();
    },
  };
}
