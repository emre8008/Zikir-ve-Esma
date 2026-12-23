import { $, day, dk } from "../../core/state.js";
import { bul, defter, donem, ekle, guncelle } from "../../core/journal.ts";
import type { Tur, Yazi } from "../../core/journal.ts";
import { mk } from "../../ui/dom.js";
import { foot, grp, lnk, secT } from "../../ui/controls.js";
import { toast } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { refresh } from "../../app/navigation.js";
import { closeCat, nz, openCat } from "../library/library.js";
import { yaziFormu } from "./form.ts";
import { SERBEST, TUR, gunYaz, kapali, yaziKarti, yaziMetni } from "./entries.ts";
import { renderKonu } from "./topics.ts";
import { renderGonul, renderSoz, renderSozAra, renderSozAtif, renderSozFav, renderSozNot } from "./gonul.ts";
import { renderDusunce, renderSoru, renderSozler, renderYazi } from "./think.ts";

const GONUL_EKRAN: Record<string, (h: HTMLElement) => string | null> = {
  gonul: renderGonul,
  soz1: renderSoz,
  sozara: renderSozAra,
  sozfav: renderSozFav,
  soznot: renderSozNot,
  sozatif: renderSozAtif,
};
const GUN_SORU = [
  "Bugün iyi giden neydi?",
  "Zorlandığım an neydi, nasıl davrandım?",
  "Yarın için küçük bir adım ne olabilir?",
];
export const HAFTA_SORU = [
  "Bu hafta kendim hakkında ne öğrendim?",
  "Hangi davranışımı değiştirdim?",
  "Hangi konuda zorlandım?",
  "Hangi konuda gelişme gösterdim?",
  "Bu hafta hangi hatamdan ders çıkardım?",
  "Gelecek hafta neye odaklanacağım?",
];
export const AY_SORU = [
  "Bu ay kendim hakkında ne öğrendim?",
  "Zamanımı en çok neye verdim, buna değdi mi?",
  "Hangi davranışımı değiştirdim ya da değiştirmeye başladım?",
  "Bu ay kimin hayatına iyi geldim?",
  "Neyi geride bırakmak istiyorum?",
  "Önümüzdeki ay neye odaklanacağım?",
];

/** iPhone'da düğmeye dokununca yazı alanı odağı bırakmaz; ekran yenilenebilsin diye burada bırakılır */
export function initKisisel(): void {
  ($("catb") as HTMLElement).addEventListener(
    "click",
    (e) => {
      const o = document.activeElement as HTMLElement | null;
      if ((e.target as HTMLElement).closest("button") && o?.tagName === "TEXTAREA") o.blur();
    },
    true,
  );
}
/** #catb içine "d:…" görünümlerini çizer; bilinmeyen görünümde false döner */
export function renderKisisel(v: string): boolean {
  const h = $("catb") as HTMLElement,
    ayni = h.dataset.d === v;
  // Yazarken ekran yeniden çizilirse imleç kaybolur
  if (
    ayni &&
    document.activeElement?.closest("#catb .dform") &&
    (document.activeElement as HTMLElement).tagName === "TEXTAREA"
  )
    return true;
  const st = h.scrollTop,
    i = v.indexOf(":"),
    ad = i < 0 ? v : v.slice(0, i),
    ek = i < 0 ? "" : v.slice(i + 1);
  h.innerHTML = "";
  h.dataset.d = v;
  const bas = GONUL_EKRAN[ad]
    ? GONUL_EKRAN[ad](h)
    : ad === "konu"
      ? renderKonu(h, ek)
      : ad === "yazi"
        ? renderYazi(h, ek)
        : ad === "dusun"
          ? renderDusunce(h, ek)
          : ad === "soru"
            ? renderSoru(h)
            : ad === "soz"
              ? renderSozler(h)
              : ad === "gunluk"
                ? renderGunluk(h)
                : ad === "yaz"
                  ? renderYeni(h, ek as Tur)
                  : ad === "duz"
                    ? renderDuzenle(h, ek)
                    : ad === "oku"
                      ? renderOku(h, ek)
                      : ad === "hafta" || ad === "ay"
                        ? renderDonem(h, ad)
                        : null;
  if (bas === null) return false;
  ($("cnt2") as HTMLElement).textContent = bas;
  h.scrollTop = ayni ? st : 0;
  return true;
}

/* --- Günlük --- */
let suz: Tur | "" = "",
  ara = "",
  cok = 30;
