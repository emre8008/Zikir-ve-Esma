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
  more: '<circle cx="5.500" cy="12" r="1.300" fill="currentColor"/><circle cx="12" cy="12" r="1.300" fill="currentColor"/><circle cx="18.500" cy="12" r="1.300" fill="currentColor"/>',
};
export const TABS = [
  ["today", "Ana Sayfa"],
  ["lib", "Zikir"],
  ["quran", "Kur’an"],
  ["prayer", "Namaz"],
  ["more", "Daha Fazla"],
];
/* Alt menüde düğmesi olmayan ekranlar ve ait oldukları sekme */
export const PARENT = { count: "lib", stats: "more", set: "more" };
export const isPage = (k) => Object.hasOwn(PARENT, k) || TABS.some((t) => t[0] === k);
export const tabTitle = (k) => (TABS.find((t) => t[0] === k) || ["", ""])[1];
export const VER = "4.1.0-a10";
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
