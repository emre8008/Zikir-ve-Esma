import { $, S, save } from "../../core/state.js";
import { assignCATV, CATV, mk } from "../../ui/dom.js";
import { act, foot, grp, secT, segc, slr, srow, swc } from "../../ui/controls.js";
import { applyTheme } from "../../ui/theme.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toast, toastUndo } from "../../ui/feedback.js";
import { openCat, renderCat } from "../library/library.js";
import { ayetMetni, ESER, sure } from "./text.ts";
import { okunan, okundu } from "./progress.ts";
import { metinle, renderFavAyet, renderQuran } from "./quran.ts";

const BOY = ["Küçük", "Orta", "Büyük", "Çok büyük"];
/** Açılışta gidilecek âyet; çizildikten sonra temizlenir */
let hedef = 0,
  acik = 0,
  kaydirma = 0;

export function sureAc(s: number, a = 0): void {
  hedef = a || 1;
  acik = 0;
  if (CATV && String(CATV).startsWith("q:") && CATV !== "q:fav") {
    assignCATV("q:" + s);
    renderCat();
  } else openCat("q:" + s);
}
/** #catb içine "q:36" ya da "q:fav" görünümünü çizer */
export function renderKuranSayfa(k: string): void {
  const h = $("catb") as HTMLElement,
    st = h.scrollTop,
    fav = k === "fav",
    no = fav ? 0 : +k;
  h.innerHTML = "";
  ($("cnt2") as HTMLElement).textContent = "Kur’an";
  if (fav) {
    acik = 0;
    renderFavAyet(h);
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
function sureCiz(h: HTMLElement, no: number): void {
  const s = sure(no),
    ust = mk("div", "kust"),
    ay = mk("button", "nb glass", "Aa");
  ay.setAttribute("aria-label", "Okuma ayarları");
  ay.onclick = ayarSheet;
  ust.append(mk("h1", "lg", s.ad + " Sûresi"), ay);
  h.append(ust, mk("p", "cap", `${no}. sûre · nüzûl sırası ${s.nuzul} · ${s.ayet.length} âyet`));
  s.bas.forEach((x, i) => h.append(mk("p", i ? "kan kbas2" : "kbas", x)));
  s.ayet.forEach((v, i) => {
    const a = i + 1,
      d = mk("article", "ayet" + (a <= okunan(no) ? " okundu" : "")),
      b = mk("button", "ano", (S.kFav[no + ":" + a] ? "★ " : "") + a);
    d.dataset.a = String(a);
    b.setAttribute("aria-label", `${a}. âyet, seçenekler`);
    b.onclick = () => ayetSheet(no, a);
    d.append(b);
    if (S.kGor !== "anlam") d.append(mk("p", "kok", v[0]));
    if (S.kGor !== "okunus") d.append(anlam(v[1]));
    h.append(d);
  });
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
function yenile(): void {
  renderCat();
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
function kopyala(t: string): void {
  const olmadi = () => toast("Kopyalanamadı");
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Âyet kopyalandı"), olmadi);
  else olmadi();
}
function ayarSheet(): void {
  sheet("Okuma ayarları", (p: HTMLElement) => {
    const g = segc(
      [
        ["ikisi", "İkisi"],
        ["okunus", "Okunuş"],
        ["anlam", "Anlam"],
      ],
      "kGor",
      renderCat,
    );
    p.append(
      secT("Görünen metin"),
      g,
      secT("Yazı boyutu"),
      grp(
        slr("Okunuş", "fsTr", 0, 3, applyTheme, (v: number) => BOY[v]),
        slr("Anlam", "fsMe", 0, 3, applyTheme, (v: number) => BOY[v]),
      ),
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
  ($("p-cat") as HTMLElement).classList.toggle("gece", !!S.kGece && c.startsWith("q:") && c !== "q:fav");
}
/** Ekranın üstündeki âyeti "kaldığın yer" olarak saklar */
function yeriKaydet(): void {
  const h = $("catb") as HTMLElement,
    no = +String(CATV || "").slice(2);
  if (!acik || no !== acik || !h.isConnected) return;
  const ust = h.scrollTop + 80,
    L = [...h.querySelectorAll<HTMLElement>(".ayet")],
    e = L.find((x) => x.offsetTop + x.offsetHeight > ust) || L.at(-1);
  if (!e) return;
  const a = +(e.dataset.a || 1);
  if (S.kSon && S.kSon.s === no && S.kSon.a === a) return;
  S.kSon = { s: no, a, ts: Date.now() };
  save();
}
export function initKuran(): void {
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
