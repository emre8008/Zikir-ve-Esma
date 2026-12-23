import { gunlukPay } from "../quran/progress.ts";
import { $, S, day, dk, save } from "../../core/state.js";
import { ISARET, VAKIT_HARF, isaretle } from "../../core/worship.ts";
import type { Harf } from "../../core/worship.ts";
import { mk } from "../../ui/dom.js";
import { act, foot, grp, secT, srow } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toast } from "../../ui/feedback.js";

export const TAKIP: [string, string, string][] = [
  ["namaz", "Namaz", "Vakitlere dokunarak işaretlersin"],
  ["kuran", "Kur’an", "Kur’an bölümünde okudum dediğin âyetler"],
  ["zikir", "Zikir", "Sayaçtaki zikirlerin"],
  ["dua", "Dua", "Dokunarak işaretlersin"],
  ["oruc", "Oruç", "Dokunarak işaretlersin"],
];
const secili = (k: string): boolean => !!(S.ibSec as Record<string, number>)[k];
const kayit = (): Record<string, string> => S.ib as Record<string, string>;
const ayetSay = (g: string): number => (S.kGun as Record<string, number>)[g] || 0;
const zikirSay = (g: string): number =>
  g === day()
    ? Object.values(S.today as Record<string, number>).reduce((a, b) => a + b, 0)
    : (S.hist as Record<string, number>)[g] || 0;
const sayi = (n: number): string => n.toLocaleString("tr");
const gunOnce = (g: string, n: number): string => {
  const d = new Date(g + "T12:00:00");
  d.setDate(d.getDate() - n);
  return dk(d);
};

export interface Ozet {
  vakit: number;
  ayet: number;
  zikir: number;
  dua: number;
  oruc: number;
}
/** Bugün dahil son `n` günde kaydedilenler; olmayan gün sayılmaz, "eksik" hesaplanmaz */
export function ibadetOzeti(n: number): Ozet {
  const o: Ozet = { vakit: 0, ayet: 0, zikir: 0, dua: 0, oruc: 0 };
  for (let i = 0; i < n; i++) {
    const g = gunOnce(day(), i),
      s = kayit()[g] || "";
    o.vakit += VAKIT_HARF.filter((h) => s.includes(h)).length;
    o.dua += s.includes("d") ? 1 : 0;
    o.oruc += s.includes("r") ? 1 : 0;
    o.ayet += ayetSay(g);
    o.zikir += zikirSay(g);
  }
  return o;
}
const satirlar = (o: Ozet, gunluk: boolean): [string, string, string][] => [
  ["namaz", "Namaz", `${sayi(o.vakit)} vakit`],
  ["kuran", "Kur’an", `${sayi(o.ayet)} âyet`],
  ["zikir", "Zikir", sayi(o.zikir)],
  ["dua", "Dua", gunluk ? "✓" : `${o.dua} gün`],
  ["oruc", "Oruç", gunluk ? "✓" : `${o.oruc} gün`],
];
const DEGER: Record<string, keyof Ozet> = { namaz: "vakit", kuran: "ayet", zikir: "zikir", dua: "dua", oruc: "oruc" };
/** Ana Sayfa satırı: yalnızca bugün kaydedilenler */
export function bugunIbadet(): string {
  const o = ibadetOzeti(1),
    L = satirlar(o, true)
      .filter(([k]) => secili(k) && o[DEGER[k]])
      .map(([k, ad, d]) => (k === "namaz" || k === "kuran" ? d : k === "zikir" ? d + " zikir" : ad + " " + d));
  return L.join(" · ") || "Bugünü işaretle";
}

let gun = "",
  aralik = 7;
export function ibadetSifirla(): void {
  gun = day();
  ($("catb") as HTMLElement).scrollTop = 0;
}
/** Takip açma ve seçim; Ayarlar'da ve ekranda aynı satırlar kullanılır */
export function takipAyari(yenile: () => void): HTMLElement[] {
  const dugme = (acik: boolean, f: () => void) => {
    const b = mk("button", "sw" + (acik ? " on" : ""));
    b.onclick = () => {
      b.classList.toggle("on");
      f();
      save();
      yenile();
    };
    return b;
  };
  const ac = srow(
    "İbadet takibi",
    dugme(S.ibAc, () => (S.ibAc = !S.ibAc)),
    "Kapatınca kayıtların silinmez",
  );
  if (!S.ibAc) return [grp(ac)];
  return [
    grp(ac),
    secT("Neleri takip edeyim?"),
    grp(
      ...TAKIP.map(([k, ad, alt]) =>
        srow(
          ad,
          dugme(secili(k), () => {
            const m = S.ibSec as Record<string, number>;
            if (m[k]) delete m[k];
            else m[k] = 1;
          }),
          alt,
        ),
      ),
    ),
  ];
}
function silSheet(): void {
  sheet("İbadet işaretleri silinsin mi?", (a: HTMLElement) => {
    const b = mk("button", "full bad", "Evet, işaretleri sil"),
      c = mk("button", "full", "Vazgeç");
    b.onclick = () => {
      S.ib = {};
      save();
      closeSheet();
      renderIbadet();
      toast("İşaretler silindi");
    };
    c.onclick = closeSheet;
    a.append(foot("Namaz, dua ve oruç işaretlerin silinir. Zikir ve Kur’an kayıtların kalır."), b, c);
  });
}
function isaretler(harfler: Harf[]): HTMLElement {
  const d = mk("div", "chips2 ibcip");
  harfler.forEach((h) => {
    const b = mk("button");
    const yaz = () => {
      const v = (kayit()[gun] || "").includes(h);
      b.textContent = (v ? "✓ " : "") + ISARET[h];
      b.setAttribute("aria-label", ISARET[h]);
      b.setAttribute("aria-pressed", String(v));
    };
    b.onclick = () => {
      isaretle(kayit(), gun, h);
      save();
      yaz();
      ozetCiz();
    };
    yaz();
    d.append(b);
  });
  return d;
}
let ozetCiz = (): void => {};

