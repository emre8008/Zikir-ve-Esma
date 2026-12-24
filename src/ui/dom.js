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
  more: '<rect x="4" y="4" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="2"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="2"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="2"/>',
};
export const TABS = [
  ["today", "Ana Sayfa"],
  ["quran", "Kur’an"],
  ["lib", "Zikir"],
  ["self", "Kendim"],
  ["more", "Menü"],
];
/* Alt menüde düğmesi olmayan ekranlar ve ait oldukları sekme */
export const PARENT = { count: "lib", think: "self", prayer: "more", stats: "more", set: "more" };
export const isPage = (k) => Object.hasOwn(PARENT, k) || TABS.some((t) => t[0] === k);
const ALT = { think: "Düşün", prayer: "Namaz", count: "Sayaç", stats: "İstatistik", set: "Ayarlar" };
export const tabTitle = (k) => ALT[k] || (TABS.find((t) => t[0] === k) || ["", ""])[1];
/** Uygulamanın kalbi: logo, açılış ve başlıkta aynı çizim (public/icon.svg ile aynı yol) */
export const KALP =
  '<svg class="kalp" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 70C41 62 21 53 21 33C21 22 28 15 36 15C43 15 48 19 50 26C52 19 57 15 64 15C72 15 79 22 79 33C79 53 59 62 50 70Z"/><path class="ince" d="M50 26C44 28 39 33 39 39C39 46 45 50 51 49C57 48 60 42 57 37C54 33 48 35 48 39C48 42 51 43 53 41M39 39C35 37 31 32 31 26M57 37C63 36 68 31 69 25M50 70C50 62 60 58 66 48"/><path class="dal" d="M50 70C49 78 51 84 48 94M50 82C56 74 64 74 69 76C64 82 57 85 50 82ZM49 87C43 80 36 80 31 83C36 88 43 90 49 87Z"/></svg>';
export const VER = "5.0.0-b12";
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
