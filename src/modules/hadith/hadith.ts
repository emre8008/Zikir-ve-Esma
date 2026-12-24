import { okuDugmesi } from "../../ui/sesli-oku.ts";
import V from "../../content/hadis.json";
import { $, S, save } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { act, extLink, foot, grp } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toast } from "../../ui/feedback.js";
import { nz, openCat } from "../library/library.js";

export interface Hadis {
  id: string;
  konu: string;
  /** Kaynaktaki Türkçe metin; değiştirilemez */
  metin: string;
  ar: string;
  rivayet: string;
  derece: string;
  /** Arapça metinle karşılaştırılmış numaralar: "Buhârî 6405" */
  no: string[];
}
export const HADISLER = V.hadisler as Hadis[];
/** Hadis bölümü bu derlemede var mı (vite.config.js > HADIS_ACIK) */
export const HADIS_VAR = HADISLER.length > 0;
const KONULAR: Record<string, string> = V.konular;
export const HADIS_SURUM = V.surum;
const KAYNAK = `${V.kaynak} · sürüm ${V.surum}`;
const adres = (h: Hadis): string => "https://hadeethenc.com/tr/browse/hadith/" + h.id;
/** Müslim baskılarında numaralar farklı olduğu için sıralama belirtilir. */
const numara = (h: Hadis): string => h.no.map((x) => (x.startsWith("Müslim") ? x + " (Abdülbâkî)" : x)).join(" · ");
const fav = (): Record<string, number> => S.hFav as Record<string, number>;

/** "" = hepsi, "fav" = favoriler, öteki değerler konu anahtarı */
let konu = "",
  ara = "";

export function hadisAra(w: string, k = ""): Hadis[] {
  const q = nz(w.trim());
  return HADISLER.filter(
    (h) =>
      (!k || (k === "fav" ? fav()[h.id] : h.konu === k)) &&
      (!q || nz(h.metin + " " + h.no.join(" ") + " " + KONULAR[h.konu]).includes(q)),
  );
}
export const hadisMetni = (h: Hadis): string =>
  `${h.metin}\n\n— ${numara(h)} · ${h.derece}\nKaynak: ${KAYNAK}\n${adres(h)}`;

function kopyala(t: string): void {
  const olmadi = () => toast("Kopyalanamadı");
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Kopyalandı"), olmadi);
  else olmadi();
}
/** Paylaşma penceresi yoksa metni kopyalar */
export function paylasMetin(t: string): void {
  if (navigator.share) navigator.share({ text: t }).catch(() => {});
  else kopyala(t);
}
function secenekler(h: Hadis): void {
  sheet(h.no[0], (a: HTMLElement) => {
    const ar = mk("p", "har", h.ar);
    ar.lang = "ar";
    ar.dir = "rtl";
    const k = mk("button", "full", "Kapat");
    k.onclick = closeSheet;
    a.append(
      ar,
      grp(
        act("Kopyala", () => {
          closeSheet();
          kopyala(hadisMetni(h));
        }),
        act("Paylaş", () => {
          closeSheet();
          paylasMetin(hadisMetni(h));
        }),
        extLink("Kaynak sayfası", "hadeethenc.com", adres(h)),
      ),
      k,
    );
  });
}
function kart(h: Hadis, ciz: () => void): HTMLElement {
  const d = mk("article", "hkart"),
    alt = mk("div", "halt"),
    yildiz = mk("button", "ano"),
    sec = mk("button", "ano", "Arapça ve paylaş");
  const yaz = () => {
    const f = !!fav()[h.id];
    yildiz.textContent = f ? "★" : "☆";
    yildiz.setAttribute("aria-label", f ? "Favorilerden çıkar" : "Favorilere ekle");
    yildiz.setAttribute("aria-pressed", String(f));
  };
  yaz();
  yildiz.onclick = () => {
    if (fav()[h.id]) delete fav()[h.id];
    else fav()[h.id] = 1;
    save();
    if (konu === "fav") ciz();
    else yaz();
  };
  sec.onclick = () => secenekler(h);
  alt.append(
    yildiz,
    okuDugmesi(() => d),
    sec,
  );
  d.append(mk("p", "kan", h.metin), mk("p", "rsub", `${numara(h)} · ${h.derece}`), alt);
  return d;
}

