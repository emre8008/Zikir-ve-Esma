import { $, S, save } from "../../core/state.js";
import { assignCATV, CATV, mk } from "../../ui/dom.js";
import { act, foot, grp, secT, segc, slr, srow, swc } from "../../ui/controls.js";
import { applyTheme } from "../../ui/theme.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { okunacaklar, sesliOku } from "../../ui/sesli-oku.ts";
import { toast, toastUndo } from "../../ui/feedback.js";
import { openCat, renderCat } from "../library/library.js";
import { ayetMetni, ESER, sure } from "./text.ts";
import { okunan, okundu } from "./progress.ts";
import { metinle, renderFavAyet, renderQuran } from "./quran.ts";
import { tekrarBaslat } from "./repeat.ts";
import { sesliBirakKuran, sesliBolum } from "../zikir/audio.ts";
import { notSheet, notu, renderDefter, renderYerImleri, yerImiSheet, yerImleri } from "./notebook.ts";

const BOY = ["Küçük", "Orta", "Büyük", "Çok büyük"];
/** Sûre olmayan Kur’an sayfaları */
const SAYFA: Record<string, ((h: HTMLElement) => void) | undefined> = {
  fav: (h) => renderFavAyet(h),
  yer: (h) => renderYerImleri(h),
  defter: (h) => renderDefter(h),
};
/** Açılışta gidilecek âyet; çizildikten sonra temizlenir */
let hedef = 0,
  acik = 0,
  kaydirma = 0,
  /** git() sonrası kaydırma konumu: kişi kaydırmadıkça yer, gidilen âyettir */
  gidilen = -1;

export function sureAc(s: number, a = 0): void {
  hedef = a || 1;
  acik = 0;
  if (/^q:\d/.test(String(CATV))) {
    assignCATV("q:" + s);
    renderCat();
  } else openCat("q:" + s);
}
/** #catb içine "q:36" ya da "q:fav" görünümünü çizer */
export function renderKuranSayfa(k: string): void {
  const h = $("catb") as HTMLElement,
    st = h.scrollTop,
    sayfa = SAYFA[k],
    ayni = h.dataset.q === k,
    no = sayfa ? 0 : +k;
  h.dataset.q = k;
  h.innerHTML = "";
  ($("cnt2") as HTMLElement).textContent = "Kur’an";
  if (sayfa) {
    acik = 0;
    sayfa(h);
    h.scrollTop = ayni ? st : 0;
    return;
  }
  metinle(h, () => {
    ($("cnt2") as HTMLElement).textContent = sure(no).ad;
    sureCiz(h, no);
    // Aynı sûre yeniden çizilirse (ör. başka sekmeden gelen değişiklik) okuma yeri korunur
    if (acik === no) h.scrollTop = st;
    else git(hedef);
    acik = no;
  });
}
const git = (a: number): void => {
  const h = $("catb") as HTMLElement,
    e = a > 1 ? h.querySelector<HTMLElement>(`[data-a="${a}"]`) : null;
  h.scrollTop = e ? e.offsetTop - 70 : 0;
  gidilen = e ? h.scrollTop : -1;
};

