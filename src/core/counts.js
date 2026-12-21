import { I } from "../content/library.js";
import { S } from "./state.js";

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
  const ks = Object.keys(S.log);
  if (ks.length > 200)
    ks.sort()
      .slice(0, ks.length - 180)
      .forEach((k) => delete S.log[k]);
}