function renderGunluk(h: HTMLElement): string {
  const T = defter(),
    yeni = mk("button", "btn", "＋ Yeni yazı"),
    govde = mk("div");
  yeni.onclick = turSec;
  h.append(mk("h1", "lg", "Günlüğüm"), mk("p", "cap", "Yalnızca bu cihazda, yalnızca senin için."), yeni);
  if (!T.length) {
    suz = "";
    ara = "";
    h.append(mk("div", "empty", "Henüz yazın yok. Bir cümle bile yeterli."));
    return "Günlüğüm";
  }
  const var_ = (Object.keys(TUR) as Tur[]).filter((t) => T.some((y) => y.tur === t));
  if (suz && !var_.includes(suz)) suz = "";
  const sec = mk("select", "defara") as HTMLSelectElement;
  sec.setAttribute("aria-label", "Yazı türü");
  sec.append(new Option(`Bütün yazılar (${T.length})`, ""));
  var_.forEach((t) => sec.append(new Option(`${TUR[t][0]} ${TUR[t][1]} (${T.filter((y) => y.tur === t).length})`, t)));
  sec.value = suz;
  sec.onchange = () => {
    suz = sec.value as Tur | "";
    cok = 30;
    ciz();
  };
  h.append(sec);
  if (T.length >= 5 || ara) {
    const i = mk("input", "defara") as HTMLInputElement;
    i.type = "search";
    i.placeholder = "Yazılarımda ara";
    i.setAttribute("aria-label", "Yazılarımda ara");
    i.value = ara;
    i.oninput = () => {
      ara = i.value;
      cok = 30;
      ciz();
    };
    h.append(i);
  }
  const ciz = () => {
    const q = nz(ara.trim()),
      L = T.filter(
        (y) => (!suz || y.tur === suz) && (!q || nz((y.b || "") + " " + (kapali(y) ? "" : yaziMetni(y))).includes(q)),
      );
    let g = "";
    govde.innerHTML = "";
    L.slice(0, cok).forEach((y) => {
      if (y.g !== g) govde.append(mk("div", "sec", (g = y.g) === day() ? "Bugün" : gunYaz(y.g)));
      govde.append(yaziKarti(y));
    });
    if (!L.length) govde.append(mk("div", "empty", "Sonuç bulunamadı"));
    if (L.length > cok) {
      const b = mk("button", "full", "Daha eskileri göster");
      b.onclick = () => {
        cok += 30;
        ciz();
      };
      govde.append(b);
    }
  };
  ciz();
  h.append(
    govde,
    foot(
      "Telefon değiştirirsen ya da tarayıcı verisini silersen yazıların gider. Arada bir yedek al: Profil › Ayarlar › Veriler.",
    ),
  );
  return "Günlüğüm";
}
function turSec(): void {
  sheet("Ne yazmak istersin?", (a: HTMLElement) => {
    const k = mk("button", "full", "Vazgeç");
    k.onclick = closeSheet;
    a.append(
      grp(
        ...SERBEST.map((t) =>
          lnk(`${TUR[t][0]} ${TUR[t][1]}`, "", () => {
            closeSheet();
            openCat("d:yaz:" + t);
          }),
        ),
      ),
      k,
    );
  });
}
const cevaplar = (q: string[], v: string[]) => q.map((x, i) => ({ q: x, a: v[i] })).filter((x) => x.a);
const bitti = (m = "Kaydedildi"): boolean => {
  closeCat();
  toast(m);
  return true;
};
const ayEkle = (n: number): string => {
  const d = new Date(),
    x = new Date(d.getFullYear(), d.getMonth() + n, 1);
  x.setDate(Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
  return dk(x);
};
function renderYeni(h: HTMLElement, tur: Tur): string | null {
  if (!SERBEST.includes(tur)) return null;
  const [im, ad, soru, ipucu] = TUR[tur];
  if (tur === "degerlendirme") {
    const y = defter().find((x) => x.tur === tur && x.g === day());
    h.append(mk("h1", "lg", `${im} ${ad}`), mk("p", "cap", "Hepsini doldurmak zorunda değilsin."));
    h.append(cokluForm("yaz:" + tur + ":" + day(), GUN_SORU, y, (c) => (y ? duzelt(y, { c }) : !!ekle({ tur, c }))));
    return ad;
  }
  h.append(mk("h1", "lg", `${im} ${ad}`));
  let ac = tur === "mektup" ? ayEkle(6) : "";
  if (tur === "mektup") {
    const cip = mk("div", "chips2 ibcip"),
      gun = mk("input", "defara") as HTMLInputElement;
    gun.type = "date";
    gun.min = ayEkle(0);
    gun.value = ac;
    gun.setAttribute("aria-label", "Açılacağı gün");
    const ciz = () =>
      [...cip.children].forEach((b) => b.setAttribute("aria-pressed", String((b as HTMLElement).dataset.g === ac)));
    (
      [
        ["1 ay sonra", 1],
        ["6 ay sonra", 6],
        ["1 yıl sonra", 12],
      ] as [string, number][]
    ).forEach(([t, n]) => {
      const b = mk("button", "", t);
      b.dataset.g = ayEkle(n);
      b.onclick = () => {
        gun.value = ac = ayEkle(n);
        ciz();
      };
      cip.append(b);
    });
    gun.onchange = () => {
      ac = gun.value;
      ciz();
    };
    ciz();
    h.append(mk("p", "cap", "Ne zaman açılsın?"), cip, gun);
  }
  h.append(
    yaziFormu({
      anahtar: "yaz:" + tur,
      alanlar: [{ q: soru, ipucu }],
      kaydet: ([t]) => !!ekle({ tur, t, ...(ac ? { ac } : {}) }) && bitti(),
    }).el,
  );
  return ad;
}
const duzelt = (y: Yazi, d: Partial<Yazi>): boolean => guncelle(y.id, { ...d, gt: Date.now() });
function cokluForm(
  anahtar: string,
  sorular: string[],
  y: Yazi | undefined,
  yaz: (c: { q: string; a: string }[]) => boolean,
  sonra: () => boolean = bitti,
): HTMLElement {
  return yaziFormu({
    anahtar,
    alanlar: sorular.map((q) => ({ q, ilk: y?.c?.find((x) => x.q === q)?.a })),
    dugme: y ? "Değişikliği kaydet" : "Kaydet",
    kaydet: (v) => yaz(cevaplar(sorular, v)) && sonra(),
  }).el;
}
function renderDuzenle(h: HTMLElement, id: string): string | null {
  const y = bul(id);
  if (!y) return null;
  h.append(mk("h1", "lg", `${TUR[y.tur][0]} ${TUR[y.tur][1]}`), mk("p", "cap", gunYaz(y.g)));
  h.append(
    y.c
      ? cokluForm("duz:" + id, y.c.map((x) => x.q).concat(eksik(y)), y, (c) => duzelt(y, { c }))
      : yaziFormu({
          anahtar: "duz:" + id,
          alanlar: [{ q: y.b || TUR[y.tur][2] || TUR[y.tur][1], ilk: y.t }],
          dugme: "Değişikliği kaydet",
          kaydet: ([t]) => duzelt(y, { t }) && bitti(),
        }).el,
  );
  return "Düzenle";
}
/** Boş bırakılmış sorular da düzenlerken görünsün */
const eksik = (y: Yazi): string[] =>
  (({ degerlendirme: GUN_SORU, hafta: HAFTA_SORU, ay: AY_SORU }) as Partial<Record<Tur, string[]>>)[y.tur]?.filter(
    (q) => !y.c?.some((x) => x.q === q),
  ) || [];
function renderOku(h: HTMLElement, id: string): string | null {
  const y = bul(id);
  if (!y) return null;
  h.append(mk("h1", "lg", TUR[y.tur][1]), yaziKarti(y, true));
  return TUR[y.tur][1];
}

/* --- Haftalık ve aylık --- */
let geri = 0;
export const donemSifirla = (): void => {
  geri = 0;
};
function renderDonem(h: HTMLElement, tur: "hafta" | "ay"): string {
  const d = donem(tur, geri),
    ad = TUR[tur][1],
    y = defter().find((x) => x.tur === tur && x.k === d.k),
    kisa = (g: string) => new Date(g + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" }),
    bas =
      tur === "hafta"
        ? `${kisa(d.bas)} – ${kisa(d.bit)}`
        : new Date(d.bas + "T12:00:00").toLocaleDateString("tr-TR", { month: "long", year: "numeric" }),
    cip = mk("div", "chips2 ibcip"),
    donemde = defter().filter((x) => x.g >= d.bas && x.g <= d.bit && x.tur !== tur && !kapali(x));
  [tur === "hafta" ? "Bu hafta" : "Bu ay", tur === "hafta" ? "Geçen hafta" : "Geçen ay"].forEach((t, i) => {
    const b = mk("button", i === geri ? "on" : "", t);
    b.setAttribute("aria-pressed", String(i === geri));
    b.onclick = () => {
      geri = i;
      refresh();
    };
    cip.append(b);
  });
  h.append(
    mk("h1", "lg", ad),
    mk("p", "cap", bas + ". Puan yok; istediğin kadarını yaz."),
    cip,
    cokluForm(
      `${tur}:${d.k}`,
      tur === "hafta" ? HAFTA_SORU : AY_SORU,
      y,
      (c) => (y ? duzelt(y, { c }) : !!ekle({ tur, k: d.k, b: bas, c })),
      () => {
        refresh();
        toast("Kaydedildi");
        return true;
      },
    ),
  );
  if (donemde.length)
    h.append(
      secT("Hatırlamana yardım: bu dönemde yazdıkların"),
      grp(
        ...donemde
          .slice(0, 12)
          .map((x) =>
            lnk(`${TUR[x.tur][0]} ${x.b || (x.t || x.c?.[0].a || "").slice(0, 80)}`, gunYaz(x.g), () =>
              openCat("d:oku:" + x.id),
            ),
          ),
      ),
    );
  const eski = defter().filter((x) => x.tur === tur && x.id !== y?.id);
  if (eski.length) h.append(secT("Önceki değerlendirmelerin"), ...eski.map((x) => yaziKarti(x, true)));
  return ad;
}
/** İstatistik ekranı için: yalnızca sayılar, puan yok */
export function yaziSayilari(): { top: number; ay: number; gun: number; soru: number; deger: number; biten: number } {
  const L = defter(),
    d = new Date(),
    b = dk(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 29)),
    a = L.filter((y) => y.g >= b);
  return {
    top: L.length,
    ay: a.length,
    gun: new Set(a.map((y) => y.g)).size,
    soru: L.filter((y) => y.tur === "soru").length,
    deger: L.filter((y) => ["degerlendirme", "hafta", "ay", "konu"].includes(y.tur)).length,
    biten: L.filter((y) => y.bt).length,
  };
}
