import { $ } from "../core/state.js";
import { mk } from "./dom.js";

/* Panel açıkken arkadaki ekranlar odak ve ekran okuyucuya kapalıdır; kapanınca odak eski yerine döner */
const ARKA = ["tabs", "tabbar", "p-read", "focus", "onb"];
let odak = null;
export function sheet(title, build) {
  if (!$("asheet").classList.contains("on")) odak = document.activeElement;
  const a = $("asheet");
  a.innerHTML = "";
  a.append(mk("div", "grab"));
  a.setAttribute("aria-label", title || "Seçenekler");
  if (title) a.append(mk("h3", "", title));
  build(a);
  $("scrim").classList.add("on");
  a.classList.add("on");
  ARKA.forEach((i) => ($(i).inert = true));
  a.focus({ preventScroll: true });
}
export function closeSheet() {
  if (!$("asheet").classList.contains("on")) return;
  ARKA.forEach((i) => ($(i).inert = false));
  if (odak && odak.isConnected) odak.focus({ preventScroll: true });
  odak = null;
  $("scrim").classList.remove("on");
  $("asheet").classList.remove("on");
}
export function scrollWatch(sc) {
  const par = sc.parentElement;
  let last = 0;
  sc.addEventListener(
    "scroll",
    () => {
      const t = sc.scrollTop;
      par.classList.toggle("scrolled", t > 36);
      const bar = $("tabbar");
      if (t > last + 8 && t > 80) bar.classList.add("compact");
      else if (t < last - 8 || t < 40) bar.classList.remove("compact");
      last = t;
    },
    { passive: true },
  );
}

export function initSheet() {
  $("scrim").onclick = closeSheet;
  ["today", "self", "think", "lib", "quran", "prayer", "more", "stats", "set", "catb", "subb"].forEach((i) =>
    scrollWatch($(i)),
  );
}
