import { neyDosyaSil } from "../services/ney-kendi.ts";
import { arsivSil, birlestir, temizKayitlar } from "./history.ts";
import { isaretBirlestir, temizIsaret } from "./worship.ts";
import { I } from "../content/library.js";
import { DEF_S, KBAK, KEY, KMIR, KPREV, RECOVERED, S, _pt, assignNOSAVE, assignRECOVERED, day } from "./state.js";
import { ZSES } from "../services/zikir-sesi.ts";
import { CLOUD, cloudT } from "../services/cloud.js";
import { ENDS, MILES, TICKS, toast } from "../ui/feedback.js";
import { PALS, applyGlass, applyTheme, wake } from "../ui/theme.js";
import { refresh } from "../app/navigation.js";
import { SNAPK } from "../modules/settings/modes.js";
import { applySym } from "../modules/zikir/free-counter.js";

/* --- veri güvenliği --- */
export const ENUM = {
  anim: ["full", "low", "off"],
  guard: ["off", "light", "strong"],
  autoLock: [0, 15, 30, 60],
  hand: ["right", "left"],
  uiz: [100, 115, 130],
  theme: [
    "emerald",
    "cream",
    "light",
    "dark",
    "amoled",
    "gece",
    "huzur",
    "nakis",
    "gul",
    "firuze",
    "ceviz",
    "erguvan",
    "teknoloji",
    "auto",
  ],
  paper: ["c", "w"],
  gstyle: ["clear", "tint"],
  lh: ["1.35", "1.55", "1.8"],
  fxEnd: ["glow", "confetti", "off"],
  start: ["today", "self", "think", "lib", "quran", "prayer", "more", "count", "stats", "fav", "last"],
  sym: ["none", "hu", "custom"],
  font: ["serif", "sans", "georgia"],
  tab: ["today", "lib", "count", "stats", "fav", "set"],
  lastTab: ["today", "self", "think", "lib", "quran", "prayer", "more", "count", "stats", "fav", "set"],
  libview: ["grid", "list"],
  kSira: ["mushaf", "nuzul"],
  kGor: ["ikisi", "okunus", "anlam"],
  okHiz: ["0.8", "1", "1.2", "1.5"],
  okTon: ["0.65", "0.8", "1"],
  vOnce: [0, 5, 10, 15, 30],
};
export const RANGE = {
  fsAr: [0, 3],
  fsTr: [0, 3],
  fsMe: [0, 3],
  gl: [0, 100],
  blur: [0, 100],
  shine: [0, 100],
  vol: [0, 100],
  neyV: [0, 100],
  rad: [0, 2],
  fs: [0, 3],
  goal: [50, 100000],
  free: [0, 1e9],
  sessions: [0, 1e7],
  totalMs: [0, 1e13],
  bestStreak: [0, 1e5],
  ts: [0, 4e12],
  schema: [1, 99],
  themeV: [0, 99],
  kHat: [0, 1e5],
  kHed: [0, 6236],
};
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/,
  TIME_RE = /^\d{2}:\d{2}$/,
  ID_RE = /^[\w.-]{1,40}$/,
  AYET_RE = /^\d{1,3}:\d{1,3}$/,
  BAD = (k) => k === "__proto__" || k === "constructor" || k === "prototype";
