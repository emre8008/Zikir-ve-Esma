import { S, save } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { act, foot, grp } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toast, toastUndo } from "../../ui/feedback.js";
import { nz } from "../library/library.js";
import { duzAnlam, sure } from "./text.ts";
import { kopyala, sureAc, yenile } from "./reader.ts";
import { metinle } from "./quran.ts";

/* Okuma defteri (âyete kişisel not) ve adlandırılmış yer imleri */
export interface Not {
  t: string;
  ts: number;
}
export interface YerImi {
  id: string;
  ad: string;
  s: number;
  a: number;
  ts: number;
}
export const NOT_BOY = 1000,
  NOT_COK = 300,
  YER_COK = 10;
const notlar = (): Record<string, Not> => S.kNot as Record<string, Not>;
const yerler = (): YerImi[] => S.kYer as YerImi[];
export const notu = (s: number, a: number): string => notlar()[s + ":" + a]?.t || "";
export const yerImleri = (s: number, a: number): YerImi[] => yerler().filter((y) => y.s === s && y.a === a);
const ref = (s: number, a: number): string => `${sure(s).ad} ${s}:${a}`;
const tarih = (ts: number): string =>
  new Date(ts).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
const kapat = (): HTMLElement => {
  const b = mk("button", "full", "Vazgeç");
  b.onclick = closeSheet;
  return b;
};

export function notSheet(s: number, a: number): void {
  const k = s + ":" + a,
    eski = notlar()[k];
  if (!eski && Object.keys(notlar()).length >= NOT_COK) return toast(`Defterde en fazla ${NOT_COK} not olabilir`);
  sheet(`${ref(s, a)} · Notum`, (p: HTMLElement) => {
    const t = mk("textarea") as HTMLTextAreaElement,
      b = mk("button", "full", "Kaydet");
    t.className = "defyaz";
    t.maxLength = NOT_BOY;
    t.placeholder = "Bu âyetle ilgili aklında kalanlar";
    t.setAttribute("aria-label", "Notum");
    t.value = eski?.t || "";
    b.onclick = () => {
      const v = t.value.trim();
      if (!v && !eski) return toast("Önce bir şey yaz");
      if (!v) return notSil(k);
      notlar()[k] = { t: v, ts: Date.now() };
      save();
      closeSheet();
      yenile();
      toast("Not deftere eklendi");
    };
    p.append(t, b);
    if (eski) {
      const d = mk("button", "full bad", "Notu sil");
      d.onclick = () => notSil(k);
      p.append(d);
    }
    p.append(kapat(), foot("Notların yalnızca bu cihazda ve kendi aldığın yedekte kalır."));
  });
}
function notSil(k: string): void {
  const eski = notlar()[k];
  delete notlar()[k];
  save();
  closeSheet();
  yenile();
  toastUndo("Not silindi", () => {
    notlar()[k] = eski;
    save();
    yenile();
  });
}

const adYaz = (ilk: string, dugme: string, bitti: (ad: string) => void): HTMLElement[] => {
  const i = mk("input") as HTMLInputElement,
    b = mk("button", "full", dugme);
  i.type = "text";
  i.className = "defyaz";
  i.maxLength = 40;
  i.value = ilk;
  i.placeholder = "Ad ver: Hatim, Ailece okuma…";
  i.setAttribute("aria-label", "Yer imi adı");
  b.onclick = () => {
    const ad = i.value.trim();
    if (!ad) return toast("Yer imine bir ad ver");
    bitti(ad);
  };
  return [i, b];
};
/** Âyete yeni yer imi koyar ya da var olanı buraya taşır */
export function yerImiSheet(s: number, a: number): void {
  sheet(`${ref(s, a)} · Yer imi`, (p: HTMLElement) => {
    const L = yerler().filter((y) => y.s !== s || y.a !== a);
    if (L.length)
      p.append(
        mk("div", "sec", "Buraya taşı"),
        grp(...L.map((y) => act(`🔖 ${y.ad} (şimdi ${ref(y.s, y.a)})`, () => tasi(y, s, a)))),
      );
    if (yerler().length < YER_COK)
      p.append(
        mk("div", "sec", "Yeni yer imi"),
        ...adYaz("", "Yer imi koy", (ad) => {
          S.kYer = [...yerler(), { id: "y" + Date.now().toString(36), ad, s, a, ts: Date.now() }];
          save();
          closeSheet();
          yenile();
          toast(`“${ad}” yer imi kondu`);
        }),
      );
    else p.append(foot(`En fazla ${YER_COK} yer imi olabilir; birini buraya taşıyabilir ya da silebilirsin.`));
    p.append(kapat());
  });
}
function tasi(y: YerImi, s: number, a: number): void {
  const eski = { ...y };
  degistir(y.id, { s, a });
  closeSheet();
  yenile();
  toastUndo(`“${y.ad}” buraya taşındı`, () => {
    degistir(y.id, { s: eski.s, a: eski.a });
    yenile();
  });
}
function degistir(id: string, d: Partial<YerImi>): void {
  S.kYer = yerler().map((y) => (y.id === id ? { ...y, ...d, ts: Date.now() } : y));
  save();
}
function yerDuzenle(y: YerImi): void {
  sheet(y.ad, (p: HTMLElement) => {
    const d = mk("button", "full bad", "Yer imini sil");
    d.onclick = () => {
      const once = yerler();
      S.kYer = once.filter((x) => x.id !== y.id);
      save();
      closeSheet();
      yenile();
      toastUndo("Yer imi silindi", () => {
        S.kYer = [...yerler().filter((x) => x.id !== y.id), y];
        save();
        yenile();
      });
    };
    p.append(
      ...adYaz(y.ad, "Adı kaydet", (ad) => {
        degistir(y.id, { ad });
        closeSheet();
        yenile();
      }),
      d,
      kapat(),
    );
  });
}

