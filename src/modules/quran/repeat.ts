import { S, save } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { act, foot, grp } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { toast } from "../../ui/feedback.js";
import { sure } from "./text.ts";
import { anlam } from "./reader.ts";
import { renderQuran } from "./quran.ts";

/* Âyet tekrarı: seçilen âyetleri istenen sayıda okumak. Tek kayıt tutulur; hatim ilerlemesini değiştirmez. */
interface Tekrar {
  s: number;
  /** ilk ve son âyet */
  a: number;
  b: number;
  /** okunan ve hedef sayı */
  n: number;
  h: number;
}
const HEDEF = [3, 7, 11, 21, 40];
const EN_COK = 10;
let gizli = false;
export const tekrar = (): Tekrar | null => S.kTek as Tekrar | null;
export const tekrarAdi = (t: Tekrar): string => `${sure(t.s).ad} ${t.s}:${t.a}${t.b > t.a ? "-" + t.b : ""}`;
const yaz = (t: Tekrar | null): void => {
  (S as { kTek: Tekrar | null }).kTek = t;
  save();
};
/** Yeni tekrar ya da aynı âyetteki yarım kalanı sürdürme */
export function tekrarBaslat(s: number, a: number): void {
  const t = tekrar();
  if (!(t && t.s === s && t.a === a)) yaz({ s, a, b: a, n: 0, h: 7 });
  tekrarSheet();
}
export function tekrarSheet(): void {
  const t = tekrar();
  if (!t || !sure(t.s)?.ayet[t.b - 1]) return;
  const s = sure(t.s);
  sheet("Tekrar · " + tekrarAdi(t), (p: HTMLElement) => {
    const m = mk("div", "kitap tekm");
    for (let i = t.a; i <= t.b; i++) {
      const d = mk("article", "ayet"),
        [ok, an] = s.ayet[i - 1];
      d.append(mk("p", "kok", `${i}. ${ok}`), anlam(an));
      m.append(d);
    }
    m.hidden = gizli;
    const b = mk("button", "full tekb"),
      dur = mk("p", "sr");
    dur.setAttribute("role", "status");
    const say = (): void => {
      b.textContent = t.n >= t.h ? `✓ ${t.n} / ${t.h} · bir daha okudum` : `Okudum · ${t.n} / ${t.h}`;
    };
    say();
    b.onclick = () => {
      t.n = Math.min(9999, t.n + 1);
      yaz(t);
      say();
      dur.textContent = `${t.n} / ${t.h}`;
      if (t.n === t.h) toast("Tekrar tamamlandı ✓");
    };
    const g = mk("div", "gunsec khed");
    HEDEF.forEach((h) => {
      const x = mk("button", t.h === h ? "on" : "", h + "×");
      x.setAttribute("aria-label", h + "× tekrar");
      x.setAttribute("aria-pressed", String(t.h === h));
      x.onclick = () => {
        t.h = h;
        yaz(t);
        tekrarSheet();
      };
      g.append(x);
    });
    const giz = act(gizli ? "Metni göster" : "Metni gizle, ezberden oku", () => {
      gizli = !gizli;
      m.hidden = gizli;
      (giz.firstChild as HTMLElement).textContent = gizli ? "Metni göster" : "Metni gizle, ezberden oku";
    });
    const degis = (ad: string, f: () => void): HTMLElement =>
      act(ad, () => {
        f();
        yaz(t);
        tekrarSheet();
      });
    const L = [giz];
    if (t.b < s.ayet.length && t.b - t.a + 1 < EN_COK) L.push(degis(`${t.b + 1}. âyeti de ekle`, () => t.b++));
    if (t.b > t.a) L.push(degis(`${t.b}. âyeti çıkar`, () => t.b--));
    if (t.n)
      L.push(
        degis("Sayıyı sıfırla", () => {
          t.n = 0;
        }),
      );
    L.push(
      act("Tekrarı bitir ve kaldır", () => {
        yaz(null);
        closeSheet();
        renderQuran();
      }),
    );
    const k = mk("button", "full", "Kapat");
    k.onclick = () => {
      closeSheet();
      renderQuran();
    };
    p.append(m, b, dur, mk("div", "sec", "Kaç kez"), g, grp(...L));
    p.append(foot("Kaldığın sayı saklanır. Tekrar, hatim ilerlemeni değiştirmez."), k);
  });
}
