import { cloudQueue } from "../services/cloud.js";
import { get } from "./counts.js";
import { applyAll, mergeState, normalize, readKey, rebuildCustom, sNum, sanitize } from "./schema.js";
import { toast } from "../ui/feedback.js";
import { snap } from "../modules/settings/modes.js";
import { renderReader } from "../modules/zikir/reader.js";

export const ARPX = [26, 32, 38, 46],
  TRPX = [18, 21, 24, 28],
  MEPX = [15, 17, 20, 24];
export const ICONURI = "icon-180.png";
export const dk = (d) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const day = () => dk(new Date());
export let S = {
  fsAr: 1,
  fsTr: 1,
  fsMe: 1,
  guard: "off",
  lockOpen: false,
  autoLock: 0,
  hand: "right",
  calm: true,
  goalNotif: false,
  anim: "full",
  uiz: 100,
  rAm: "07:30",
  rPm: "21:00",
  /** Seçili hazır hatırlatıcılar ve saatleri (src/services/reminder-ics.ts)
   * @type {Record<string, number>} */
  hat: { sabah: 1, aksam: 1 },
  /** @type {Record<string, string>} */
  hatS: {
    soru: "20:30",
    deger: "22:00",
    hafta: "19:00",
    ayet: "09:00",
    dua: "13:00",
    kuran: "20:00",
    hedef: "21:30",
    cuma: "10:00",
  },
  /** Kişisel hatırlatmalar
   * @type {{ id: string, ad: string, s: string, g: number }[]} */
  hatO: [],
  notifAsked: false,
  sel: "b1",
  day: day(),
  today: {},
  all: {},
  tg: {},
  free: 0,
  fs: 1,
  fav: {},
  hist: {},
  theme: "cream",
  themeV: 2,
  vib: true,
  wake: false,
  goal: 300,
  snd: false,
  paper: "c",
  recent: [],
  gl: 55,
  gstyle: "clear",
  folders: [],
  libview: "grid",
  auto: true,
  seen: "",
  bes: true,
  vol: 75,
  ney: true,
  neyV: 35,
  okHiz: "1",
  okTon: "0.8",
  okSes: "",
  pal: "zumrut",
  cust: { h: 170, s: 62, l: 30 },
  accent: "",
  autoPal: false,
  blur: 55,
  shine: 70,
  rad: 1,
  tabl: true,
  sTick: "soft",
  sEnd: "chime",
  sMile: "soft",
  sUi: true,
  font: "serif",
  lh: "1.55",
  ital: false,
  arnum: false,
  smart: true,
  slot: {},
  start: "today",
  lastTab: "today",
  fxEnd: "glow",
  modes: [],
  modesSeeded: false,
  modeId: "",
  modeAuto: false,
  lastAuto: "",
  notes: {},
  progs: [],
  ach: {},
  af: {},
  last: null,
  lastSess: null,
  sessions: 0,
  totalMs: 0,
  resume: true,
  bestStreak: 0,
  modeSync: true,
  bootMode: "",
  rememberMode: true,
  welcome: true,
  sym: "none",
  symImg: "",
  hc: false,
  log: {},
  ses: [],
  custom: [],
  /* Kur’an: favori âyetler, kalınan yer, hatim ilerlemesi (sûre → âyet), hatim no, biten hatimler, günlük âyet */
  /** @type {Record<string, number>} */
  kFav: {},
  /** Favori hadisler
   * @type {Record<string, number>} */
  hFav: {},
  /** Takvime eklenecek vakitler
   * @type {Record<string, number>} */
  vHat: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 },
  /** İbadet takibi: gün → işaret harfleri (src/core/worship.ts). Hesap eşitlemesine gönderilmez.
   * @type {Record<string, string>} */
  ib: {},
  ibAc: false,
  /** Takip edilenler
   * @type {Record<string, number>} */
  ibSec: { namaz: 1, kuran: 1, zikir: 1 },
  evNamaz: true,
  evHadis: true,
  evAyet: true,
  evHiz: true,
  /** Ana Sayfa bölümlerinin sırası; boşsa ilk sıra */
  evSira: [],
  evSoz: true,
  evSoru: true,
  evDus: true,
  evKisi: true,
  evZikir: true,
  evRutin: true,
  /** Favori düşünceler ve en son açılan Kendini Tanı konusu
   * @type {Record<string, number>} */
  dFav: {},
  /** Favori gönül sözleri
   * @type {Record<string, number>} */
  szFav: {},
  dSon: "",
  /** Son başlatılan zikir seansı (klasör) ve kalınan zikir
   * @type {{ f: string, i: string, g: string } | null} */
  seans: null,
  /** Hızlı erişim: kişinin seçtikleri (boşsa otomatik) ve ekran açılış sayıları (src/core/usage.ts)
   * @type {string[]} */
  hizS: [],
  /** @type {Record<string, number>} */
  hizN: {},
  /** Vakitten kaç dakika önce uyarılsın */
  vOnce: 10,
  /** @type {{ s: number, a: number, ts: number } | null} */
  kSon: null,
  /** sürmekte olan âyet tekrarı
   * @type {{ s: number, a: number, b: number, n: number, h: number } | null} */
  kTek: null,
  /** @type {Record<string, number>} */
  kIl: {},
  kHat: 0,
  /** @type {string[]} */
  kBit: [],
  /** @type {Record<string, number>} */
  kGun: {},
  kHed: 0,
  /** hatmi bitirmek istenen gün; boşsa plan yok */
  kPlan: "",
  /** Okuma defteri: "2:255" → not. Hesap eşitlemesine gönderilmez.
   * @type {Record<string, { t: string, ts: number }>} */
  kNot: {},
  /** Adlandırılmış yer imleri
   * @type {{ id: string, ad: string, s: number, a: number, ts: number }[]} */
  kYer: [],
  kSira: "mushaf",
  kGor: "ikisi",
  kGece: false,
  setupDone: false,
  setupSeeded: false,
  seeded: [],
  schema: 2,
  ts: 0,
};
export const DEF_S = JSON.parse(JSON.stringify(S));
export const $ = (id) => document.getElementById(id);
export function syncMode() {
  const m = S.modes.find((x) => x.id === S.modeId);
  if (m) m.s = snap();
}
export const KEY = "zm2",
  KMIR = "zm2_mirror",
  KPREV = "zm2_prev",
  KBAK = "zm2_bak";