const ayetMi = (s, a) => AYET_RE.test(s + ":" + a) && +s >= 1 && +s <= 114 && +a >= 1 && +a <= 286;
export const sStr = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
export const sNum = (v, a, b, d) => {
  v = +v;
  return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
};
export const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
export const pickKeys = (o, ks) => {
  const r = {};
  if (isObj(o))
    ks.forEach((k) => {
      if (k in o) r[k] = o[k];
    });
  return r;
};
export function cMap(m, max, hi) {
  const o = {};
  if (isObj(m))
    Object.keys(m)
      .slice(0, max || 5000)
      .forEach((k) => {
        if (BAD(k)) return;
        const v = +m[k];
        if (Number.isFinite(v) && v >= 0) o[k.slice(0, 60)] = Math.min(v, hi || 1e9);
      });
  return o;
}
export function cFlag(m) {
  const o = {};
  if (isObj(m))
    Object.keys(m)
      .slice(0, 5000)
      .forEach((k) => {
        if (!BAD(k) && ID_RE.test(k) && m[k]) o[k] = 1;
      });
  return o;
}
/* Klasörün günlük program günleri (0 = pazartesi) */
const progGun = (p) => {
  const g = Array.isArray(p) ? [0, 1, 2, 3, 4, 5, 6].filter((i) => p.includes(i)) : [];
  return g.length ? { p: g } : {};
};
export function sanitize(o) {
  const out = {};
  if (!isObj(o)) return out;
  for (const k of Object.keys(o)) {
    if (BAD(k) || !(k in DEF_S)) continue;
    const v = o[k],
      d = DEF_S[k];
    if (ENUM[k]) {
      if (ENUM[k].includes(v)) out[k] = v;
      continue;
    }
    if (RANGE[k]) {
      const n = +v;
      if (Number.isFinite(n)) out[k] = Math.round(Math.min(RANGE[k][1], Math.max(RANGE[k][0], n)));
      continue;
    }
    switch (k) {
      case "pal":
        if (v === "ozel" || PALS[v]) out[k] = v;
        break;
      case "sTick":
        if (TICKS[v]) out[k] = v;
        break;
      case "sEnd":
        if (ENDS[v]) out[k] = v;
        break;
      case "sMile":
        if (MILES[v]) out[k] = v;
        break;
      case "day":
        if (typeof v === "string" && DATE_RE.test(v)) out[k] = v;
        break;
      case "rAm":
      case "rPm":
        if (typeof v === "string" && TIME_RE.test(v)) out[k] = v;
        break;
      case "hatS":
        out[k] = { ...d };
        for (const x of Object.keys(d)) if (isObj(v) && TIME_RE.test(v[x])) out[k][x] = v[x];
        break;
      case "hatO":
        out[k] = (Array.isArray(v) ? v : [])
          .filter((x) => isObj(x) && /^h[0-9a-z]{1,20}$/.test(x.id) && sStr(x.ad, 60).trim() && TIME_RE.test(x.s))
          .slice(0, 20)
          .map((x) => ({ id: x.id, ad: sStr(x.ad, 60), s: x.s, g: Math.floor(sNum(x.g, 0, 7, 0)) }));
        break;
      case "symImg":
        out[k] =
          typeof v === "string" &&
          v.length < 250000 &&
          /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(v)
            ? v
            : "";
        break;
      case "accent":
        out[k] = typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : "";
        break;
      case "cust":
        if (isObj(v)) out[k] = { h: sNum(v.h, 0, 360, 170), s: sNum(v.s, 10, 90, 62), l: sNum(v.l, 14, 52, 30) };
        break;
      case "today":
      case "all":
      case "hist":
      case "ach":
        out[k] = cMap(v);
        break;
      case "tg":
        out[k] = cMap(v, 1000, 100000);
        break;
      case "fav":
      case "af":
      case "hFav":
      case "dFav":
      case "szFav":
      case "vHat":
      case "hat":
      case "ibSec":
        out[k] = cFlag(v);
        break;
      case "ib":
        out[k] = temizIsaret(v);
        break;
      case "kFav":
        out[k] = Object.fromEntries(
          Object.keys(isObj(v) ? v : {})
            .filter((x) => AYET_RE.test(x) && v[x])
            .map((x) => [x, 1]),
        );
        break;
      case "seans":
        out[k] =
          isObj(v) && ID_RE.test(v.f || "") && ID_RE.test(v.i || "") && DATE_RE.test(v.g || "")
            ? { f: v.f, i: v.i, g: v.g }
            : null;
        break;
      case "kTek":
        out[k] =
          isObj(v) && ayetMi(v.s, v.a) && ayetMi(v.s, v.b) && +v.b >= +v.a && +v.b - +v.a < 10
            ? {
                s: +v.s,
                a: +v.a,
                b: +v.b,
                n: Math.floor(sNum(v.n, 0, 9999, 0)),
                h: Math.floor(sNum(v.h, 1, 1000, 7)),
              }
            : null;
        break;
      case "kPlan":
        out[k] = typeof v === "string" && DATE_RE.test(v) && Number.isFinite(Date.parse(v)) ? v : "";
        break;
      case "evSira":
        out[k] = [...new Set(Array.isArray(v) ? v : [])]
          .filter((x) => typeof x === "string" && /^[a-z]{1,10}$/.test(x))
          .slice(0, 30);
        break;
      case "hizS":
        out[k] = [...new Set(Array.isArray(v) ? v : [])]
          .filter((x) => typeof x === "string" && /^[a-z]{1,10}(:[a-z]{1,12})?$/.test(x))
          .slice(0, 4);
        break;
      case "hizN":
        out[k] = Object.fromEntries(
          Object.entries(cMap(v, 400, 1000)).filter(([x]) => /^(sabah|gunduz|aksam|gece)\|/.test(x)),
        );
        break;
      case "kNot":
        out[k] = Object.fromEntries(
          Object.entries(isObj(v) ? v : {})
            .filter(([x, n]) => ayetMi(...x.split(":")) && isObj(n) && sStr(n.t, 1000).trim())
            .slice(0, 1000)
            .map(([x, n]) => [x, { t: sStr(n.t, 1000), ts: sNum(n.ts, 0, 4e12, 0) }]),
        );
        break;
      case "kYer":
        out[k] = (Array.isArray(v) ? v : [])
          .filter((y) => isObj(y) && /^y[0-9a-z]{1,20}$/.test(y.id) && sStr(y.ad, 40).trim() && ayetMi(y.s, y.a))
          .slice(0, 50)
          .map((y) => ({ id: y.id, ad: sStr(y.ad, 40), s: +y.s, a: +y.a, ts: sNum(y.ts, 0, 4e12, 0) }));
        break;
      case "kIl":
        out[k] = Object.fromEntries(
          Object.entries(cMap(v, 200, 286))
            .filter(([s]) => /^\d{1,3}$/.test(s) && +s >= 1 && +s <= 114)
            .map(([s, n]) => [s, Math.floor(n)]),
        );
        break;
      case "kGun":
        out[k] = Object.fromEntries(Object.entries(cMap(v, 5000, 1e6)).filter(([d]) => DATE_RE.test(d)));
        break;
      case "kBit":
        if (Array.isArray(v)) out[k] = v.filter((d) => typeof d === "string" && DATE_RE.test(d)).slice(-500);
        break;
      case "kSon":
        out[k] =
          isObj(v) && AYET_RE.test(v.s + ":" + v.a) && +v.s >= 1 && +v.s <= 114
            ? { s: +v.s, a: Math.max(1, +v.a), ts: sNum(v.ts, 0, 4e12, 0) }
            : null;
        break;
      case "notes": {
        const n = {};
        if (isObj(v))
          Object.keys(v)
            .slice(0, 500)
            .forEach((i) => {
              if (!BAD(i) && ID_RE.test(i) && typeof v[i] === "string" && v[i].trim()) n[i] = v[i].slice(0, 500);
            });
        out[k] = n;
        break;
      }
      case "log": {
        const l = {};
        if (isObj(v))
          Object.keys(v)
            .slice(0, 400)
            .forEach((dd) => {
              if (DATE_RE.test(dd)) l[dd] = cMap(v[dd], 500);
            });
        out[k] = l;
        break;
      }
      case "ses":
        out[k] = temizKayitlar(v, 5000);
        break;
      case "slot": {
        const l = {};
        if (isObj(v))
          ["sabah", "gunduz", "aksam", "gece"].forEach((z) => {
            if (isObj(v[z])) l[z] = cMap(v[z], 500);
          });
        out[k] = l;
        break;
      }
      case "recent":
      case "seeded":
        if (Array.isArray(v))
          out[k] = v.filter((i) => typeof i === "string" && ID_RE.test(i)).slice(0, k === "recent" ? 10 : 80);
        break;
      case "folders":
        if (Array.isArray(v))
          out[k] = v
            .slice(0, 100)
            .filter((f) => isObj(f) && ID_RE.test(f.id || "") && sStr(f.name, 30).trim())
            .map((f) => ({
              id: f.id,
              name: sStr(f.name, 30),
              items: (Array.isArray(f.items) ? f.items : [])
                .filter((i) => typeof i === "string" && ID_RE.test(i))
                .slice(0, 500),
              ...progGun(f.p),
            }));
        break;
      case "modes":
        if (Array.isArray(v))
          out[k] = v
            .slice(0, 80)
            .filter((m) => isObj(m) && ID_RE.test(m.id || "") && sStr(m.name, 24).trim())
            .map((m) => ({
              id: m.id,
              name: sStr(m.name, 24),
              icon: sStr(m.icon, 8) || "🎨",
              s: sanitize(pickKeys(m.s, SNAPK)),
              auto:
                isObj(m.auto) && TIME_RE.test(m.auto.from || "") && TIME_RE.test(m.auto.to || "")
                  ? { from: m.auto.from, to: m.auto.to }
                  : null,
            }));
        break;
      case "progs":
        if (Array.isArray(v))
          out[k] = v
            .slice(0, 100)
            .filter(
              (p) => isObj(p) && ID_RE.test(p.id || "") && ID_RE.test(p.item || "") && DATE_RE.test(p.start || ""),
            )
            .map((p) => ({
              id: p.id,
              item: p.item,
              days: Math.round(sNum(p.days, 1, 365, 19)),
              start: p.start,
              done: Object.keys(isObj(p.done) ? p.done : {})
                .filter((x) => DATE_RE.test(x))
                .reduce((a, x) => ((a[x] = 1), a), {}),
            }));
        break;
      case "custom":
        if (Array.isArray(v))
          out[k] = v
            .slice(0, 500)
            .filter((c) => isObj(c) && /^c[\w-]{3,40}$/.test(c.id || "") && sStr(c.t, 400).trim())
            .map((c) => ({
              id: c.id,
              t: sStr(c.t, 400).trim(),
              m: sStr(c.m, 600).trim(),
              ar: sStr(c.ar, 600).trim(),
              n: Math.round(sNum(c.n, 0, 100000, 0)),
            }));
        break;
      case "last":
        out[k] = isObj(v) && ID_RE.test(v.id || "") ? { id: v.id, ts: sNum(v.ts, 0, 4e12, 0) } : null;
        break;
      case "lastSess":
        out[k] = isObj(v) ? { ms: sNum(v.ms, 0, 1e11, 0), n: sNum(v.n, 0, 1e7, 0), ts: sNum(v.ts, 0, 4e12, 0) } : null;
        break;
      default:
        if (typeof d === "boolean") {
          if (typeof v === "boolean") out[k] = v;
        } else if (typeof d === "number") {
          const n = +v;
          if (Number.isFinite(n) && Math.abs(n) < 1e13) out[k] = n;
        } else if (typeof d === "string") out[k] = sStr(v, 80);
    }
  }
  return out;
}
export function maxMap(a, b) {
  const o = Object.assign({}, a);
  for (const k in b) o[k] = Math.max(o[k] || 0, b[k] || 0);
  return o;
}
export function unionBy(a, b, f) {
  const m = new Map();
  (a || []).forEach((x) => m.set(x.id, x));
  (b || []).forEach((x) => {
    const o = m.get(x.id);
    m.set(x.id, o && f ? f(o, x) : x);
  });
  return [...m.values()];
}
export function mergeState(L, R, rNew) {
  const rn = rNew === undefined ? (R.ts || 0) >= (L.ts || 0) : rNew,
    B = rn ? R : L,
    A = rn ? L : R,
    M = Object.assign({}, A, B);
  M.all = maxMap(L.all, R.all);
  M.hist = maxMap(L.hist, R.hist);
  const ld = L.day || "",
    rd = R.day || "";
  M.day = ld > rd ? ld : rd;
  M.today = ld === rd ? maxMap(L.today, R.today) : ld > rd ? L.today || {} : R.today || {};
  const lg = {};
  new Set([...Object.keys(L.log || {}), ...Object.keys(R.log || {})]).forEach((d) => {
    lg[d] = maxMap((L.log || {})[d], (R.log || {})[d]);
  });
  M.log = lg;
  M.ses = birlestir(L.ses, R.ses);
  M.ach = Object.assign({}, A.ach, B.ach);
  M.af = Object.assign({}, A.af, B.af);
  M.fav = Object.assign({}, A.fav, B.fav);
  M.notes = Object.assign({}, A.notes, B.notes);
  M.kFav = Object.assign({}, A.kFav, B.kFav);
  M.dFav = Object.assign({}, A.dFav, B.dFav);
  M.szFav = Object.assign({}, A.szFav, B.szFav);
  M.hFav = Object.assign({}, A.hFav, B.hFav);
  // Aynı âyetin notu ya da aynı yer imi iki yerde değiştiyse son yazılan kalır
  M.kNot = Object.assign({}, A.kNot);
  for (const [k, n] of Object.entries(B.kNot || {})) if (!M.kNot[k] || n.ts >= M.kNot[k].ts) M.kNot[k] = n;
  M.kYer = unionBy(A.kYer, B.kYer, (o, x) => (x.ts >= o.ts ? x : o));
  M.hizN = maxMap(L.hizN, R.hizN);
  M.ib = isaretBirlestir(L.ib, R.ib);
  M.kGun = maxMap(L.kGun, R.kGun);
  M.kBit = [...new Set([...(A.kBit || []), ...(B.kBit || [])])].sort();
  M.kSon = ((A.kSon || {}).ts || 0) > ((B.kSon || {}).ts || 0) ? A.kSon : B.kSon || A.kSon || null;
  // Aynı hatimse ilerlemeler birleşir; değilse yeni başlanan hatim geçerlidir
  const lh = L.kHat || 0,
    rh = R.kHat || 0;
  M.kHat = Math.max(lh, rh);
  M.kIl = lh === rh ? maxMap(L.kIl, R.kIl) : (lh > rh ? L.kIl : R.kIl) || {};
  M.folders = unionBy(A.folders, B.folders, (o, x) =>
    Object.assign({}, x, { items: [...new Set([...(o.items || []), ...(x.items || [])])] }),
  );
  M.modes = unionBy(A.modes, B.modes);
  M.custom = unionBy(A.custom, B.custom);
  M.progs = unionBy(A.progs, B.progs, (o, x) => Object.assign({}, x, { done: Object.assign({}, o.done, x.done) }));
  M.recent = [...new Set([...(B.recent || []), ...(A.recent || [])])].slice(0, 10);
  M.sessions = Math.max(L.sessions || 0, R.sessions || 0);
  M.totalMs = Math.max(L.totalMs || 0, R.totalMs || 0);
  M.bestStreak = Math.max(L.bestStreak || 0, R.bestStreak || 0);
  return M;
}
export function normalize() {
  const ids = new Set(I.map((x) => x.id));
  S.recent = [...new Set(S.recent || [])].filter((i) => ids.has(i)).slice(0, 10);
  const sf = new Set();
  S.folders = (S.folders || [])
    .filter((f) => f && f.id && !sf.has(f.id) && sf.add(f.id))
    .map((f) => ({
      id: f.id,
      name: f.name,
      items: [...new Set(f.items || [])].filter((i) => ids.has(i)),
      ...progGun(f.p),
    }));
  const sm = new Set();
  S.modes = (S.modes || []).filter((m) => m && m.id && !sm.has(m.id) && sm.add(m.id));
  const sp = new Set();
  S.progs = (S.progs || []).filter((p) => p && p.id && !sp.has(p.id) && sp.add(p.id) && ids.has(p.item));
  ["fav", "notes", "tg"].forEach((k) => {
    for (const id of Object.keys(S[k] || {})) if (!ids.has(id)) delete S[k][id];
  });
  if (!ids.has(S.sel)) S.sel = I[0].id;
  if (S.last && !ids.has(S.last.id)) S.last = null;
}
export function rebuildCustom() {
  for (let i = I.length - 1; i >= 0; i--) if (I[i].c === "u") I.splice(i, 1);
  (S.custom || []).forEach((c) =>
    I.push({ c: "u", id: c.id, t: c.t, m: c.m || "", n: c.n || 0, note: "", ar: c.ar || "" }),
  );
}
export function readKey(k) {
  try {
    const r = localStorage.getItem(k);
    if (!r) return null;
    const o = JSON.parse(r);
    return isObj(o) ? o : null;
  } catch (e) {
    return null;
  }
}
export function loadState() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch (e) {}
  let r = null,
    a = readKey(KEY);
  {
    const b = readKey(KMIR);
    r = a && b ? ((+b.ts || 0) > (+a.ts || 0) ? b : a) : a || b;
    if (!a && raw) {
      try {
        localStorage.setItem("zm2_corrupt_" + Date.now(), raw.slice(0, 200000));
        Object.keys(localStorage)
          .filter((k) => k.startsWith("zm2_corrupt_"))
          .sort()
          .slice(0, -2)
          .forEach((k) => localStorage.removeItem(k));
      } catch (e) {}
      if (b) assignRECOVERED(KMIR);
    }
  }
  if (!r) {
    for (const k of [KPREV, KBAK]) {
      r = readKey(k);
      if (r) {
        assignRECOVERED(k);
        break;
      }
    }
  }
  if (r) {
    Object.assign(S, sanitize(r));
    ["fsAr", "fsTr", "fsMe"].forEach((k) => {
      if (!(k in r)) S[k] = S.fs;
    });
    if (r.themeV !== 2) {
      S.theme = "emerald";
      S.themeV = 2;
    }
    if (S.day !== day()) {
      S.day = day();
      S.today = {};
    }
  }
  rebuildCustom();
  if (RECOVERED && (raw || RECOVERED)) setTimeout(() => toast("Kayıt bozuktu; yedekten geri yüklendi"), 1500);
}
export function applyAll() {
  rebuildCustom();
  normalize();
  applyTheme();
  applyGlass();
  applySym();
  wake(S.wake);
  refresh();
}
export async function wipeAll() {
  assignNOSAVE(true);
  clearTimeout(cloudT);
  clearTimeout(_pt);
  try {
    if (CLOUD) await CLOUD.set({ d: "", ts: Date.now() });
  } catch (e) {}
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("zm2"))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) {}
  try {
    // Veritabanı yanıt vermezse yenileme takılı kalmasın
    await Promise.race([
      Promise.allSettled([arsivSil(), neyDosyaSil(), ZSES.hepsiniSil()]),
      new Promise((r) => setTimeout(r, 3000)),
    ]);
  } catch (e) {}
  location.reload();
}
