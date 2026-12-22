import { S, save } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { act, foot, grp } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toast } from "../../ui/feedback.js";
import { dilim, puan } from "../../core/usage.ts";
import type { Dilim } from "../../core/usage.ts";
import { goTab } from "../../app/navigation.js";
import { openCat } from "../library/library.js";
import { sureAc } from "../quran/reader.ts";
import { ibadetSifirla } from "../worship/worship.ts";

/* Ana Sayfa'daki dört kısayol: kişi seçmediyse saate ve kullanıma göre dizilir */
interface Kisayol {
  id: string;
  im: string;
  ad: string;
  ac: () => void;
  /** Kullanım kaydı yokken hangi saatte ne kadar öne çıksın */
  on?: Partial<Record<Dilim, number>>;
  var?: () => boolean;
}
const EN_COK = 4;
const kat = (id: string, im: string, ad: string, on?: Kisayol["on"], v?: () => boolean): Kisayol => ({
  id,
  im,
  ad,
  ac: () => openCat(id),
  on,
  var: v,
});
const her = (n: number) => ({ sabah: n, gunduz: n, aksam: n, gece: n });
const LISTE = (): Kisayol[] => [
  {
    id: "kuran",
    im: "📖",
    ad: S.kSon ? `Kur’an’a devam ${S.kSon.s}:${S.kSon.a}` : "Kur’an oku",
    ac: () => (S.kSon ? sureAc(S.kSon.s, S.kSon.a) : goTab("quran")),
    on: her(3),
  },
  kat("k:sabah", "🌅", "Sabah zikirleri", { sabah: 5 }),
  kat("k:aksam", "🌙", "Akşam zikirleri", { aksam: 5, gece: 5 }),
  kat("k:namaz", "🕌", "Namaz sonrası", { sabah: 1, gunduz: 4, aksam: 2, gece: 1 }),
  kat("k:gunluk", "📿", "Günlük zikirler", { sabah: 2, gunduz: 3, aksam: 2, gece: 2 }),
  kat("fav", "⭐", "Favoriler", her(1)),
  kat("q:yer", "🔖", "Yer imleri", her(1), () => S.kYer.length > 0),
  kat("q:defter", "📝", "Okuma defterim", her(1), () => Object.keys(S.kNot).length > 0),
  kat("q:fav", "💛", "Favori âyetler"),
  kat("k:kor", "🛡️", "Korunma duaları"),
  kat("k:huzur", "🕊️", "Huzur ve sıkıntı"),
  kat("k:peygamber", "🤲", "Peygamber duaları"),
  kat("sifa", "🌿", "Şifa âyetleri"),
  kat("d:soru", "❓", "Günün sorusu"),
  kat("d:gunluk", "📔", "Günlüğüm"),
  kat("d:hafta", "🗓️", "Haftalık değerlendirme"),
  kat("gunler", "🌙", "Dini günler"),
  { id: "prayer", im: "🧭", ad: "Vakitler ve kıble", ac: () => goTab("prayer") },
  { id: "stats", im: "📊", ad: "İstatistikler", ac: () => goTab("stats") },
  {
    id: "ibadet",
    im: "✅",
    ad: "İbadet takibi",
    ac: () => {
      ibadetSifirla();
      openCat("ibadet");
    },
  },
];

export function hizliListe(d: Dilim = dilim()): Kisayol[] {
  const L = LISTE();
  if (S.hizS.length) return (S.hizS as string[]).flatMap((id) => L.find((x) => x.id === id) || []).slice(0, EN_COK);
  const p = (x: Kisayol) => puan(x.id, d) + (x.on?.[d] || 0),
    sec = L.filter((x) => (!x.var || x.var()) && p(x) > 0)
      .sort((a, b) => p(b) - p(a))
      .slice(0, EN_COK);
  // Yerleri oynamasın diye seçilenler hep aynı sırayla dizilir
  return L.filter((x) => sec.includes(x));
}

export function hizliErisim(yenile: () => void): HTMLElement {
  const d = mk("section", "hizli"),
    ust = mk("div", "hizust"),
    duz = mk("button", "ano", "Düzenle"),
    g = mk("div", "hizg");
  d.setAttribute("aria-label", "Hızlı erişim");
  duz.setAttribute("aria-label", "Hızlı erişimi düzenle");
  duz.onclick = () => duzenle(yenile);
  ust.append(mk("div", "sec", "Hızlı erişim"), duz);
  hizliListe().forEach((x) => {
    const b = mk("button", "hizb"),
      im = mk("span", "hizi", x.im);
    im.setAttribute("aria-hidden", "true");
    b.append(im, mk("span", "", x.ad));
    b.onclick = x.ac;
    g.append(b);
  });
  d.append(ust, g);
  return d;
}

function duzenle(yenile: () => void): void {
  let sec: string[] = [...S.hizS];
  const yaz = () => {
    S.hizS = sec;
    save();
    yenile();
  };
  sheet("Hızlı erişim", (a: HTMLElement) => {
    const oto = act("", () => {
        sec = [];
        yaz();
        ciz();
      }),
      satir = LISTE().map((x) => {
        const b = act("", () => {
          if (sec.includes(x.id)) sec = sec.filter((i) => i !== x.id);
          else if (sec.length >= EN_COK) return toast(`En fazla ${EN_COK} kısayol seçilebilir`);
          else sec = [...sec, x.id];
          yaz();
          ciz();
        });
        return { b, x };
      });
    const isaret = (b: HTMLElement, ad: string, v: boolean) => {
      (b.firstChild as HTMLElement).textContent = (v ? "✓ " : "") + ad;
      (b.firstChild as HTMLElement).style.color = v ? "var(--tint)" : "var(--ink)";
      b.setAttribute("aria-label", ad);
      b.setAttribute("aria-pressed", String(v));
    };
    const ciz = () => {
      isaret(oto, "Otomatik (saate ve kullanımına göre)", !sec.length);
      satir.forEach(({ b, x }) => isaret(b, `${x.im} ${x.ad}`, sec.includes(x.id)));
    };
    ciz();
    const k = mk("button", "full", "Tamam");
    k.onclick = closeSheet;
    a.append(
      grp(oto),
      mk("div", "sec", "Ya da en fazla dört tane seç"),
      grp(...satir.map((s) => s.b)),
      foot("Hangi ekranları açtığın yalnızca bu sıralama için, bu cihazda sayılır. Ayarlar’dan gizleyebilirsin."),
      k,
    );
  });
}