const dugmeler = (...L: [string, string, () => void][]): HTMLElement => {
  const d = mk("div", "halt");
  L.forEach(([ad, okunan, fn]) => {
    const b = mk("button", "ano", ad);
    b.setAttribute("aria-label", okunan);
    b.onclick = fn;
    d.append(b);
  });
  return d;
};
export function renderYerImleri(h: HTMLElement): void {
  h.append(mk("h1", "lg", "Yer imleri"));
  metinle(h, () => {
    const L = [...yerler()].sort((x, y) => y.ts - x.ts);
    if (!L.length)
      return h.append(
        mk(
          "div",
          "empty",
          "Aynı anda birkaç yerden okuyabilirsin. Okurken bir âyetin numarasına dokunup “Yer imi koy” de.",
        ),
      );
    L.forEach((y) => {
      const d = mk("article", "card gkart");
      d.append(
        mk("b", "", "🔖 " + y.ad),
        mk("p", "rsub", `${ref(y.s, y.a)} · ${tarih(y.ts)}`),
        dugmeler(
          ["Buradan oku", `${y.ad}, buradan oku`, () => sureAc(y.s, y.a)],
          ["Düzenle", `${y.ad}, düzenle`, () => yerDuzenle(y)],
        ),
      );
      h.append(d);
    });
  });
}

/** Defterin paylaşılacak metni: yalnızca âyet numarası ve kişinin kendi notu */
export const defterMetni = (): string =>
  "Okuma defterim\n\n" +
  sirali()
    .map(([s, a, n]) => `${ref(s, a)} (${tarih(n.ts)})\n${n.t}`)
    .join("\n\n");
const sirali = (): [number, number, Not][] =>
  Object.entries(notlar())
    .map(([k, n]): [number, number, Not] => [+k.split(":")[0], +k.split(":")[1], n])
    .filter(([s, a]) => sure(s)?.ayet[a - 1])
    .sort((x, y) => y[2].ts - x[2].ts);
let ara = "";
export function renderDefter(h: HTMLElement): void {
  h.append(mk("h1", "lg", "Okuma defterim"));
  metinle(h, () => {
    const T = sirali(),
      govde = mk("div");
    if (!T.length) {
      ara = "";
      return h.append(
        mk("div", "empty", "Okurken bir âyetin numarasına dokunup “Not yaz” de; notların burada toplanır."),
      );
    }
    const ciz = () => {
      const q = nz(ara.trim()),
        L = q ? T.filter(([s, a, n]) => nz(ref(s, a) + " " + n.t).includes(q)) : T;
      govde.replaceChildren(
        ...(L.length ? L.map(([s, a, n]) => notKarti(s, a, n)) : [mk("div", "empty", "Sonuç bulunamadı")]),
      );
    };
    h.append(mk("p", "cap", `${T.length} not · yalnızca bu cihazda`));
    if (T.length >= 5 || ara) {
      const i = mk("input", "defara") as HTMLInputElement;
      i.type = "search";
      i.placeholder = "Notlarımda ara";
      i.setAttribute("aria-label", "Notlarımda ara");
      i.value = ara;
      i.oninput = () => {
        ara = i.value;
        ciz();
      };
      h.append(i);
    }
    ciz();
    const b = mk("button", "full", "Defteri metin olarak paylaş");
    b.onclick = () => {
      const t = defterMetni();
      if (navigator.share) navigator.share({ text: t }).catch(() => {});
      else kopyala(t, "Defter kopyalandı");
    };
    h.append(govde, b);
  });
}
function notKarti(s: number, a: number, n: Not): HTMLElement {
  const d = mk("article", "card gkart"),
    o = mk("p", "rsub defay", duzAnlam(sure(s).ayet[a - 1]));
  d.append(
    mk("b", "", ref(s, a)),
    o,
    mk("p", "defnot", n.t),
    mk("p", "rsub", tarih(n.ts)),
    dugmeler(
      ["Sûrede aç", `${ref(s, a)}, sûrede aç`, () => sureAc(s, a)],
      ["Düzenle", `${ref(s, a)} notunu düzenle`, () => notSheet(s, a)],
    ),
  );
  return d;
}