/** #catb içine ibadet takibi ekranını çizer */
export function renderIbadet(): void {
  const h = $("catb") as HTMLElement,
    st = h.scrollTop;
  h.innerHTML = "";
  ($("cnt2") as HTMLElement).textContent = "İbadet takibi";
  h.append(mk("h1", "lg", "İbadet takibi"));
  const gizli = "Kayıtların yalnızca bu cihazda ve kendi aldığın yedekte kalır.";
  if (!S.ibAc) {
    const b = mk("button", "btn vsec", "Takibi aç");
    b.onclick = () => {
      S.ibAc = true;
      save();
      renderIbadet();
    };
    h.append(
      mk(
        "div",
        "card bilgi",
        "İstersen namaz, Kur’an, zikir, dua ve orucunu burada not edebilirsin. Tamamen isteğe bağlı.",
      ),
      b,
      foot(gizli),
    );
    return;
  }
  const bugun = day();
  if (!gun || gun > bugun) gun = bugun;
  const nav = mk("div", "ibnav"),
    geri = mk("button", "ano", "‹") as HTMLButtonElement,
    ileri = mk("button", "ano", "›") as HTMLButtonElement;
  geri.setAttribute("aria-label", "Önceki gün");
  ileri.setAttribute("aria-label", "Sonraki gün");
  ileri.disabled = gun === bugun;
  const git = (n: number) => {
    gun = gunOnce(gun, n);
    renderIbadet();
  };
  geri.onclick = () => git(1);
  ileri.onclick = () => git(-1);
  const ad = new Date(gun + "T12:00:00").toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      weekday: "long",
    }),
    baslik = mk("b", "", gun === bugun ? "Bugün · " + ad : ad);
  baslik.setAttribute("role", "status");
  nav.append(geri, baslik, ileri);
  h.append(nav);
  if (secili("namaz")) h.append(secT("Namaz"), isaretler(VAKIT_HARF));
  const elle: Harf[] = [];
  if (secili("dua")) elle.push("d");
  if (secili("oruc")) elle.push("r");
  if (elle.length) h.append(secT(elle.length > 1 ? "Dua ve oruç" : ISARET[elle[0]]), isaretler(elle));
  const oto: HTMLElement[] = [];
  if (secili("kuran"))
    oto.push(
      srow(
        "Kur’an",
        mk("span", "rsub", ayetSay(gun) + " âyet"),
        gunlukPay() ? `Günlük hedefin ${gunlukPay()} âyet` : "",
      ),
    );
  if (secili("zikir"))
    oto.push(srow("Zikir", mk("span", "rsub", sayi(zikirSay(gun))), `Günlük hedefin ${sayi(S.goal)}`));
  if (oto.length) h.append(secT("Kendiliğinden gelenler"), grp(...oto));
  const oz = mk("div");
  ozetCiz = () => {
    const seg = mk("div", "seg"),
      o = ibadetOzeti(aralik),
      L = satirlar(o, false).filter(([k]) => secili(k) && o[DEGER[k]]);
    seg.style.setProperty("--n", "2");
    seg.style.setProperty("--i", aralik === 7 ? "0" : "1");
    [7, 30].forEach((n) => {
      const b = mk("button", aralik === n ? "on" : "", `Son ${n} gün`);
      b.setAttribute("aria-pressed", String(aralik === n));
      b.onclick = () => {
        aralik = n;
        ozetCiz();
      };
      seg.append(b);
    });
    oz.replaceChildren(
      secT("Özet"),
      seg,
      mk("div", "vara"),
      L.length
        ? grp(...L.map(([, a, d]) => srow(a, mk("span", "rsub", d))))
        : mk("div", "empty", "Kaydettiklerin burada görünür."),
    );
  };
  ozetCiz();
  h.append(
    oz,
    secT("Seçenekler"),
    ...takipAyari(renderIbadet),
    grp(act("İşaretleri sil…", silSheet, true)),
    foot(gizli),
  );
  h.scrollTop = st;
}
