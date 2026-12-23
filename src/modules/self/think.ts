import { kendimSekme } from "./tabs.ts";
import { $, S } from "../../core/state.js";
import { defter, ekle, guncelle } from "../../core/journal.ts";
import { mk } from "../../ui/dom.js";
import { acilir, foot, grp, lnk, secT } from "../../ui/controls.js";
import { toast } from "../../ui/feedback.js";
import { refresh } from "../../app/navigation.js";
import { openCat } from "../library/library.js";
import { YAZILAR } from "../../content/kisisel/yazilar.ts";
import { DUSUNCELER, SOZLER } from "../../content/kisisel/dusunceler.ts";
import { GONUL } from "../../content/sozler/sozler.ts";
import { KONULAR } from "../../content/kisisel/konular.ts";
import { SORULAR } from "../../content/kisisel/sorular.ts";
import { yaziFormu } from "./form.ts";
import { gecmis } from "./entries.ts";
import { dusunceKarti, favYildizi, gunNo, gununDusuncesi, imza, yanit } from "./daily.ts";
import { kaynaklar, paragraf } from "./topics.ts";

export function renderThink(): void {
  const h = $("think") as HTMLElement;
  h.innerHTML = "";
  h.append(
    mk("h1", "lg", "Düşün"),
    mk("p", "cap", "Bir soru, bir yazı, bir söz."),
    kendimSekme("think"),
    grp(lnk("Gönül Sözleri", `Allah dostlarından ${GONUL.length} kaynaklı söz`, () => openCat("d:gonul"))),
    dusunceKarti(),
    secT("Düşünce kütüphanesi"),
    grp(...YAZILAR.map((y) => lnk(y.ad, "", () => openCat("d:yazi:" + y.id)))),
    secT("Sözler ve düşünceler"),
    grp(
      lnk("🕯️ Kaynaklı sözler", `${SOZLER.length} söz ve hikâye, eseriyle`, () => sozAc("kaynak")),
      lnk("🗂️ Geçmiş düşünceler", "Son 30 gün", () => sozAc("son")),
      lnk("Favorilerim", Object.keys(S.dFav).length + " düşünce", () => sozAc("fav")),
    ),
    foot("Yalnızca eserdeki yeri doğrulanabilen sözler eklenir. Uygulamanın kendi yazdığı cümleler ayrıca belirtilir."),
  );
}
export function renderYazi(h: HTMLElement, id: string): string | null {
  const y = YAZILAR.find((x) => x.id === id);
  if (!y) return null;
  const konu = KONULAR.find((k) => k.id === y.konu);
  h.append(
    mk("h1", "lg", y.ad),
    ...y.metin.map(paragraf),
    acilir("Örnek", [mk("p", "dornek", y.ornek)]),
    acilir("Başka bir açıdan", [paragraf(y.bakis)]),
    secT("Düşün"),
    ...y.soru.map((q) => mk("p", "dsor", q)),
    yaziFormu({
      anahtar: "yazi:" + id,
      alanlar: [{ q: "Aklından geçenler" }],
      kaydet: ([t]) => kaydet("yazi:" + id, y.ad, t),
    }).el,
  );
  const c = mk("div", "card dkart dadim");
  c.append(mk("b", "", "Bugün dene"), mk("p", "", y.oneri));
  h.append(c, ...kaynaklar(y.kaynak));
  if (konu) h.append(secT("İlgili konu"), grp(lnk(konu.ad, konu.ozet, () => openCat("d:konu:" + konu.id))));
  notlar(h, "yazi:" + id);
  return "Düşünce yazısı";
}
const notlar = (h: HTMLElement, k: string) =>
  gecmis(
    h,
    "Önceki notların",
    defter().filter((n) => n.tur === "dusun" && n.k === k),
  );