export let _pt = null,
  _dirty = false,
  _first = true,
  _warned = false,
  NOSAVE = false,
  RECOVERED = "",
  BOOT = true,
  _user = false;
export function absorbNewer() {
  const c = readKey(KEY);
  if (c && (+c.ts || 0) > (S.ts || 0)) {
    const R = sanitize(c);
    R.ts = sNum(c.ts, 0, 4e12, 0);
    const M = mergeState(JSON.parse(JSON.stringify(S)), R),
      sel = S.sel;
    Object.assign(S, sanitize(M));
    S.ts = Math.max(S.ts || 0, R.ts);
    rebuildCustom();
    if (get(sel)) S.sel = sel;
    normalize();
    return true;
  }
  return false;
}
export function writeNow() {
  clearTimeout(_pt);
  _pt = null;
  if (NOSAVE) return;
  if (BOOT && !_user) return;
  try {
    if (absorbNewer()) setTimeout(applyAll, 0);
    const str = JSON.stringify(S);
    if (_first) {
      const old = localStorage.getItem(KEY);
      if (old) {
        try {
          JSON.parse(old);
          localStorage.setItem(KPREV, old);
        } catch (e) {}
      }
      _first = false;
    }
    localStorage.setItem(KEY, str);
    localStorage.setItem(KMIR, str);
    _last = Date.now();
    const d = day();
    if (localStorage.getItem("zm2_bakd") !== d) {
      localStorage.setItem(KBAK, str);
      localStorage.setItem("zm2_bakd", d);
    }
    _dirty = false;
  } catch (e) {
    if (!_warned) {
      _warned = true;
      try {
        toast("Kayıt alanı dolu ya da kapalı. Ayarlar > Veriler’den yedek alın.");
      } catch (_) {}
    }
  }
}
export let _last = 0;
export const persist = () => {
  _dirty = true;
  if (_pt) return;
  _pt = setTimeout(writeNow, Math.max(0, 120 - (Date.now() - _last)));
};
export function flush() {
  if (_dirty || _pt) writeNow();
}
/* Bu sekmede bekleyen değişiklik yoksa yeni kayıt olduğu gibi alınır; birleştirme (en büyük sayı) sıfırlama ve silmeleri geri getirirdi */
export function adoptNewer() {
  const c = readKey(KEY);
  if (!c || !((+c.ts || 0) > (S.ts || 0))) return false;
  const R = sanitize(c),
    sel = S.sel;
  Object.assign(S, R);
  S.ts = sNum(c.ts, 0, 4e12, 0);
  if (S.day !== day()) {
    S.day = day();
    S.today = {};
  }
  rebuildCustom();
  if (get(sel)) S.sel = sel;
  normalize();
  return true;
}
export function syncFromStorage() {
  try {
    if (_dirty || _pt ? absorbNewer() : adoptNewer()) {
      applyAll();
      if ($("p-read").classList.contains("on")) renderReader();
    }
  } catch (e) {}
}
export const save = () => {
  _user = true;
  try {
    if (S.modeSync && S.modeId) syncMode();
  } catch (e) {}
  S.ts = Date.now();
  persist();
  cloudQueue();
};
export function assignS(v) {
  return (S = v);
}
export function assignNOSAVE(v) {
  return (NOSAVE = v);
}
export function assignRECOVERED(v) {
  return (RECOVERED = v);
}
export function assignBOOT(v) {
  return (BOOT = v);
}

export function initState() {
  addEventListener("storage", (e) => {
    if (e.key === KEY && e.newValue === null) {
      NOSAVE = true;
      location.reload();
      return;
    }
    if (e.key === KEY || e.key === KMIR) syncFromStorage();
  });
  addEventListener("pageshow", () => setTimeout(syncFromStorage, 50));
  addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
}
