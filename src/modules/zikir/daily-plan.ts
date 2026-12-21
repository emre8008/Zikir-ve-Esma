import { S, day, save } from "../../core/state.js";
import { get } from "../../core/counts.js";
import { mk } from "../../ui/dom.js";
import { grp, srow } from "../../ui/controls.js";
import { isDone } from "../library/library.js";
import { openItem } from "./reader.js";

interface Klasor {
  id: string;
  name: string;
  items: string[];
  /** program günleri; pazartesi = 0 … pazar = 6 */
  p?: number[];
}
const GUNLER = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];
const UZUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const HEPSI = [0, 1, 2, 3, 4, 5, 6];
const bugun = () => (new Date(day() + "T00:00:00").getDay() + 6) % 7;

/** Klasör sayfasındaki "günlük program" ayarı */
export function programAyari(f: Klasor, yenile: () => void): HTMLElement {
  const acik = !!f.p?.length,
    sw = mk("button", "sw" + (acik ? " on" : ""));
  sw.onclick = () => {
    if (acik) delete f.p;
    else f.p = [...HEPSI];
    save();
    yenile();
  };
  const g = grp(srow("Günlük programıma ekle", sw, "Seçtiğin günlerde ana sayfada görünür"));
  g.classList.add("program");
  if (acik) {
    const r = mk("div", "row gunsec");
    GUNLER.forEach((ad, i) => {
      const on = f.p!.includes(i),
        b = mk("button", on ? "on" : "", ad);
      b.setAttribute("aria-label", UZUN[i]);
      b.setAttribute("aria-pressed", String(on));
      b.onclick = () => {
        const p = on ? f.p!.filter((x) => x !== i) : [...f.p!, i].sort();
        if (p.length) f.p = p;
        else delete f.p;
        save();
        yenile();
      };
      r.append(b);
    });
    g.append(r);
  }
  return g;
}

/** Bugünün program kartları; program yoksa null */
export function programKartlari(): HTMLElement | null {
  const L = (S.folders as Klasor[])
    .filter((f) => f.p?.includes(bugun()))
    .map((f) => ({ f, x: f.items.map(get).filter((x) => !!x) }))
    .filter(({ x }) => x.length);
  if (!L.length) return null;
  const g = mk("div", "rgrid");
  L.forEach(({ f, x }) => {
    const d = x.filter(isDone).length,
      b = mk("button", "rcard"),
      pb = mk("i", "rpb");
    pb.style.width = (d / x.length) * 100 + "%";
    b.append(mk("div", "ri", "🗓️"), mk("div", "rn", f.name), mk("div", "rs", d + " / " + x.length + " tamam"), pb);
    b.onclick = () =>
      openItem(
        (x.find((y) => !isDone(y)) || x[0]).id,
        x.map((y) => y.id),
        "fav",
      );
    g.append(b);
  });
  return g;
}
