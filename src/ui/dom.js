import { $, S } from "../core/state.js";

export function live(t) {
  const e = $("live");
  if (e) e.textContent = t;
}
export const mk = (t, c, x) => {
  const e = document.createElement(t);
  if (c) {
    e.className = c;
    if (/(^|\s)(rtt|rsub|ok|an|ft|t|m)(\s|$)/.test(c)) e.dir = "auto";
  }
  if (x !== undefined) e.textContent = x;
  return e;
};
export const first = (s) => s.split("\n")[0];
export const CHEV =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
export const RING =
  '<svg viewBox="0 0 100 100"><circle class="rt" cx="50" cy="50" r="46"/><circle class="rg" cx="50" cy="50" r="46" stroke-dasharray="289" stroke-dashoffset="289"/></svg>';
export const setRing = (el, p) => {
  el.querySelector(".rg").style.strokeDashoffset = 289 * (1 - Math.max(0, Math.min(1, p)));
};
export const ICONS = {
  today: '<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.500v-6h5v6"/>',
  lib: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>',
  quran:
    '<path d="M12 6.500C10 5 7 4.500 3.500 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500z"/><path d="M12 6.500V20"/>',
  prayer: '<path d="M4 20v-7a8 8 0 0 1 16 0v7z"/><path d="M12 5V2.500M9.500 20v-4a2.500 2.500 0 0 1 5 0v4"/>',
  self: '<path d="M12 20S4 15 4 9.500A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 20 9.500C20 15 12 20 12 20z"/>',
  think:
    '<path d="M9.500 18.500h5M10.500 21h3"/><path d="M8.800 15.500C7.200 14.400 6 12.600 6 10.200a6 6 0 0 1 12 0c0 2.400-1.200 4.200-2.800 5.300z"/>',
  more: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/>',
};
export const TABS = [
  ["today", "Ana Sayfa"],
  ["self", "Kendini Tanı"],
  ["think", "Düşün"],
  ["lib", "Zikir"],
  ["more", "Profil"],
];
/* Alt menüde düğmesi olmayan ekranlar ve ait oldukları sekme */
export const PARENT = { count: "lib", quran: "lib", prayer: "lib", stats: "more", set: "more" };
export const isPage = (k) => Object.hasOwn(PARENT, k) || TABS.some((t) => t[0] === k);
const ALT = { quran: "Kur’an", prayer: "Namaz", count: "Sayaç", stats: "İstatistik", set: "Ayarlar" };
export const tabTitle = (k) => ALT[k] || (TABS.find((t) => t[0] === k) || ["", ""])[1];
/** Uygulamanın kalbi: logo, açılış ve başlıkta aynı çizim (public/icon.svg ile aynı yol) */
export const KALP =
  '<svg class="kalp" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 84C50 84 15 63 15 38.500 15 27 24 18.500 34 18.500 41 18.500 47 22.500 50 29 53 22.500 59 18.500 66 18.500 76 18.500 85 27 85 38.500 85 63 50 84 50 84z"/></svg>';
export const VER = "5.0.0-b1";
export let WEL = false,
  HID = 0;
export let RES = true;
export const NL = () => (S.arnum ? "ar-EG" : "tr");
export let RT = null;
export let TAB = "today",
  CTX = [],
  CATV = null,
  q = "",
  flt = "all";
export function assignWEL(v) {
  return (WEL = v);
}
export function assignHID(v) {
  return (HID = v);
}
export function assignRES(v) {
  return (RES = v);
}
export function assignRT(v) {
  return (RT = v);
}
export function assignTAB(v) {
  return (TAB = v);
}
export function assignCTX(v) {
  return (CTX = v);
}
export function assignCATV(v) {
  return (CATV = v);
}
export function assignq(v) {
  return (q = v);
}
export function assignflt(v) {
  return (flt = v);
}
