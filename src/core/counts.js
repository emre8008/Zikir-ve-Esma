import { I } from "../content/library.js";
import { S } from "./state.js";
import { kaydet } from "./history.ts";

/** Serbest sayacın istatistiklerdeki kodu */
export const SERBEST = "serbest";
/** @param {string} id @returns {string} */
export const adOf = (id) => (id === SERBEST ? "Serbest sayaç" : (get(id)?.t || "").split("\n")[0]);

export const get = (id) => I.find((x) => x.id === id);
export const cur = () => get(S.sel);
export const target = (x) => (S.tg[x.id] !== undefined ? S.tg[x.id] : x.n);
export const todayTotal = () => Object.values(S.today).reduce((a, b) => a + b, 0);
export function setCount(id, v) {
  const o = S.today[id] || 0;
  v = Math.max(0, Math.floor(+v || 0));
  S.today[id] = v;
  S.all[id] = Math.max(0, (S.all[id] || 0) + (v - o));
  S.hist[S.day] = todayTotal();
  const L = (S.log[S.day] = S.log[S.day] || {});
  if (v) L[id] = v;
  else delete L[id];
  const x = get(id),
    T = x ? target(x) : 0;
  kaydet(id, v - o, !!T && v >= T && (v < o || o < T));
}
