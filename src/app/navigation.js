import { neyGuncelle } from "../services/ney.ts";
import { kullan } from "../core/usage.ts";
import { simdikiSoz } from "../core/soz-sirasi.ts";
import { $, S } from "../core/state.js";
import { CATV, ICONS, TAB, PARENT, TABS, assignTAB, isPage, mk } from "../ui/dom.js";
import { ui } from "../ui/feedback.js";
import { renderToday } from "../modules/home/home.js";
import { closeCat, renderCat, renderLib } from "../modules/library/library.js";
import { renderCount } from "../modules/zikir/free-counter.js";
import { renderStatsTab } from "../modules/library/favorites.js";
import { renderMore } from "../modules/more/more.ts";
import { renderPrayer } from "../modules/prayer/prayer.ts";
import { renderSelf } from "../modules/self/topics.ts";
import { renderThink } from "../modules/self/think.ts";
import { renderQuran } from "../modules/quran/quran.ts";
import { SUB, closeSub, renderSet, renderSub } from "../modules/settings/settings.js";

/* tabs */
export function buildBar() {
  const b = $("tabbar");
  if (!b.firstChild) {
    b.append(mk("i", "lens"));
    TABS.forEach(([k, t]) => {
      const e = document.createElement("button");
      e.dataset.k = k;
      e.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[k] + "</svg>" + t;
      e.onclick = () => {
        ui("tab");
        closeCat(true);
        goTab(k);
      };
      b.append(e);
    });
  }
  [...b.querySelectorAll("button")].forEach((e) => {
    const on = e.dataset.k === (PARENT[TAB] || TAB);
    e.classList.toggle("on", on);
    if (on) e.setAttribute("aria-current", "page");
    else e.removeAttribute("aria-current");
  });
  moveLens();
}
export function moveLens() {
  const b = $("tabbar"),
    a = b.querySelector("button.on"),
    l = b.querySelector(".lens");
  if (!a || !l) return;
  l.style.width = a.offsetWidth + "px";
  l.style.transform = "translateX(" + a.offsetLeft + "px)";
  l.classList.remove("ooze");
  void l.offsetWidth;
  l.classList.add("ooze");
}
export function goTab(k) {
  if (!isPage(k)) k = "today";
  // Ana Sayfa’ya bir süre sonra dönünce yeni bir söz gelir
  if (k === "today" && TAB !== "today") simdikiSoz(120_000);
  assignTAB(k);
  if (k === "prayer" || k === "stats") kullan(k);
  S.lastTab = k;
  closeSub();
  document.querySelectorAll(".tab").forEach((e) => e.classList.toggle("on", e.id === "t-" + k));
  if (k !== "lib") closeCat(true);
  buildBar();
  refresh();
}
export function refresh() {
  void neyGuncelle();
  ({
    today: renderToday,
    self: renderSelf,
    think: renderThink,
    lib: renderLib,
    quran: renderQuran,
    prayer: renderPrayer,
    more: renderMore,
    count: renderCount,
    stats: renderStatsTab,
    set: renderSet,
  })[TAB]();
  if (CATV) renderCat();
  if (SUB) renderSub();
}

export function initNavigation() {
  addEventListener("resize", moveLens);
  document.querySelectorAll("[data-ust]").forEach((b) => (b.onclick = () => goTab(PARENT[TAB])));
}
