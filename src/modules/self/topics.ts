import { kendimSekme } from "./tabs.ts";
import { $, S, persist } from "../../core/state.js";
import { defter, ekle } from "../../core/journal.ts";
import { mk } from "../../ui/dom.js";
import { acilir, act, foot, grp, lnk, secT } from "../../ui/controls.js";
import { toast, toastUndo } from "../../ui/feedback.js";
import { refresh } from "../../app/navigation.js";
import { openCat } from "../library/library.js";
import { sureAc } from "../quran/reader.ts";
import { KONULAR, KONU_GRUP } from "../../content/kisisel/konular.ts";
import type { Konu } from "../../content/kisisel/konular.ts";
import { DESTEK, KAYNAK } from "../../content/kisisel/kaynaklar.ts";
import { YER_YOK, yaziFormu } from "./form.ts";
import { gecmis, silGeriAl } from "./entries.ts";
import { soruKarti } from "./daily.ts";

let acikGrup: string = "ic";
export function renderSelf(): void {
  const h = $("self") as HTMLElement,
    say: Record<string, number> = {};
  defter().forEach((y) => {
    if (y.tur === "konu" && y.k) say[y.k] = (say[y.k] || 0) + 1;
  });
  h.innerHTML = "";
  h.append(
    mk("h1", "lg", "Kendini Tanı"),
    mk("p", "cap", "Kendini sorgula, anla, geliş."),
    kendimSekme("self"),
    soruKarti(),
    secT("Günlüğüm ve değerlendirmeler"),
    grp(
      lnk("📔 Günlüğüm", "Düşünceler, hedefler, şükür, sözler", () => openCat("d:gunluk")),
      lnk("🌙 Günlük değerlendirme", "Bugüne üç kısa soru", () => openCat("d:yaz:degerlendirme")),
      lnk("🗓️ Haftalık değerlendirme", "Haftana kısa bir bakış", () => openCat("d:hafta")),
      lnk("📅 Aylık değerlendirme", "Aya biraz uzaktan bak", () => openCat("d:ay")),
    ),
  );
  h.append(secT(`Konular · ${KONULAR.length}`));
  KONU_GRUP.forEach(([g, ad]) =>
    h.append(
      acilir(
        ad,
        [
          grp(
            ...KONULAR.filter((k) => k.grup === g).map((k) =>
              lnk(k.ad, k.ozet + (say[k.id] ? ` · ${say[k.id]} yazın var` : ""), () => openCat("d:konu:" + k.id)),
            ),
          ),
        ],
        acikGrup === g,
        (a: boolean) => {
          if (a) acikGrup = g;
          else if (acikGrup === g) acikGrup = "";
        },
      ),
    ),
  );
  h.append(foot(DESTEK));
}
export const kaynaklar = (L: string[] | undefined): HTMLElement[] =>
  L?.length
    ? [
        acilir(
          "Bilimsel kaynak",
          L.map((k) => foot(KAYNAK[k])),
        ),
      ]
    : [];
export const paragraf = (t: string): HTMLElement => mk("p", "dpar", t);

export function renderKonu(h: HTMLElement, id: string): string | null {
  const k = KONULAR.find((x) => x.id === id);
  if (!k) return null;
  if (S.dSon !== id) {
    S.dSon = id;
    persist();
  }
  const form = yaziFormu({
    anahtar: "konu:" + id,
    alanlar: [{ q: "Kendi değerlendirmen", ipucu: "Bu konuda sen neredesin?" }],
    kaydet: ([t]) => {
      const q = form.el.querySelector(".dq")?.textContent || "",
        y = ekle({ tur: "konu", k: id, b: q === "Kendi değerlendirmen" ? k.ad : q, t });
      if (!y) return false;
      refresh();
      toast("Kaydedildi");
      return true;
    },
  });
  h.append(
    mk("h1", "lg", k.ad),
    mk("p", "cap", k.ozet),
    ...k.nedir.map(paragraf),
    acilir("Neden önemli?", [paragraf(k.onem)]),
    acilir(
      "Farklı bakışlar",
      k.bakis.map(([b, t]) => {
        const c = mk("div", "dbakis");
        c.append(mk("b", "", b), mk("p", "", t));
        return c;
      }),
    ),
    acilir(
      "Günlük hayattan",
      k.ornek.map((t) => mk("p", "dornek", t)),
    ),
    secT("Kendine sor"),
    grp(
      ...k.soru.map((q) => {
        const b = act(q, () => {
          form.soruYaz(q);
          form.el.scrollIntoView({ block: "center" });
        });
        b.setAttribute("aria-label", q + " Bu soruya yaz");
        b.classList.add("okunur");
        return b;
      }),
    ),
    foot("Yazmak istediğin soruya dokun."),
    form.el,
    ...adim(k),
    ...(k.ayet
      ? [
          secT("Kur’an’dan"),
          grp(
            lnk("📖 İlgili âyet", k.ayet.join(":") + " · okunuş ve anlam", () =>
              sureAc(...(k.ayet as [number, number])),
            ),
          ),
        ]
      : []),
    ...kaynaklar(k.kaynak),
  );
  gecmis(
    h,
    "Önceki yazıların",
    defter().filter((y) => y.tur === "konu" && y.k === id),
  );
  const s = KONULAR[(KONULAR.indexOf(k) + 1) % KONULAR.length];
  h.append(secT("Sıradaki konu"), grp(lnk(s.ad, s.ozet, () => openCat("d:konu:" + s.id))), foot(DESTEK));
  return k.ad;
}
function adim(k: Konu): HTMLElement[] {
  const c = mk("div", "card dkart dadim"),
    b = mk("button", "ano", "Kendime söz olarak ekle");
  b.onclick = () => {
    const y = ekle({ tur: "soz", k: k.id, b: k.ad, t: k.adim });
    if (!y) return toast(YER_YOK);
    toastUndo("Günlüğündeki sözlerine eklendi", () => silGeriAl(y.id));
  };
  c.append(mk("b", "", "Bugünkü küçük adım"), mk("p", "", k.adim), b);
  return [c];
}
