import { $, ARPX, MEPX, S, TRPX } from "../core/state.js";
import { DARKT, TCOL } from "../modules/settings/settings.js";

export const PALS = {
  zumrut: ["Zümrüt", "#12806c", "#0a4f43", "#04251f", "#d6ba72"],
  parlak: ["Parlak zümrüt", "#1aa58d", "#0d6254", "#073630", "#f3cd70"],
  safir: ["Safir", "#4f8ff7", "#2150b5", "#0d1f5c", "#ffd37a"],
  gul: ["Gül", "#ef6f8f", "#b53a62", "#4a1230", "#ffe3b0"],
  kehribar: ["Kehribar", "#f2a33a", "#b8601a", "#4a230a", "#fff0c2"],
  ametist: ["Ametist", "#9b6cf0", "#5b3aa8", "#231255", "#ffd9a0"],
  okyanus: ["Okyanus", "#19b5d6", "#0b6f93", "#052f4a", "#ffe08a"],
  orman: ["Orman", "#6fbf5a", "#2f7a3a", "#0d3a1c", "#f6e27a"],
  gece: ["Gece", "#3a4a6b", "#1a2338", "#070b14", "#9fd3ff"],
  safak: ["Şafak", "#ff8a6b", "#c2476b", "#3b1a4f", "#ffe6a8"],
  altin: ["Altın", "#f2c14e", "#b07a12", "#4a3004", "#fff3c4"],
  nane: ["Nane", "#5de0c0", "#1a9a82", "#0a4a40", "#fff1a8"],
  buz: ["Buz", "#8fd3ff", "#3b86c9", "#12335e", "#ffffff"],
  mercan: ["Mercan", "#ff8f7a", "#d4524a", "#5a1620", "#ffe6a8"],
  grafit: ["Grafit", "#5d6572", "#2c313b", "#0e1014", "#7ee0c3"],
  bordo: ["Bordo", "#c2455f", "#7d1f3c", "#340a1a", "#ffd9a0"],
  lavanta: ["Lavanta", "#b9a4ff", "#7a63d6", "#2c2160", "#ffe29a"],
  gunes: ["Gün batımı", "#ff9a56", "#d1503f", "#4a1b45", "#ffe3a3"],
};
export const FONTS = {
  serif: 'ui-serif,"New York",Georgia,"Times New Roman",serif',
  sans: '-apple-system,"SF Pro Text",system-ui,sans-serif',
  georgia: 'Georgia,"Times New Roman",serif',
};
export const hsl = (h, s, l) => "hsl(" + h + " " + s + "% " + l + "%)";
export function palRaw(o) {
  o = o || S;
  let k = o.pal;
  if (o.autoPal) {
    const h = new Date().getHours();
    k = h < 5 ? "gece" : h < 9 ? "safak" : h < 17 ? "zumrut" : h < 20 ? "kehribar" : "ametist";
  }
  if (k === "ozel") {
    const c = o.cust;
    return {
      t: hsl(c.h, c.s, c.l + 16),
      m: hsl(c.h, c.s, c.l),
      b: hsl(c.h, Math.round(c.s * 0.9), Math.max(6, c.l - 20)),
      a: S.accentDef || "#f3cd70",
    };
  }
  const p = PALS[k] || PALS.zumrut;
  return { t: p[1], m: p[2], b: p[3], a: p[4] };
}
export const _cv = document.createElement("canvas");
export const _cx = _cv.getContext("2d", { willReadFrequently: true });
export function rgbOf(c) {
  _cx.clearRect(0, 0, 1, 1);
  _cx.fillStyle = "#000";
  _cx.fillStyle = c;
  _cx.fillRect(0, 0, 1, 1);
  const d = _cx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2]];
}
export const lumOf = (a) => {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(a[0]) + 0.7152 * f(a[1]) + 0.0722 * f(a[2]);
  },
  IVL = lumOf([246, 240, 226]);
