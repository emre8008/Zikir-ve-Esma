import { I } from "../../content/library.js";
import { S, day, save } from "../../core/state.js";
import { get, target } from "../../core/counts.js";
import { first, mk } from "../../ui/dom.js";
import { act, foot, grp, lnk, secT } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { siraPenceresi } from "../../ui/order.ts";
import { toast } from "../../ui/feedback.js";
import { refresh } from "../../app/navigation.js";
import { isDone, newFolderSheet, nz, openCat } from "../library/library.js";
import { openItem } from "./reader.js";

/* Zikir seansı: bir klasördeki zikirleri kişinin sırasıyla okumak ve bırakılan yerden sürdürmek */
interface Klasor {
  id: string;
  name: string;
  items: string[];
}
type Zikir = { id: string; t: string; n: number };
const zikirler = (f: Klasor): Zikir[] => f.items.map((i) => get(i)).filter(Boolean) as Zikir[];
const klasor = (id: string): Klasor | undefined => (S.folders as Klasor[]).find((f) => f.id === id);
/** Hedefsiz zikir, bugün en az bir kez okunduysa tamam sayılır */
const tamam = (x: Zikir): boolean => (target(x) ? isDone(x) : ((S.today as Record<string, number>)[x.id] || 0) > 0);

/** Okuyucuda zikir değiştikçe kalınan yer yazılır */
export function seansYeri(id: string): void {
  if (S.seans && klasor(S.seans.f)?.items.includes(id)) S.seans = { f: S.seans.f, i: id, g: day() };
}
export function seansAc(fid: string, id: string): void {
  const f = klasor(fid);
  if (!f) return;
  S.seans = { f: fid, i: id, g: day() };
  openItem(
    id,
    zikirler(f).map((x) => x.id),
    "seans",
  );
}
/** Klasör sayfasının üstü: ilerleme, başlat/devam et, sıralama */
export function seansBasi(fid: string): HTMLElement[] {
  const f = klasor(fid) as Klasor,
    L = zikirler(f),
    n = L.filter(tamam).length,
    s = S.seans && S.seans.f === fid ? L.find((x) => x.id === S.seans?.i) : undefined,
    // Bugün bir şey okunmadıysa ve önceki seans ortada kaldıysa oradan sürdürmek de önerilir
    dunku =
      s && S.seans?.g !== day() && !L.some((x) => ((S.today as Record<string, number>)[x.id] || 0) > 0) && s !== L[0],
    hedef = (n < L.length && s && S.seans?.g === day() && !tamam(s) ? s : L.find((x) => !tamam(x))) || L[0],
    b = mk("button", "btn", n && n < L.length ? "Devam et" : n ? "Baştan aç" : "Sırayla başlat"),
    out: HTMLElement[] = [
      mk(
        "p",
        "cap seansd",
        n === L.length
          ? `${n} / ${L.length} tamamlandı ✓`
          : `${n} / ${L.length} tamamlandı · sıradaki: ${first(hedef.t).slice(0, 60)}`,
      ),
    ];
  b.onclick = () => seansAc(fid, hedef.id);
  if (dunku && s) {
    const d = mk("button", "btn", "Kaldığın yerden: " + first(s.t).slice(0, 40));
    d.onclick = () => seansAc(fid, s.id);
    b.textContent = "Baştan başlat";
    b.classList.add("ghost");
    out.push(d);
  }
  out.push(b);
  return out;
}
export function seansDuzenle(fid: string): HTMLElement {
  return grp(
    act("＋ Zikir ekle…", () => ekleSheet(fid)),
    ...((klasor(fid)?.items.length || 0) > 1 ? [act("↕ Sırayı değiştir…", () => siraSheet(fid))] : []),
  );
}
function siraSheet(fid: string): void {
  const f = klasor(fid);
  if (!f) return;
  siraPenceresi(
    () => zikirler(f).map((x) => ({ id: x.id, ad: first(x.t).slice(0, 60) })),
    (s) => {
      f.items = s;
      save();
    },
    refresh,
  );
}
function ekleSheet(fid: string): void {
  const f = klasor(fid);
  if (!f) return;
  sheet("Zikir ekle", (a: HTMLElement) => {
    const i = mk("input") as HTMLInputElement,
      g = mk("div"),
      k = mk("button", "full", "Tamam");
    i.type = "search";
    i.placeholder = "Zikir ara";
    i.setAttribute("aria-label", "Zikir ara");
    const ciz = () => {
      const q = nz(i.value.trim()),
        L = (I as (Zikir & { m: string })[])
          .filter((x) => (q ? nz(x.t + " " + x.m).includes(q) : S.fav[x.id as never] || x.n > 0))
          .slice(0, 40);
      g.replaceChildren(
        L.length
          ? grp(
              ...L.map((x) => {
                const ad = first(x.t).slice(0, 80),
                  v = f.items.includes(x.id),
                  b = act((v ? "✓ " : "") + ad, () => {
                    f.items = f.items.includes(x.id) ? f.items.filter((y) => y !== x.id) : [...f.items, x.id];
                    save();
                    const s = f.items.includes(x.id);
                    (b.firstChild as HTMLElement).textContent = (s ? "✓ " : "") + ad;
                    b.setAttribute("aria-pressed", String(s));
                  });
                b.setAttribute("aria-label", ad);
                b.setAttribute("aria-pressed", String(v));
                return b;
              }),
            )
          : foot("Sonuç bulunamadı"),
      );
    };
    i.oninput = ciz;
    ciz();
    k.onclick = () => {
      closeSheet();
      refresh();
    };
    a.append(i, foot("Dokunduğun zikir seansın sonuna eklenir."), g, k);
  });
}
/** Zikir sekmesindeki bölüm */
export function seanslar(): HTMLElement[] {
  const L = S.folders as Klasor[];
  return [
    secT("Zikir seanslarım"),
    grp(
      ...L.map((f) => {
        const z = zikirler(f),
          n = z.filter(tamam).length;
        return lnk("▶️ " + f.name, z.length ? `${z.length} zikir · bugün ${n} tamam` : "Boş; zikir ekle", () =>
          openCat("f:" + f.id),
        );
      }),
      act("＋ Yeni seans", () =>
        newFolderSheet((f: Klasor) => {
          toast("Şimdi zikirlerini ekle");
          openCat("f:" + f.id);
        }),
      ),
    ),
    foot("Birkaç zikri kendi sırana diz; bıraktığın yerden sürdür."),
  ];
}
