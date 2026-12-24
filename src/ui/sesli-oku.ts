import { $, S, save } from "../core/state.js";
import { CATV, mk } from "./dom.js";
import { act, foot, grp, lnk, secT, segRow } from "./controls.js";
import { closeSheet, sheet } from "./sheet.js";
import { toast } from "./feedback.js";
import { kaydediyor } from "../services/zikir-sesi.ts";
import {
  HIZLAR,
  okuAtla,
  okuBaslat,
  okuDuraklat,
  okuDurumu,
  okuHatasi,
  okuKapat,
  okumaAcik,
  okunanParca,
  okuSurdur,
  okuYenile,
  okuyor,
  secilenSes,
  sesDene,
  sesKimligi,
  turkceSesler,
} from "../services/oku.ts";
import type { Parca, Topla } from "../services/oku.ts";

/* Hangi yazılar okunur: anlamlar, sözler, yazılar. Âyet ve zikirlerin okunuşu (.kok, .ok, .kbas) bilerek yoktur:
   Türkçe ses Arapça harfleri yanlış söyler. */
const OKUNUR = [
  ".kan",
  ".gmetin",
  ".gkim",
  ".dbuyuk",
  ".ddus .serif",
  ".dpar",
  ".dornek",
  ".dbakis",
  ".dsor",
  ".dadim",
  ".okunur",
  ".paper .an",
  '#catb[data-d="soru"] .dq',
  '#catb[data-d^="oku:"] :is(.dbas, .dq, .defnot)',
].join();