/** Anlam: yazarın açıklamaları soluk, notu ayrı paragraf */
export function anlam(t: string): HTMLElement {
  const d = mk("div", "kan");
  t.split("\n").forEach((p, i) => {
    const e = mk("p", i ? "knot" : "");
    if (i) e.append(mk("b", "", "Yazarın notu: "));
    p.split("|").forEach((x, j) => x && e.append(j % 2 ? mk("span", "kac", x) : x));
    d.append(e);
  });
  return d;
}
/** Metin seçimi değişince ekrandaki âyet yerinde kalır */
function gorunumDegisti(): void {
  hedef = acik && S.kSon?.s === acik ? S.kSon.a : 1;
  acik = 0;
  renderCat();
}
const GOR: [string, string][] = [
  ["ikisi", "İkisi"],
  ["okunus", "Okunuş"],
  ["anlam", "Anlam"],
];
/** Okunuş ve anlam arasında geçiş */
const gorunum = (sonra: () => void): HTMLElement => {
  const g = segc(GOR, "kGor", sonra);
  g.classList.add("kgor");
  return g;
};
function sureCiz(h: HTMLElement, no: number): void {
  const s = sure(no),
    ust = mk("div", "kust"),
    ay = mk("button", "nb glass", "Aa");
  ay.setAttribute("aria-label", "Okuma ayarları");
  ay.onclick = ayarSheet;
  ust.append(mk("h1", "lg", s.ad + " Sûresi"), ay);
  h.append(ust, mk("p", "cap", `${no}. sûre · nüzûl sırası ${s.nuzul} · ${s.ayet.length} âyet`));
  h.append(gorunum(gorunumDegisti));
  sesliBirakKuran("q:" + no);
  h.append(sesliBolum("q:" + no, s.ad + " Sûresi"));
  const kitap = mk("div", "kitap" + (S.kGor === "ikisi" ? "" : " akis"));
  s.bas.forEach((x, i) => kitap.append(mk("p", i ? "kan kbas2" : "kbas", x)));
  s.ayet.forEach((v, i) => {
    const a = i + 1,
      im = yerImleri(no, a),
      d = mk("article", "ayet" + (a <= okunan(no) ? " okundu" : "")),
      b = mk("button", "ano"),
      nt = notu(no, a);
    b.append(mk("span", "", (S.kFav[no + ":" + a] ? "★ " : "") + (im.length ? "🔖 " : "") + a));
    d.dataset.a = String(a);
    b.setAttribute(
      "aria-label",
      `${a}. âyet${im.length ? ", yer imi: " + im.map((y) => y.ad).join(", ") : ""}, seçenekler`,
    );
    b.onclick = () => ayetSheet(no, a);
    if (S.kGor !== "anlam") d.append(mk("p", "kok", v[0]));
    if (S.kGor !== "okunus") d.append(anlam(v[1]));
    // Numara, kitaptaki gibi metnin başında durur
    (d.querySelector("p") as HTMLElement).prepend(b);
    if (nt) {
      const n = mk("div", "notum");
      n.append(mk("b", "", "Benim notum"), mk("p", "", nt));
      d.append(n);
    }
    kitap.append(d, " ");
  });
  h.append(kitap);
  const tamam = okunan(no) >= s.ayet.length,
    alt = mk("div", "kalt");
  const bt = mk("button", "full", tamam ? "✓ Bu sûre okundu" : "Sûreyi okudum");
  (bt as HTMLButtonElement).disabled = tamam;
  bt.onclick = () => isaretle(no, s.ayet.length);
  h.append(bt);
  if (no > 1) alt.append(gec("‹ " + sure(no - 1).ad, no - 1));
  if (no < 114) alt.append(gec(sure(no + 1).ad + " ›", no + 1));
  h.append(alt, foot(ESER + " · ahmedhulusi.org"));
}
const gec = (t: string, n: number): HTMLElement => {
  const b = mk("button", "btn", t);
  b.onclick = () => sureAc(n);
  return b;
};
export function yenile(): void {
  if (CATV) renderCat();
  renderQuran();
}
function isaretle(s: number, a: number): void {
  const geri = okundu(s, a);
  closeSheet();
  yenile();
  toastUndo(`${sure(s).ad}: ${a}. âyete kadar okundu`, () => {
    geri();
    yenile();
  });
}
/** Sûre açıksa o âyetten, değilse sûreyi açıp o âyetten okur */
function buradanOku(s: number, a: number): void {
  if (S.kGor === "okunus") {
    S.kGor = "ikisi";
    save();
  }
  sureAc(s, a);
  const h = $("catb") as HTMLElement,
    L = okunacaklar(h);
  void sesliOku(
    () => okunacaklar(h),
    Math.max(
      0,
      L.findIndex((p) => p.el.closest<HTMLElement>(".ayet")?.dataset.a === String(a)),
    ),
  );
}
export function ayetSheet(s: number, a: number): void {
  const k = s + ":" + a;
  sheet(`${sure(s).ad} ${k}`, (p: HTMLElement) => {
    p.append(
      grp(
        act(S.kFav[k] ? "Favorilerden çıkar" : "Favorilere ekle", () => {
          if (S.kFav[k]) delete S.kFav[k];
          else S.kFav[k] = 1;
          save();
          closeSheet();
          yenile();
        }),
        act(notu(s, a) ? "Notumu düzenle" : "Not yaz", () => notSheet(s, a)),
        act("Tekrar ederek oku…", () => tekrarBaslat(s, a)),
        act("Anlamı buradan sesli oku", () => {
          closeSheet();
          buradanOku(s, a);
        }),
        act("Yer imi koy", () => yerImiSheet(s, a)),
        ...(a > okunan(s) ? [act("Buraya kadar okudum", () => isaretle(s, a))] : []),
        act("Kopyala", () => {
          closeSheet();
          kopyala(ayetMetni(s, a));
        }),
        act("Paylaş", () => {
          closeSheet();
          if (navigator.share) navigator.share({ text: ayetMetni(s, a) }).catch(() => {});
          else kopyala(ayetMetni(s, a));
        }),
      ),
    );
    const b = mk("button", "full", "Kapat");
    b.onclick = closeSheet;
    p.append(b);
  });
}
export function kopyala(t: string, oldu = "Âyet kopyalandı"): void {
  const olmadi = () => toast("Kopyalanamadı");
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast(oldu), olmadi);
  else olmadi();
}
function ayarSheet(): void {
  sheet("Okuma ayarları", (p: HTMLElement) => {
    p.append(
      secT("Yazı boyutu"),
      grp(
        slr("Okunuş", "fsTr", 0, 3, applyTheme, (v: number) => BOY[v]),
        slr("Anlam", "fsMe", 0, 3, applyTheme, (v: number) => BOY[v]),
      ),
      foot("Yalnız okunuş ya da yalnız anlam seçilince metin kitaptaki gibi kesintisiz akar."),
      foot("Yazı boyutu zikir okuma ekranıyla ortaktır."),
      grp(srow("Gece okuma", swc("kGece", geceUygula), "Siyah zemin, yumuşak yazı")),
    );
    const b = mk("button", "full", "Kapat");
    b.onclick = closeSheet;
    p.append(b);
  });
}
/** Gece görünümü yalnızca sûre okuma ekranında geçerlidir */
export function geceUygula(): void {
  const c = String(CATV || "");
  const sureMi = /^q:\d/.test(c),
    b = $("kgec") as HTMLButtonElement;
  ($("p-cat") as HTMLElement).classList.toggle("gece", !!S.kGece && sureMi);
  b.hidden = !sureMi;
  b.setAttribute("aria-label", "Görünen metni değiştir: " + GOR.find((x) => x[0] === S.kGor)?.[1]);
}
/** Ekranın üstündeki âyeti "kaldığın yer" olarak saklar */
function yeriKaydet(): void {
  const h = $("catb") as HTMLElement,
    no = +String(CATV || "").slice(2);
  if (!acik || no !== acik || !h.isConnected) return;
  const ust = h.scrollTop + 80,
    L = [...h.querySelectorAll<HTMLElement>(".ayet")],
    e =
      // Sesli okumada yer, okunan âyettir
      h.querySelector(".okunuyor")?.closest<HTMLElement>(".ayet") ||
      (Math.abs(h.scrollTop - gidilen) < 2 && L[hedef - 1]) ||
      L.find((x) => x.offsetTop + x.offsetHeight > ust) ||
      L.at(-1);
  if (!e) return;
  const a = +(e.dataset.a || 1);
  ($("cnt2") as HTMLElement).textContent = `${sure(no).ad} · ${a} / ${L.length}`;
  if (S.kSon && S.kSon.s === no && S.kSon.a === a) return;
  S.kSon = { s: no, a, ts: Date.now() };
  save();
}
export function initKuran(): void {
  ($("kgec") as HTMLElement).onclick = () => {
    yeriKaydet();
    const y = GOR[(GOR.findIndex((x) => x[0] === S.kGor) + 1) % GOR.length];
    S.kGor = y[0];
    save();
    gorunumDegisti();
    toast(y[0] === "ikisi" ? "Okunuş ve anlam" : "Yalnız " + y[1].toLocaleLowerCase("tr"));
  };
  ($("catb") as HTMLElement).addEventListener(
    "scroll",
    () => {
      if (!String(CATV || "").startsWith("q:")) return;
      clearTimeout(kaydirma);
      kaydirma = window.setTimeout(yeriKaydet, 400);
    },
    { passive: true },
  );
}
export { yeriKaydet };
