import { $, S, save } from "../../core/state.js";
import { mk, NL } from "../../ui/dom.js";
import { act, extLink, foot, grp, lnk, secT, segc } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toastUndo } from "../../ui/feedback.js";
import { nz, openCat } from "../library/library.js";
import { ADRES, duzAnlam, ESER, kuranYukle, SURELER, sure, TOPLAM } from "./text.ts";
import type { Sure } from "./text.ts";
import {
  bitenSure,
  bugunAyet,
  gunlukPay,
  hatimToplam,
  okunan,
  planGun,
  planTarihi,
  yeniHatim,
  yuzde,
} from "./progress.ts";
import { tekrar, tekrarAdi, tekrarSheet } from "./repeat.ts";
import { sureAc } from "./reader.ts";

const say = (n: number): string => n.toLocaleString(NL());
let ara = "";
const tarih = (g: string): string =>
  new Date(g + "T00:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

/** Metin hazırsa çizer; değilse yükler. Yükleme hatasını gizlemez. */
export function metinle(h: HTMLElement, ciz: () => void): void {
  if (SURELER.length) return ciz();
  const b = mk("div", "empty", "Kur’an metni yükleniyor…");
  b.setAttribute("role", "status");
  h.append(b);
  kuranYukle().then(
    () => b.isConnected && (b.remove(), ciz()),
    () => {
      if (!b.isConnected) return;
      b.textContent = "Metin yüklenemedi. İnternet bağlantını denetleyip yeniden dene.";
      const t = mk("button", "full", "Yeniden dene");
      t.onclick = () => {
        b.remove();
        t.remove();
        metinle(h, ciz);
      };
      h.append(t);
    },
  );
}

function sureSatiri(s: Sure): HTMLElement {
  const n = okunan(s.no),
    durum = n >= s.ayet.length ? " · ✓ okundu" : n ? ` · ${n}. âyete kadar okundu` : "",
    b = lnk(s.ad, `${s.ayet.length} âyet · nüzûl sırası ${s.nuzul}${durum}`, () => sureAc(s.no));
  b.prepend(mk("div", "ico sno", String(S.kSira === "nuzul" ? s.nuzul : s.no)));
  return b;
}

/** Kitaptaki yazımdan farklı yaygın sûre adları */
const YAYGIN: Record<number, string> = { 3: "ali imran al-i imran", 17: "isra", 48: "fetih", 62: "cuma" };
/** "Yâsiyn" ↔ "yasin": ad aramasında uzatma harfi farkı sayılmaz */
const adNz = (t: string): string => nz(t).replace(/iy/g, "i");

export interface Bulgu {
  s: number;
  a: number;
  ozet: string;
}
let dizin: [number, number, string, string][] | null = null;
/** Sûre adı/numarası, "2:255" ya da okunuş ve anlam içinde arama */
export function kuranAra(w: string): {
  sureler: Sure[];
  ayetler: Bulgu[];
  toplam: number;
} {
  const q = nz(w.trim()),
    m = q.match(/^(\d{1,3})\s*[:.\/ ]\s*(\d{1,3})$/);
  if (m) {
    const s = sure(+m[1]),
      v = s?.ayet[+m[2] - 1];
    return {
      sureler: [],
      ayetler: v ? [{ s: s.no, a: +m[2], ozet: duzAnlam(v) }] : [],
      toplam: v ? 1 : 0,
    };
  }
  if (/^\d+$/.test(q)) return { sureler: sure(+q) ? [sure(+q)] : [], ayetler: [], toplam: 0 };
  const ad = adNz(q.replace(/ sure(si)?$/, "")),
    sureler = SURELER.filter((s) => (adNz(s.ad) + " " + (YAYGIN[s.no] || "")).includes(ad));
  if (q.length < 3) return { sureler, ayetler: [], toplam: 0 };
  dizin ??= SURELER.flatMap((s) =>
    s.ayet.map((v, i): [number, number, string, string] => [s.no, i + 1, nz(v[0]), nz(duzAnlam(v))]),
  );
  const L = dizin.filter((d) => d[2].includes(q) || d[3].includes(q));
  return {
    sureler,
    toplam: L.length,
    ayetler: L.slice(0, 60).map(([s, a, o]) => {
      const v = sure(s).ayet[a - 1],
        t = o.includes(q) ? v[0] : duzAnlam(v),
        i = Math.max(0, nz(t).indexOf(q) - 40);
      return {
        s,
        a,
        ozet: (i ? "…" : "") + t.slice(i, i + 150) + (t.length > i + 150 ? "…" : ""),
      };
    }),
  };
}
const ayetSatiri = (s: number, a: number, ozet: string): HTMLElement => {
  const b = lnk(`${sure(s).ad} ${s}:${a}`, ozet, () => sureAc(s, a));
  b.classList.add("bulgu");
  return b;
};

export function renderQuran(): void {
  const h = $("quran") as HTMLElement;
  h.innerHTML = "";
  h.append(mk("h1", "lg", "Kur’an"), mk("p", "cap", "Okunuş ve anlam · " + ESER));
  metinle(h, () => anaEkran(h));
}

function anaEkran(h: HTMLElement): void {
  const son = S.kSon as { s: number; a: number } | null;
  if (son && sure(son.s)?.ayet[son.a - 1]) {
    const b = mk("button", "btn devam", `Kaldığın yerden devam et · ${sure(son.s).ad} ${son.s}:${son.a}`);
    b.onclick = () => sureAc(son.s, son.a);
    h.append(b);
  }
  const s = mk("div", "search"),
    inp = mk("input") as HTMLInputElement,
    govde = mk("div");
  s.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  inp.type = "search";
  inp.placeholder = "Sûre, 2:255 ya da kelime ara";
  inp.setAttribute("aria-label", "Kur’an’da ara");
  inp.value = ara;
  s.append(inp);
  h.append(s, govde);
  const ciz = () => {
    govde.innerHTML = "";
    if (ara.trim()) sonuclar(govde);
    else liste(govde);
  };
  inp.oninput = () => {
    ara = inp.value;
    ciz();
  };
  ciz();
}
function sonuclar(h: HTMLElement): void {
  const r = kuranAra(ara);
  if (!r.sureler.length && !r.ayetler.length) h.append(mk("div", "empty", "Sonuç bulunamadı"));
  if (r.sureler.length) h.append(secT("Sûreler"), grp(...r.sureler.map(sureSatiri)));
  if (r.ayetler.length)
    h.append(
      secT(say(r.toplam) + " âyet" + (r.toplam > r.ayetler.length ? ` · ilk ${r.ayetler.length} gösteriliyor` : "")),
      grp(...r.ayetler.map((x) => ayetSatiri(x.s, x.a, x.ozet))),
    );
}
function liste(h: HTMLElement): void {
  const fav = Object.keys(S.kFav).length,
    nt = Object.keys(S.kNot).length,
    tk = tekrar();
  h.append(
    grp(
      lnk(
        "Hatim · %" + yuzde(),
        `${say(hatimToplam())} / ${say(TOPLAM)} âyet · bugün ${say(bugunAyet())}` +
          (gunlukPay() ? ` / ${say(gunlukPay())}` : "") +
          " âyet" +
          (planGun() ? ` · bitiş ${tarih(S.kPlan)}` : ""),
        hatimSheet,
      ),
      ...(tk && sure(tk.s)?.ayet[tk.b - 1]
        ? [lnk("Âyet tekrarı", `${tekrarAdi(tk)} · ${tk.n} / ${tk.h}`, tekrarSheet)]
        : []),
      lnk("Favori âyetler", fav ? fav + " âyet" : "Henüz yok", () => openCat("q:fav")),
      lnk("Yer imleri", S.kYer.length ? S.kYer.map((y) => y.ad).join(", ") : "Birkaç yerden birden oku", () =>
        openCat("q:yer"),
      ),
      lnk("Okuma defterim", nt ? nt + " not" : "Âyetlere kendi notun", () => openCat("q:defter")),
    ),
    secT("Sûreler"),
  );
  const sg = segc(
    [
      ["mushaf", "Mushaf sırası"],
      ["nuzul", "Nüzûl sırası"],
    ],
    "kSira",
    renderQuran,
  );
  sg.style.marginBottom = "12px";
  const L = S.kSira === "nuzul" ? [...SURELER].sort((a, b) => a.nuzul - b.nuzul) : SURELER;
  h.append(
    sg,
    grp(...L.map(sureSatiri)),
    foot(
      "Anlam bölümü, yazarının “iş’ârî meâl” olarak tanımladığı yorumlu bir çözümdür; kelimesi kelimesine çeviri değildir. " +
        "Nüzûl sırası bu kitabın sıralamasıdır. Arapça metin henüz eklenmedi.",
    ),
    grp(extLink("Metnin kaynağı", "ahmedhulusi.org", ADRES)),
  );
}

export function hatimSheet(): void {
  sheet("Hatim", (a: HTMLElement) => {
    const bitti = hatimToplam() >= TOPLAM,
      bilgi = mk("div", "card bilgi"),
      cubuk = mk("div", "kbar"),
      dolu = mk("i");
    dolu.style.width = (hatimToplam() / TOPLAM) * 100 + "%";
    cubuk.append(dolu);
    bilgi.append(
      mk(
        "b",
        "",
        bitti ? "Hatim tamamlandı. Allah kabul etsin." : `%${yuzde()} · ${bitenSure()} / 114 sûre tamamlandı`,
      ),
      cubuk,
      mk(
        "div",
        "rsub",
        `${say(hatimToplam())} / ${say(TOPLAM)} âyet` + (S.kBit.length ? ` · önceki hatimler: ${S.kBit.length}` : ""),
      ),
    );
    a.append(bilgi);
    if (!bitti) planBolumu(a);
    if (S.kPlan && !bitti) return hatimSonu(a, bitti);
    a.append(mk("div", "sec", "Günlük okuma hedefi"));
    const g = mk("div", "gunsec khed");
    [0, 5, 10, 20, 50, 100].forEach((n) => {
      const b = mk("button", S.kHed === n ? "on" : "", n ? String(n) : "Yok");
      b.setAttribute("aria-pressed", String(S.kHed === n));
      b.setAttribute("aria-label", n ? `Günde ${n} âyet` : "Hedef yok");
      b.onclick = () => {
        S.kHed = n;
        save();
        renderQuran();
        hatimSheet();
      };
      g.append(b);
    });
    a.append(g);
    hatimSonu(a, bitti);
  });
}
/** Hatmi bir güne yetiştirme planı: günlük pay her gün kalan âyetlere göre yeniden hesaplanır */
function planBolumu(a: HTMLElement): void {
  const g = mk("div", "gunsec khed"),
    t = mk("input") as HTMLInputElement,
    n = planGun(),
    sec = (v: string): void => {
      S.kPlan = v;
      save();
      renderQuran();
      hatimSheet();
    };
  (
    [
      [0, "Yok"],
      [30, "30 gün"],
      [60, "60 gün"],
      [90, "90 gün"],
    ] as [number, string][]
  ).forEach(([s, ad]) => {
    const on = s ? S.kPlan === planTarihi(s) : !S.kPlan,
      b = mk("button", on ? "on" : "", ad);
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", s ? s + " gün içinde hatim" : "Hatim planı yok");
    b.onclick = () => sec(s ? planTarihi(s) : "");
    g.append(b);
  });
  t.type = "date";
  t.min = planTarihi(1);
  t.max = planTarihi(3650);
  t.value = S.kPlan;
  t.setAttribute("aria-label", "Bitirmek istediğin gün");
  t.onchange = () => {
    if (t.value && t.value >= t.min && t.value <= t.max) sec(t.value);
  };
  const r = mk("label", "row tarihs");
  r.append(mk("span", "rm", "Bitirmek istediğin gün"), t);
  a.append(mk("div", "sec", "Hatim planı"), g, grp(r));
  if (n)
    a.append(
      foot(
        `${tarih(S.kPlan)} gününe ${n} gün var. Bugünün payı ${say(gunlukPay())} âyet, okuduğun ${say(bugunAyet())}. ` +
          "Pay her gün kalan âyetlere göre yeniden hesaplanır.",
      ),
    );
  else if (S.kPlan) a.append(foot("Seçtiğin gün geçti. İstersen yeni bir gün seç; okudukların duruyor."));
}
function hatimSonu(a: HTMLElement, bitti: boolean): void {
  a.append(
    foot(
      `Bugün ${say(bugunAyet())} âyet. İlerleme, okurken bir âyete dokunup “Buraya kadar okudum” dediğinde ya da ` +
        "sûre sonunda işaretlediğinde artar; bu hatimde önceden işaretlenen âyetler yeniden sayılmaz.",
    ),
  );
  if (hatimToplam())
    a.append(
      grp(
        act(bitti ? "Yeni hatme başla" : "İlerlemeyi sıfırla, yeni hatme başla", () => {
          const o = { kIl: S.kIl, kBit: S.kBit, kHat: S.kHat, kPlan: S.kPlan };
          yeniHatim();
          closeSheet();
          renderQuran();
          toastUndo("Yeni hatim başladı", () => {
            // Sıra numarası geri alınmaz, artar: öteki cihazdaki boş hatim eskisinin üstüne yazmasın
            Object.assign(S, o, { kHat: S.kHat + 1 });
            save();
            renderQuran();
          });
        }),
      ),
    );
  const k = mk("button", "full", "Kapat");
  k.onclick = closeSheet;
  a.append(k);
}

/** Favori âyetler (mushaf sırasıyla) */
export function renderFavAyet(h: HTMLElement): void {
  h.append(mk("h1", "lg", "Favori âyetler"));
  metinle(h, () => {
    const L = Object.keys(S.kFav)
      .map((k) => k.split(":").map(Number))
      .filter(([s, a]) => sure(s)?.ayet[a - 1])
      .sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    h.append(
      L.length
        ? grp(...L.map(([s, a]) => ayetSatiri(s, a, duzAnlam(sure(s).ayet[a - 1]))))
        : mk("div", "empty", "Okurken bir âyetin numarasına dokunup favorilere ekleyebilirsin."),
    );
  });
}
