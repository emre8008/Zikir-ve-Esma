import { mk } from "../../ui/dom.js";
import { goTab } from "../../app/navigation.js";

/** "Kendim" sekmesinin iki yüzü: Kendini Tanı ve Düşün */
export function kendimSekme(acik: "self" | "think"): HTMLElement {
  const g = mk("div", "seg"),
    L: [string, string][] = [
      ["self", "Kendini Tanı"],
      ["think", "Düşün"],
    ];
  g.setAttribute("role", "group");
  g.setAttribute("aria-label", "Kendim");
  g.style.setProperty("--n", "2");
  g.style.setProperty("--i", acik === "self" ? "0" : "1");
  L.forEach(([k, ad]) => {
    const b = mk("button", k === acik ? "on" : "", ad);
    b.setAttribute("aria-pressed", String(k === acik));
    b.onclick = () => goTab(k);
    g.append(b);
  });
  return g;
}
