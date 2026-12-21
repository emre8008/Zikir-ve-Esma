import { S, dk } from "../../core/state.js";
import { get } from "../../core/counts.js";
import { NL, first, mk } from "../../ui/dom.js";

/* Son 7 gün çubukları ve son 35 gün ısı haritası */
export function appendCharts(h) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d);
  }
  const vals = days.map((d) => S.hist[dk(d)] || 0),
    mx = Math.max(1, ...vals),
    c2 = mk("div", "card");
  c2.append(mk("div", "sec", "Son 7 gün"));
  c2.firstChild.style.margin = "0 0 4px";
  const bars = mk("div", "bars");
  days.forEach((d, i) => {
    const c = mk("div", "bc"),
      b = mk("i", i === 6 ? "td" : "");
    b.style.height = Math.max(6, (vals[i] / mx) * 100) + "%";
    c.append(b, mk("small", "", ["Pz", "Pt", "Sa", "Ça", "Pe", "Cu", "Ct"][d.getDay()]));
    bars.append(c);
  });
  c2.append(bars);
  h.append(c2);
  const c3 = mk("div", "card");
  c3.append(mk("div", "sec", "Son 35 gün"));
  c3.firstChild.style.margin = "0 0 10px";
  const hm = mk("div", "heat"),
    v35 = [];
  for (let i = 34; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    v35.push([d, S.hist[dk(d)] || 0]);
  }
  const m35 = Math.max(1, ...v35.map((v) => v[1]));
  v35.forEach(([d, v]) => {
    const e = mk("i", v ? "on" : "");
    if (v) e.style.opacity = (0.3 + (0.7 * v) / m35).toFixed(2);
    hm.append(e);
  });
  const tot2 = Object.values(S.all).reduce((a, b) => a + b, 0),
    top = Object.entries(S.all)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, n]) => [get(id), n])
      .filter((a) => a[0]);
  c3.append(
    hm,
    mk(
      "div",
      "foot",
      "Toplam " +
        tot2.toLocaleString(NL()) +
        " zikir · " +
        Math.round((S.totalMs || 0) / 60000) +
        " dk · " +
        (S.sessions || 0) +
        " seans" +
        (top.length ? " · en çok: " + top.map(([x, n]) => first(x.t).slice(0, 22) + " (" + n + ")").join(", ") : ""),
    ),
  );
  h.append(c3);
}
