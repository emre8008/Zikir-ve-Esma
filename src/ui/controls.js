import { S, save } from "../core/state.js";
import { CHEV, mk } from "./dom.js";
import { applyGlass, applyTheme } from "./theme.js";
import { pvUpdate } from "../modules/settings/settings.js";

/* Settings */
export function extLink(l, sub, href) {
  const a = mk("a", "row");
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener";
  const m = mk("div", "rm");
  m.append(mk("div", "", l), mk("div", "rsub", sub));
  a.append(m);
  const r = mk("div", "rr");
  r.insertAdjacentHTML("beforeend", CHEV);
  a.append(r);
  return a;
}
export function srow(label, right, sub) {
  const r = mk("div", "row");
  const m = mk("div", "rm");
  m.append(mk("div", "", label));
  if (sub) m.append(mk("div", "rsub", sub));
  r.append(m);
  if (right) {
    r.append(right);
    if (right.classList && right.classList.contains("sw")) {
      const up = () => right.setAttribute("aria-checked", String(right.classList.contains("on")));
      right.setAttribute("role", "switch");
      right.setAttribute("aria-label", label);
      up();
      right.addEventListener("click", up);
      r.style.cursor = "pointer";
      r.onclick = (ev) => {
        if (!ev.target.closest(".sw")) right.click();
      };
    }
  }
  return r;
}
export function swc(key, after) {
  const sw = mk("button", "sw" + (S[key] ? " on" : ""));
  sw.setAttribute("role", "switch");
  sw.onclick = () => {
    S[key] = !S[key];
    sw.classList.toggle("on", S[key]);
    save();
    if (after) after();
  };
  return sw;
}
export function segc(opts, key, after) {
  const g = mk("div", "seg");
  g.style.setProperty("--n", opts.length);
  g.style.setProperty(
    "--i",
    Math.max(
      0,
      opts.findIndex((o) => o[0] === S[key]),
    ),
  );
  opts.forEach(([k, t], i) => {
    const b = mk("button", S[key] === k ? "on" : "", t);
    b.onclick = () => {
      S[key] = k;
      save();
      g.style.setProperty("--i", i);
      [...g.children].forEach((c) => c.classList.toggle("on", c === b));
      if (after) after();
    };
    g.append(b);
  });
  return g;
}
export function segRow(label, opts, key, after) {
  const r = mk("div", "row");
  r.style.display = "block";
  const sg = segc(opts, key, after);
  sg.style.marginTop = "8px";
  r.append(mk("div", "", label), sg);
  return r;
}
export function slr(label, key, min, max, after, fmt) {
  const r = mk("div", "row");
  r.style.display = "block";
  const hd = mk("div");
  hd.style.cssText = "display:flex;justify-content:space-between";
  const v = mk("span", "rsub", fmt ? fmt(S[key]) : S[key]);
  hd.append(mk("span", "", label), v);
  const i = mk("input");
  i.type = "range";
  i.min = min;
  i.max = max;
  i.value = S[key];
  i.setAttribute("aria-label", label);
  if (fmt) i.setAttribute("aria-valuetext", fmt(S[key]));
  i.oninput = () => {
    S[key] = +i.value;
    v.textContent = fmt ? fmt(S[key]) : S[key];
    if (fmt) i.setAttribute("aria-valuetext", fmt(S[key]));
    save();
    if (after) after();
  };
  r.append(hd, i);
  return r;
}
export function slr2(label, obj, prop, min, max) {
  const r = mk("div", "row");
  r.style.display = "block";
  const hd = mk("div");
  hd.style.cssText = "display:flex;justify-content:space-between";
  const v = mk("span", "rsub", obj[prop]);
  hd.append(mk("span", "", label), v);
  const i = mk("input");
  i.type = "range";
  i.min = min;
  i.max = max;
  i.value = obj[prop];
  i.setAttribute("aria-label", label);
  i.oninput = () => {
    obj[prop] = +i.value;
    v.textContent = obj[prop];
    save();
    applyTheme();
    applyGlass();
    pvUpdate();
  };
  r.append(hd, i);
  return r;
}
/** Listeler sade dursun: satır başındaki simge gösterilmez */
export const sade = (t) => t.replace(/^(?:\p{Extended_Pictographic}\uFE0F?\u200D?)+\s+/u, "");
/** Dokununca açılan bölüm */
export function acilir(baslik, icerik, acik, degisti) {
  const d = mk("details", "acilir"),
    s = mk("summary", "", baslik);
  d.open = !!acik;
  d.append(s, ...icerik);
  if (degisti) d.addEventListener("toggle", () => degisti(d.open));
  return d;
}
export function lnk(label, sub, fn) {
  const b = mk("button", "row"),
    m = mk("div", "rm");
  m.append(mk("div", "", sade(label)));
  if (sub) m.append(mk("div", "rsub", sub));
  b.append(m);
  const r = mk("div", "rr");
  r.insertAdjacentHTML("beforeend", CHEV);
  b.append(r);
  b.onclick = fn;
  return b;
}
export function act(label, fn, bad) {
  const b = mk("button", "row"),
    m = mk("div", "rm", label);
  m.style.color = bad ? "#ff6b60" : "var(--tint)";
  b.append(m);
  b.onclick = fn;
  return b;
}
export function grp(...rows) {
  const g = mk("div", "group");
  rows.forEach((r) => g.append(r));
  return g;
}
export const secT = (t) => mk("div", "sec", t);
export const foot = (t) => mk("p", "foot", t);
