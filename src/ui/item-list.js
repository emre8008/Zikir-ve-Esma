import { CATS, META } from "../content/library.js";
import { S, dk } from "../core/state.js";
import { target } from "../core/counts.js";
import { CHEV, first, mk } from "./dom.js";
import { chipBg } from "./theme.js";
import { openItem } from "../modules/zikir/reader.js";

/* lists */
export function itemRow(x, ctx, showCat, idx, sub) {
  const T = target(x),
    n = S.today[x.id] || 0,
    b = mk("button", "row"),
    m = mk("div", "rm"),
    done = T && n >= T;
  m.append(
    mk("div", "rtt serif", first(x.t)),
    mk("div", "rsub", sub || (showCat ? CATS[x.c] + " · " : "") + first(x.m)),
  );
  const r = mk("div", "rr");
  if (S.fav[x.id]) r.append(mk("span", "v", "★"));
  r.append(
    mk("span", "pill" + (done ? " ok" : ""), done ? "✓ " + T : T ? (n ? n + "/" + T : T + "×") : n ? n + " ∞" : "∞"),
  );
  r.insertAdjacentHTML("beforeend", CHEV);
  if (idx !== undefined) {
    const nb = mk("div", "num", idx + 1);
    nb.style.cssText = "background:" + chipBg(META[x.c][1]) + ";color:#fff";
    b.append(nb);
  }
  b.append(m, r);
  if (T && n) {
    const p = mk("i", "rp");
    p.style.width = "calc(" + Math.min(100, (n / T) * 100) + "% - 14px)";
    b.append(p);
  }
  b.onclick = () => openItem(x.id, ctx);
  return b;
}
export function group(items, showCat, idx) {
  const g = mk("div", "group"),
    ctx = items.map((x) => x.id);
  items.forEach((x, i) => g.append(itemRow(x, ctx, showCat, idx ? i : undefined)));
  return g;
}
/* Today */
export function streak() {
  let n = 0;
  const d = new Date();
  if (!(S.hist[dk(d)] > 0)) d.setDate(d.getDate() - 1);
  while (S.hist[dk(d)] > 0) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