/** #catb içine hadis ekranını çizer */
export function renderHadis(): void {
  const h = $("catb") as HTMLElement,
    st = h.scrollTop;
  h.innerHTML = "";
  ($("cnt2") as HTMLElement).textContent = "Hadisler";
  const s = mk("div", "search"),
    inp = mk("input") as HTMLInputElement,
    cip = mk("div", "chips2 hcip"),
    govde = mk("div");
  s.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  inp.type = "search";
  inp.placeholder = "Hadislerde ara";
  inp.setAttribute("aria-label", "Hadislerde ara");
  inp.value = ara;
  s.append(inp);
  const ciz = () => {
    govde.innerHTML = "";
    const L = hadisAra(ara, konu);
    if (L.length) govde.append(mk("div", "sec", L.length + " hadis"), ...L.map((x) => kart(x, ciz)));
    else
      govde.append(
        mk(
          "div",
          "empty",
          konu === "fav" && !ara.trim()
            ? "Bir hadisin yıldızına dokunup favorilere ekleyebilirsin."
            : "Sonuç bulunamadı",
        ),
      );
  };
  [["", "Hepsi"], ["fav", "★ Favoriler"], ...Object.entries(KONULAR)].forEach(([k, ad]) => {
    const b = mk("button", "", ad);
    b.setAttribute("aria-pressed", String(konu === k));
    b.onclick = () => {
      konu = k;
      [...cip.children].forEach((e) => e.setAttribute("aria-pressed", String(e === b)));
      ciz();
    };
    cip.append(b);
  });
  inp.oninput = () => {
    ara = inp.value;
    ciz();
  };
  ciz();
  h.append(
    mk("h1", "lg", "Hadisler"),
    mk("p", "cap", `${HADISLER.length} sahih hadis · ${KAYNAK}`),
    s,
    cip,
    govde,
    foot(
      "Metinler HadeethEnc.com’daki Türkçe tercümedir ve değiştirilmemiştir. “Sahih” değerlendirmesi de bu kaynağa aittir. " +
        "Numaralar Arapça metinle karşılaştırılarak eklendi; baskılar arasında fark olabilir. " +
        "Bu bölüm Ahmed Hulûsi’nin eserlerinden alınmamıştır.",
    ),
    grp(extLink("Metinlerin kaynağı", "hadeethenc.com", "https://hadeethenc.com/tr/home")),
  );
  h.scrollTop = st;
}
/** Gün boyunca aynı kalan, tam metni kısa bir hadis */
export function gununHadisi(d: Date): Hadis {
  const L = HADISLER.filter((h) => h.metin.length < 330);
  return L[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % L.length];
}
export function gununHadisKarti(): HTMLElement {
  const h = gununHadisi(new Date()),
    d = mk("article", "card gkart ghadis"),
    b = mk("button", "ano", "Hadislere git");
  b.onclick = () => hadisGoster(h);
  const alt = mk("div", "halt");
  alt.append(
    b,
    okuDugmesi(() => d),
  );
  d.append(
    mk("div", "sec", "Günün hadisi"),
    mk("p", "kan", h.metin),
    mk("p", "rsub", `${numara(h)} · ${V.kaynak}`),
    alt,
  );
  return d;
}
/** Hadisler ekranını yalnızca bu hadisle açar */
export function hadisGoster(h: Hadis): void {
  hadisSifirla();
  ara = h.no[0];
  openCat("hadis");
}
/** Bölüm yeniden açıldığında baştan başlar */
export function hadisSifirla(): void {
  konu = "";
  ara = "";
  ($("catb") as HTMLElement).scrollTop = 0;
}