export const crOf = (l) => (Math.max(IVL, l) + 0.05) / (Math.min(IVL, l) + 0.05);
export function chipBg(c) {
  let rgb = rgbOf(c),
    k = 0;
  while (1.05 / (lumOf(rgb) + 0.05) < 4.6 && k < 50) {
    rgb = rgb.map((v) => Math.round(v * 0.94));
    k++;
  }
  return "rgb(" + rgb.join(",") + ")";
}
export function darkenTo(c, min) {
  let rgb = rgbOf(c),
    k = 0;
  while (crOf(lumOf(rgb)) < min && k < 50) {
    rgb = rgb.map((v) => Math.round(v * 0.94));
    k++;
  }
  return "rgb(" + rgb.join(",") + ")";
}
export function pal(o) {
  const P = palRaw(o);
  return { t: darkenTo(P.t, 3.6), m: darkenTo(P.m, 4.7), b: P.b, a: P.a };
}
export function applyGlass() {
  const r = document.documentElement,
    st = r.style;
  st.setProperty("--ga", (S.theme === "emerald" ? 0.3 - (S.gl / 100) * 0.2 : 0.92 - (S.gl / 100) * 0.62).toFixed(2));
  st.setProperty("--gb", Math.round(6 + S.blur * 0.34) + "px");
  st.setProperty("--shine", (S.shine / 100).toFixed(2));
  st.setProperty("--rc", [10, 20, 30][S.rad] + "px");
  r.dataset.gstyle = S.gstyle;
  $("tabbar").classList.toggle("nolbl", S.tabl === false);
}
export function applyTheme() {
  const r = document.documentElement,
    st = r.style;
  if (S.theme === "auto") r.removeAttribute("data-theme");
  else r.dataset.theme = S.theme;
  r.dataset.paper = S.paper;
  ["--pt", "--pm", "--pb", "--bg", "--orbs", "--gold", "--ontint", "--tint", "--tint2", "--ca", "--mute"].forEach((p) =>
    st.removeProperty(p),
  );
  let mc = null;
  if (S.theme === "emerald") {
    const P = pal(),
      acc = S.accent || P.a;
    st.setProperty("--pt", P.t);
    st.setProperty("--pm", P.m);
    st.setProperty("--pb", P.b);
    st.setProperty("--bg", P.m);
    st.setProperty("--tint", acc);
    st.setProperty("--gold", acc);
    st.setProperty("--tint2", "color-mix(in srgb," + acc + " 16%,transparent)");
    st.setProperty("--ontint", P.b);
    st.setProperty(
      "--orbs",
      "radial-gradient(85vw 60vh at 12% -4%,color-mix(in srgb,#fff 8%," +
        P.t +
        "),transparent 70%),radial-gradient(75vw 50vh at 105% 102%,color-mix(in srgb," +
        acc +
        " 24%,transparent),transparent 72%),linear-gradient(165deg," +
        P.t +
        " 0%," +
        P.m +
        " 48%," +
        P.b +
        " 100%)",
    );
    mc = P.m;
  } else if (S.accent) {
    st.setProperty("--tint", S.accent);
    st.setProperty("--tint2", "color-mix(in srgb," + S.accent + " 16%,transparent)");
  }
  const dark =
      (DARKT.includes(S.theme) && S.theme !== "emerald") ||
      (S.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches),
    m = document.querySelector('meta[name="theme-color"]');
  r.toggleAttribute("data-koyu", dark || S.theme === "emerald");
  if (m) m.content = mc || TCOL[S.theme] || (dark ? "#000000" : "#f2f2f7");
  if (S.hc) {
    st.setProperty("--ca", S.theme === "emerald" ? ".34" : ".96");
    st.setProperty("--mute", S.theme === "emerald" ? "rgba(246,240,226,.96)" : dark ? "#d1d1d6" : "#3a3a3c");
  }
  st.setProperty("--fs", TRPX[S.fsTr] + "px");
  st.setProperty("--fs-tr", TRPX[S.fsTr] + "px");
  st.setProperty("--fs-ar", ARPX[S.fsAr] + "px");
  st.setProperty("--fs-me", MEPX[S.fsMe] + "px");
  r.dataset.hand = S.hand;
  r.dataset.calm = S.calm ? "1" : "0";
  r.dataset.anim = S.anim;
  r.dataset.uiz = S.uiz || 100;
  {
    const k = (S.uiz || 100) / 100;
    [11, 12, 13, 15, 17, 20, 22, 28, 34, 44].forEach((n) => st.setProperty("--f" + n, (n * k).toFixed(1) + "px"));
  }
  st.setProperty("--ff", FONTS[S.font] || FONTS.serif);
  st.setProperty("--fst", S.ital ? "italic" : "normal");
  st.setProperty("--lh", S.lh);
}
export let WL = null;
export async function wake(on) {
  try {
    if (on && navigator.wakeLock) {
      WL = await navigator.wakeLock.request("screen");
    } else if (WL) {
      await WL.release();
      WL = null;
    }
  } catch (e) {}
}

export function initTheme() {
  _cv.width = _cv.height = 1;
  document.addEventListener("visibilitychange", () => {
    if (
      document.visibilityState === "visible" &&
      ((S.wake && $("p-read").classList.contains("on")) ||
        $("focus").classList.contains("on") ||
        $("sessiz").classList.contains("on"))
    )
      wake(true);
  });
}
