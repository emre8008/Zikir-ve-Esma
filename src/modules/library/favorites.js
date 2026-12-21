import { appendCharts } from "../stats/charts.js";
import { I } from "../../content/library.js";
import { $, S } from "../../core/state.js";
import { CHEV, mk } from "../../ui/dom.js";
import { group } from "../../ui/item-list.js";
import { closeCat, isDone, newFolderSheet, openCat } from "./library.js";
import { SUBS } from "../settings/settings.js";
import { openItem } from "../zikir/reader.js";

/* Favorites */
export function folderSection(h) {
  h.append(mk("div", "sec", "Klasörlerim"));
  const g = mk("div", "group");
  S.folders.forEach((f) => {
    const b = mk("button", "row"),
      ic = mk("div", "ico", "📁");
    ic.style.background = "var(--fill)";
    const m = mk("div", "rm");
    m.append(mk("div", "rtt", f.name));
    const r = mk("div", "rr");
    r.append(mk("span", "v", f.items.length));
    r.insertAdjacentHTML("beforeend", CHEV);
    b.append(ic, m, r);
    b.onclick = () => openCat("f:" + f.id);
    g.append(b);
  });
  const nb = mk("button", "row");
  nb.append(mk("div", "rm", "＋ Yeni klasör"));
  nb.firstChild.style.color = "var(--tint)";
  nb.onclick = () => newFolderSheet();
  g.append(nb);
  h.append(g);
}
export function emptyState(icon, title, msg, label, fn) {
  const e = mk("div", "es");
  e.append(mk("div", "esi", icon), mk("div", "est", title), mk("div", "esm", msg));
  if (label) {
    const b = mk("button", "btn", label);
    b.onclick = fn;
    e.append(b);
  }
  return e;
}
export function renderFavPage() {
  const h = $("catb");
  h.innerHTML = "";
  $("cnt2").textContent = "Favoriler";
  const L = I.filter((x) => S.fav[x.id]),
    bn = mk("div", "cban"),
    tx = mk("div");
  bn.style.setProperty("--c", "#b45309");
  tx.append(mk("div", "cbn", "Favoriler"), mk("div", "cbs", L.length + " favori · " + S.folders.length + " klasör"));
  bn.append(mk("div", "cbi", "⭐"), tx);
  h.append(bn);
  if (!L.length)
    h.append(
      emptyState(
        "☆",
        "Henüz favori yok",
        "Bir zikri açıp sağ üstteki ☆ düğmesine dokunarak favorilerine ekleyebilirsin.",
        "Kütüphaneye git",
        () => closeCat(true),
      ),
    );
  else {
    const sb = mk("button", "btn", "Sırayla başlat");
    sb.style.marginBottom = "14px";
    sb.onclick = () => {
      const f = L.find((x) => !isDone(x)) || L[0];
      openItem(
        f.id,
        L.map((x) => x.id),
        "fav",
      );
    };
    h.append(sb, group(L, true));
  }
  folderSection(h);
}
export function renderStatsTab() {
  const h = $("stats");
  h.innerHTML = "";
  h.append(mk("h1", "lg", "İstatistik"), mk("p", "cap", "Günlük, haftalık ve toplam zikir sayın"));
  appendCharts(h);
  SUBS.stats[1](h);
}