/** Ekranda görünen yazının konuşmaya uygun hâli; düğmeler atlanır */
export function okunacakMetin(el: HTMLElement): string {
  const k = el.cloneNode(true) as HTMLElement;
  k.querySelectorAll("button, svg, .rsub, .notum").forEach((x) => x.remove());
  k.querySelectorAll("b, p").forEach((x) => {
    const t = (x.textContent || "").trim();
    if (t) x.append(/[.!?…:;,]["”’)»]*$/.test(t) ? " " : ". ");
  });
  return (
    (k.textContent || "")
      .replace(/\(s\.?a\.?v\.?\)/gi, "sallallâhu aleyhi ve sellem")
      .replace(/\(a\.?s\.?\)/gi, "aleyhisselâm")
      .replace(/[\p{Extended_Pictographic}\uFE0F☆★]/gu, "")
      // Ayraçlar kısa duraklamaya döner, tırnaklar okunmaz
      .replace(/["“”«»]/g, "")
      .replace(/[([]/g, ", ")
      .replace(/[)\]]/g, ", ")
      .replace(/’/g, "'")
      .replace(/\s+/g, " ")
      .replace(/(\s*,)+\s*([.,;:!?…])/g, "$2")
      .replace(/\s+,/g, ",")
      .replace(/([.!?…;:]),+/g, "$1")
      .replace(/^[,\s]+|[,\s]+$/g, "")
      .trim()
  );
}
export function okunacaklar(kok: HTMLElement): Parca[] {
  return [...kok.querySelectorAll<HTMLElement>(OKUNUR)]
    .filter((e) => !e.closest("[data-okuma=yok]") && !e.parentElement?.closest(OKUNUR))
    .map((el) => ({ el, t: okunacakMetin(el) }))
    .filter((p) => p.t);
}

function sesYok(): void {
  sheet("Türkçe ses bulunamadı", (p: HTMLElement) => {
    p.append(
      foot("Sesli okuma, telefonunun kendi Türkçe sesini kullanır. Ses yüklü değilse şuradan ekleyebilirsin:"),
      foot("Android: Ayarlar › “Metin okuma” diye ara › ses verilerini yükle › Türkçe."),
      foot("iPhone: Ayarlar › Erişilebilirlik › Seslendirilen İçerik › Sesler › Türkçe."),
      foot("Sonra uygulamayı kapatıp yeniden aç."),
    );
    const b = mk("button", "full", "Kapat");
    b.onclick = closeSheet;
    p.append(b);
  });
}
export async function sesliOku(f: Topla, bas = 0): Promise<void> {
  if (kaydediyor()) return toast("Önce ses kaydını bitir");
  if (!(await okuBaslat(f, bas))) sesYok();
}
/** Kart ya da ekran içindeki "Sesli oku" düğmesi */
export function okuDugmesi(kok: () => HTMLElement, sinif = "ano"): HTMLElement {
  const b = mk("button", sinif, "Sesli oku");
  b.onclick = () => void sesliOku(() => okunacaklar(kok()));
  return b;
}

/* --- Alt sayfaların üstündeki düğme: ekranda görünen yerden başlar --- */
const govde = (): HTMLElement => $("catb") as HTMLElement;
const sureMi = (): boolean => /^q:\d/.test(String(CATV || ""));
function sayfayiOku(): void {
  if (okumaAcik()) return okuKapat();
  const h = govde(),
    L = okunacaklar(h);
  if (!L.length) return toast(sureMi() ? "Sesli okuma anlamı okur. ⇄ ile anlamı aç" : "Okunacak yazı yok");
  const ust = h.getBoundingClientRect().top + 60,
    k = h.scrollTop < 40 ? 0 : L.findIndex((p) => p.el.getClientRects().length && altKenar(p.el) > ust);
  void sesliOku(() => okunacaklar(govde()), Math.max(0, k));
}
const altKenar = (e: HTMLElement): number => e.getBoundingClientRect().bottom;

/* --- Çubuk --- */
let cubuk: HTMLElement | null = null,
  isaretli: HTMLElement | null = null;
function dugme(ad: string, t: string, f: () => void): HTMLButtonElement {
  const b = mk("button", "", t) as HTMLButtonElement;
  b.setAttribute("aria-label", ad);
  b.onclick = f;
  return b;
}
function cubukKur(): HTMLElement {
  const c = mk("div", "okubar");
  c.setAttribute("role", "group");
  c.setAttribute("aria-label", "Sesli okuma");
  c.append(
    dugme("Önceki bölüm", "‹", () => okuAtla(-1)),
    dugme("", "", () => (okuyor() ? okuDuraklat() : okuSurdur())),
    dugme("Sonraki bölüm", "›", () => okuAtla(1)),
    mk("span"),
    dugme("", "", hizDegis),
    dugme("Sesli okumayı kapat", "✕", okuKapat),
  );
  document.body.append(c);
  return c;
}
function hizDegis(): void {
  S.okHiz = HIZLAR[(HIZLAR.indexOf(S.okHiz) + 1) % HIZLAR.length];
  save();
  okuYenile();
}
function ciz(): void {
  const { p, i, n } = okunanParca();
  if (isaretli !== (p?.el || null)) {
    isaretli?.classList.remove("okunuyor");
    isaretli = p?.el || null;
    if (isaretli) goster(isaretli);
  }
  const ok = $("coku") as HTMLElement;
  ok.setAttribute("aria-pressed", String(okumaAcik()));
  if (!p) {
    cubuk?.remove();
    cubuk = null;
    return;
  }
  const c = (cubuk ??= cubukKur());
  const [once, cal, sonra, yer, hiz] = [...c.children] as HTMLButtonElement[];
  once.disabled = !i;
  sonra.disabled = i >= n - 1;
  cal.textContent = okuyor() ? "❚❚" : "▶";
  cal.setAttribute("aria-label", okuyor() ? "Okumayı duraklat" : "Okumayı sürdür");
  yer.textContent = `${i + 1} / ${n}`;
  hiz.textContent = S.okHiz.replace(".", ",") + "×";
  hiz.setAttribute("aria-label", "Okuma hızı " + S.okHiz.replace(".", ","));
}
/** Okunan yer işaretlenir; kapalı bölümdeyse açılır, ekranda değilse kaydırılır */
function goster(e: HTMLElement): void {
  const d = e.closest("details") as HTMLDetailsElement | null;
  if (d) d.open = true;
  e.classList.add("okunuyor");
  const k = e.closest(".scroll, #rbody");
  if (!k) return;
  const a = e.getBoundingClientRect(),
    b = k.getBoundingClientRect(),
    ust = b.top + 110,
    alt = b.bottom - 110;
  if (a.top < ust || a.bottom > alt) k.scrollTop += a.top - ust;
}

/* --- Ayarlar --- */
export function okumaAyarlari(yenile: () => void): HTMLElement[] {
  const V = turkceSesler();
  return [
    secT("Sesli okuma"),
    grp(
      segRow(
        "Okuma hızı",
        HIZLAR.map((h) => [h, h.replace(".", ",") + "×"]),
        "okHiz",
        sesDene,
      ),
      segRow(
        "Ses tonu",
        [
          ["0.65", "Çok tok"],
          ["0.8", "Tok"],
          ["1", "Doğal"],
        ],
        "okTon",
        sesDene,
      ),
      ...(V.length > 1 ? [lnk("Okuyan ses", secilenSes()?.name || "", () => sesSec(V, yenile))] : []),
    ),
    ...(V.length ? [act("▶ Sesi dene", sesDene)] : []),
    foot(
      "Daha doğal bir ses için iPhone’da Ayarlar › Erişilebilirlik › Seslendirilen İçerik › Sesler › Türkçe bölümünden “Geliştirilmiş” sesi, Android’de metin okuma ayarlarından yüksek kaliteli Türkçe sesi indir. Uygulamayı yeniden açınca kaliteli olan kendiliğinden seçilir.",
    ),
    foot(
      "Anlamları, sözleri ve yazıları telefonunun Türkçe sesi okur; metin hiçbir yere gönderilmez. Âyet ve zikirlerin okunuşu okunmaz, çünkü Türkçe ses Arapça harfleri yanlış söyler. Ney bu sırada susar. Ekran kilitlenince okuma durabilir.",
    ),
  ];
}
function sesSec(V: SpeechSynthesisVoice[], yenile: () => void): void {
  sheet("Okuyan ses", (p: HTMLElement) => {
    const g = mk("div"),
      ciz = (): void => {
        const s = secilenSes();
        g.replaceChildren(
          grp(
            ...V.map((v, i) =>
              act(`${v === s ? "✓ " : ""}${i + 1}. ${v.name}`, () => {
                S.okSes = sesKimligi(v);
                save();
                ciz();
                sesDene();
              }),
            ),
          ),
        );
      };
    ciz();
    const b = mk("button", "full", "Tamam");
    b.onclick = () => {
      closeSheet();
      yenile();
    };
    p.append(foot("Dokunduğun ses kısa bir cümle okur."), g, b);
  });
}
export function initSesliOku(): void {
  const b = $("coku") as HTMLElement,
    h = govde(),
    bak = (): void => void (b.hidden = !sureMi() && !h.querySelector(OKUNUR));
  b.onclick = sayfayiOku;
  new MutationObserver(bak).observe(h, { childList: true, subtree: true });
  okuDurumu(ciz);
  okuHatasi((t) => toast(t));
}