function kaydet(k: string, b: string, t: string): boolean {
  if (!ekle({ tur: "dusun", k, b, t })) return false;
  refresh();
  toast("Kaydedildi");
  return true;
}
export function renderDusunce(h: HTMLElement, id: string): string | null {
  const x = DUSUNCELER.find((d) => d.id === id);
  if (!x) return null;
  const c = mk("article", "card gkart ddus");
  c.append(mk("p", "dbuyuk serif", x.t), mk("p", "rsub", imza(x)));
  if (x.not) c.append(mk("p", "rsub", x.not));
  c.append(favYildizi(x));
  h.append(
    mk("h1", "lg", "Üzerine düşün"),
    c,
    paragraf(x.acik),
    yaziFormu({ anahtar: "dusun:" + id, alanlar: [{ q: x.soru }], kaydet: ([t]) => kaydet("dusun:" + id, x.soru, t) })
      .el,
  );
  notlar(h, "dusun:" + id);
  return "Düşünce";
}

/* --- Günün sorusu --- */
let kay = 0;
export const soruSifirla = (): void => {
  kay = 0;
};
export function renderSoru(h: HTMLElement): string {
  const q = SORULAR[(gunNo() + kay) % SORULAR.length],
    y = yanit(q),
    baska = mk("button", "full", "Başka bir soru");
  baska.onclick = () => {
    kay = (kay + 1) % SORULAR.length;
    refresh();
  };
  h.append(
    mk("h1", "lg", kay ? "Bir soru" : "Günün sorusu"),
    mk("p", "cap", "Doğru cevap yok. İstersen yaz, istersen yalnızca düşün."),
    yaziFormu({
      anahtar: "soru:" + q.slice(0, 60),
      alanlar: [{ q, ilk: y?.t }],
      dugme: y ? "Değişikliği kaydet" : "Kaydet",
      kaydet: ([t]) => {
        if (!(y ? guncelle(y.id, { t, gt: Date.now() }) : ekle({ tur: "soru", b: q, t }))) return false;
        refresh();
        toast("Kaydedildi");
        return true;
      },
    }).el,
    baska,
  );
  gecmis(
    h,
    "Önceki cevapların",
    defter().filter((e) => e.tur === "soru" && e.id !== y?.id),
  );
  return "Günün sorusu";
}

/* --- Sözler listesi --- */
type Suz = "son" | "kaynak" | "fav";
let suz: Suz = "son";
export function sozAc(s: Suz): void {
  suz = s;
  openCat("d:soz");
}
export function renderSozler(h: HTMLElement): string {
  const secenek: [Suz, string][] = [
      ["son", "Son 30 gün"],
      ["kaynak", "Kaynaklı"],
      ["fav", "Favoriler"],
    ],
    cip = mk("div", "chips2 ibcip"),
    simdi = new Date(),
    gun = (i: number) => new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() - i),
    L: [string, (typeof DUSUNCELER)[number]][] =
      suz === "son"
        ? Array.from({ length: 30 }, (_, i) => [
            i ? gun(i).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) : "Bugün",
            gununDusuncesi(gun(i)),
          ])
        : (suz === "kaynak" ? SOZLER : DUSUNCELER.filter((x) => (S.dFav as Record<string, number>)[x.id])).map((x) => [
            "",
            x,
          ]);
  secenek.forEach(([k, ad]) => {
    const b = mk("button", k === suz ? "on" : "", ad);
    b.setAttribute("aria-pressed", String(k === suz));
    b.onclick = () => {
      suz = k;
      refresh();
    };
    cip.append(b);
  });
  h.append(mk("h1", "lg", "Sözler ve düşünceler"), cip);
  L.forEach(([g, x]) => {
    const d = mk("article", "card gkart ddus"),
      alt = mk("div", "halt"),
      b = mk("button", "ano", "Üzerine düşün");
    b.onclick = () => openCat("d:dusun:" + x.id);
    alt.append(b, favYildizi(x));
    if (g) d.append(mk("p", "rsub", g));
    d.append(mk("p", "serif", x.t), mk("p", "rsub", imza(x)), alt);
    h.append(d);
  });
  if (!L.length) h.append(mk("div", "empty", "Bir düşüncenin yanındaki ☆ düğmesine dokunursan burada görünür."));
  return "Sözler";
}
