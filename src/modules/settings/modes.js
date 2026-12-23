import { S, persist, save } from "../../core/state.js";
import { importDataSheet } from "../stats/data.js";
import { mk } from "../../ui/dom.js";
import { toast, ui } from "../../ui/feedback.js";
import { PALS, applyGlass, applyTheme, pal, wake } from "../../ui/theme.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { refresh } from "../../app/navigation.js";
import { checkAch } from "../zikir/progress.js";
import { srow } from "../../ui/controls.js";
import { THEMES, THN } from "./settings.js";

/* Modlar, süreçler, başarımlar */
export const SNAPK = [
  "fsAr",
  "fsTr",
  "fsMe",
  "hand",
  "calm",
  "anim",
  "uiz",
  "theme",
  "pal",
  "cust",
  "accent",
  "autoPal",
  "paper",
  "gl",
  "blur",
  "shine",
  "rad",
  "tabl",
  "gstyle",
  "font",
  "fs",
  "lh",
  "ital",
  "sTick",
  "sEnd",
  "sMile",
  "sUi",
  "vol",
  "vib",
  "fxEnd",
  "wake",
  "bes",
  "arnum",
];
export const snap = () => {
  const o = {};
  SNAPK.forEach((k) => (o[k] = JSON.parse(JSON.stringify(S[k] === undefined ? null : S[k]))));
  return o;
};
export const DEF = {
  fsAr: 1,
  fsTr: 1,
  fsMe: 1,
  hand: "right",
  calm: true,
  anim: "full",
  uiz: 100,
  theme: "emerald",
  pal: "zumrut",
  cust: { h: 170, s: 62, l: 30 },
  accent: "",
  autoPal: false,
  paper: "c",
  gl: 55,
  blur: 55,
  shine: 70,
  rad: 1,
  tabl: true,
  gstyle: "clear",
  font: "serif",
  fs: 1,
  lh: "1.55",
  ital: false,
  sTick: "soft",
  sEnd: "chime",
  sMile: "soft",
  sUi: true,
  vol: 75,
  vib: true,
  fxEnd: "glow",
  wake: false,
  bes: true,
  arnum: false,
};
/** Hazır modlar: [kimlik, ad, simge, ayarlar, açıklama] */
export const SEEDS = [
  [
    "t_sukun",
    "Sükûn",
    "🤍",
    { theme: "cream", gl: 10, lh: "1.8", sEnd: "bell", sTick: "off" },
    "Sade ve krem; her gün için",
  ],
  [
    "t_seher",
    "Seher",
    "🌅",
    { theme: "huzur", paper: "w", gl: 10, lh: "1.8", sTick: "off", sEnd: "bird" },
    "Aydınlık ve ferah; sabah için",
  ],
  [
    "t_dergah",
    "Dergâh",
    "🕯️",
    { theme: "nakis", gl: 15, lh: "1.8", sTick: "bead", sEnd: "harp" },
    "Zümrüt ve altın; geleneksel",
  ],
  [
    "t_sema",
    "Semâ",
    "🌀",
    { theme: "gece", gl: 15, lh: "1.8", sTick: "off", sEnd: "gong", vol: 50 },
    "Gece laciverti ve altın",
  ],
  [
    "t_gulistan",
    "Gülistan",
    "🌹",
    { theme: "gul", paper: "w", gl: 10, lh: "1.8", sTick: "soft", sEnd: "harp" },
    "Gül yaprağı; aydınlık ve yumuşak",
  ],
  ["t_yesil", "Muhabbet", "🌿", { pal: "zumrut", lh: "1.8", sTick: "soft", sEnd: "chime" }, "Zümrüt ve mat altın"],
  [
    "t_murakabe",
    "Murâkabe",
    "🪷",
    {
      theme: "huzur",
      paper: "w",
      gl: 10,
      fs: 2,
      fsTr: 2,
      fsAr: 2,
      fsMe: 2,
      lh: "1.8",
      vib: false,
      sTick: "off",
      sEnd: "gong",
      sUi: false,
      vol: 35,
      fxEnd: "off",
      wake: true,
    },
    "Büyük yazı, az ses; odaklanmak için",
  ],
  [
    "t_halvet",
    "Halvet",
    "🌑",
    {
      theme: "amoled",
      gl: 20,
      lh: "1.8",
      vib: false,
      sTick: "off",
      sEnd: "off",
      sMile: "off",
      sUi: false,
      fxEnd: "off",
      wake: true,
    },
    "Siyah ve sessiz; gece için",
  ],
  [
    "t_mutalaa",
    "Mütâlaa",
    "📖",
    { theme: "cream", gl: 10, fsTr: 2, fsMe: 2, lh: "1.8", font: "georgia", sTick: "off", sEnd: "bell", wake: true },
    "Kitap okur gibi; büyük yazı, ekran kapanmaz",
  ],
  [
    "t_firuze",
    "Firuze",
    "🩵",
    { theme: "firuze", paper: "w", gl: 10, lh: "1.8", sTick: "drop", sEnd: "crystal" },
    "Çini turkuazı; gündüz için serin ve net",
  ],
  [
    "t_kandil",
    "Kandil",
    "🪔",
    { theme: "ceviz", gl: 15, lh: "1.8", sTick: "bead", sEnd: "gong", vol: 50 },
    "Kandil ışığı; akşam okuması için sıcak",
  ],
  [
    "t_erguvan",
    "Erguvan",
    "🪻",
    { theme: "erguvan", gl: 15, lh: "1.8", sTick: "soft", sEnd: "harp", vol: 55 },
    "Akşam moru ve gül kurusu",
  ],
];
/* 5.0.0-b6 öncesindeki hâlleri: yalnızca kişi hiç değiştirmediyse yenileriyle güncellenir */
export const ONCEKI = [
  [
    "t_sukun",
    "Sükûn",
    "🤍",
    { theme: "cream", gl: 15, lh: "1.8", sEnd: "bell", sTick: "off" },
    "Sade ve krem; her gün için",
  ],
  [
    "t_seher",
    "Seher",
    "🌅",
    { theme: "huzur", paper: "w", gl: 20, sTick: "off", sEnd: "bird" },
    "Aydınlık ve ferah; sabah için",
  ],
  [
    "t_dergah",
    "Dergâh",
    "🕯️",
    { theme: "nakis", gl: 30, sTick: "bead", sEnd: "harp" },
    "Geleneksel nakış, zümrüt ve altın",
  ],
  ["t_sema", "Semâ", "🌀", { theme: "gece", gl: 30, sTick: "off", sEnd: "gong", vol: 50 }, "Gece laciverti ve altın"],
  ["t_gulistan", "Gülistan", "🌹", { pal: "bordo", sTick: "soft", sEnd: "harp" }, "Gül kırmızısı"],
  ["t_yesil", "Muhabbet", "🌿", { pal: "zumrut", sTick: "soft", sEnd: "chime" }, "Zümrüt ve mat altın"],
  [
    "t_murakabe",
    "Murâkabe",
    "🪷",
    {
      theme: "huzur",
      paper: "w",
      gl: 10,
      fs: 2,
      fsTr: 2,
      fsAr: 2,
      fsMe: 2,
      lh: "1.8",
      vib: false,
      sTick: "off",
      sEnd: "gong",
      sUi: false,
      vol: 35,
      fxEnd: "off",
      wake: true,
    },
    "Büyük yazı, az ses; odaklanmak için",
  ],
  [
    "t_halvet",
    "Halvet",
    "🌑",
    {
      theme: "amoled",
      gl: 40,
      vib: false,
      sTick: "off",
      sEnd: "off",
      sMile: "off",
      sUi: false,
      fxEnd: "off",
      wake: true,
    },
    "Siyah ve sessiz; gece için",
  ],
];
/* 5.0.0 öncesinin hazır modları: yalnızca kişi hiç değiştirmediyse listeden kaldırılır */
export const ESKI = [
  ["s_zumrut", "Zümrüt", "🌿", {}],
  [
    "s_gece",
    "Gece okuma",
    "🌙",
    { pal: "gece", gl: 35, shine: 40, fs: 2, vol: 40, sTick: "off", sEnd: "bell", fxEnd: "off", sUi: false },
  ],
  ["s_safak", "Şafak", "🌅", { pal: "safak", sTick: "bead", sEnd: "harp" }],
  [
    "s_odak",
    "Odak",
    "🎯",
    { pal: "orman", vib: false, sTick: "off", sEnd: "gong", vol: 35, fxEnd: "off", wake: true, shine: 30 },
  ],
  ["s_gun", "Açık gün", "☀️", { theme: "light", accent: "#127a68", paper: "w", gl: 25, sEnd: "crystal" }],
  ["s_oled", "AMOLED", "🖤", { theme: "amoled", accent: "", gl: 40 }],
  ["s_okyanus", "Okyanus", "🌊", { pal: "okyanus", sEnd: "crystal" }],
  ["s_gunes", "Gün batımı", "🌇", { pal: "gunes", sEnd: "harp", sTick: "bead" }],
  ["s_lavanta", "Lavanta", "💜", { pal: "lavanta", sEnd: "bell" }],
  ["s_altin", "Altın saat", "✨", { pal: "altin", sEnd: "gong", shine: 80 }],
  ["s_nane", "Nane", "🍃", { pal: "nane", sTick: "drop", sEnd: "bird" }],
  ["s_buz", "Buz", "🧊", { pal: "buz", gl: 45, sEnd: "crystal" }],
  ["s_mercan", "Mercan", "🪸", { pal: "mercan", sEnd: "harp" }],
  ["s_bordo", "Bordo", "🍷", { pal: "bordo", sEnd: "bell" }],
  ["s_grafit", "Grafit", "⚫", { pal: "grafit", vol: 50, sTick: "click", fxEnd: "off" }],
  [
    "s_kagit",
    "Krem kâğıt",
    "📜",
    { theme: "cream", accent: "", paper: "c", gl: 15, font: "georgia", lh: "1.8", sEnd: "bell" },
  ],
  ["s_gecealtin", "Gece Altın", "🌌", { theme: "gece", accent: "", gl: 30, sEnd: "gong" }],
  ["s_huzur", "Huzur", "🌿", { theme: "huzur", accent: "", paper: "w", gl: 20, sEnd: "bell" }],
  ["s_nakis", "Nakış", "🕌", { theme: "nakis", accent: "", gl: 30, sEnd: "harp" }],
  ["s_dinamik", "Dinamik", "⚡", { theme: "teknoloji", accent: "", gl: 35, sEnd: "crystal" }],
];
export function seedModes() {
  const have = new Set(S.seeded || (S.modesSeeded ? S.modes.filter((m) => m.id[0] === "s").map((m) => m.id) : []));
  let ch = false;
  // İtalik okunuş 5.0.0-b6'da kapalı geldi; karşılaştırmada sayılmaz
  const ayniMi = (m, L) => {
    const e = L.find((x) => x[0] === m.id);
    if (!e || m.name !== e[1] || m.icon !== e[2]) return false;
    const o = { ...DEF, ...e[3] };
    return Object.keys(m.s).every((k) => k === "ital" || JSON.stringify(m.s[k]) === JSON.stringify(o[k]));
  };
  const dokunulmamis = (m) => !m.auto && m.id !== S.modeId && m.id !== S.bootMode && ayniMi(m, ESKI);
  if (!have.has("t_sukun")) {
    S.modes = S.modes.filter((m) => !dokunulmamis(m));
    // Eskiler yeniden eklenmesin
    ESKI.forEach((e) => have.add(e[0]));
  }
  if (!have.has("v5b6")) {
    S.ital = false;
    S.modes.forEach((m) => {
      if (!ayniMi(m, ONCEKI)) return;
      const y = SEEDS.find((x) => x[0] === m.id);
      m.s = { ...JSON.parse(JSON.stringify(DEF)), ...y[3] };
    });
    have.add("v5b6");
    ch = true;
  }
  SEEDS.forEach(([id, name, icon, o]) => {
    if (!have.has(id)) {
      S.modes.splice(
        SEEDS.findIndex((x) => x[0] === id),
        0,
        { id, name, icon, s: Object.assign(JSON.parse(JSON.stringify(DEF)), o), auto: null },
      );
      have.add(id);
      ch = true;
    }
  });
  S.seeded = [...have];
  S.modesSeeded = true;
  if (ch || !S.setupSeeded) {
    S.setupSeeded = true;
    persist();
  }
}
export function applyMode(m, auto) {
  Object.assign(S, JSON.parse(JSON.stringify(m.s)));
  S.modeId = m.id;
  if (!auto && S.rememberMode !== false) S.bootMode = m.id;
  save();
  applyTheme();
  applyGlass();
  wake(S.wake);
  ui("tab");
  toast(m.icon + " " + m.name + (auto ? " · otomatik" : ""));
  refresh();
}
export function inWin(a) {
  const n = new Date(),
    t = n.getHours() * 60 + n.getMinutes(),
    f = a.from.split(":"),
    e = a.to.split(":"),
    F = +f[0] * 60 + +f[1],
    T = +e[0] * 60 + +e[1];
  return F <= T ? t >= F && t < T : t >= F || t < T;
}
export function autoModeTick() {
  if (!S.modeAuto) return;
  const m = S.modes.find((x) => x.auto && inWin(x.auto)),
    id = m ? m.id : "";
  if (id !== S.lastAuto) {
    S.lastAuto = id;
    if (m && S.modeId !== m.id) applyMode(m, true);
    else persist();
  }
}
export function bootSheet() {
  sheet("Açılışta kullanılan mod", (a) => {
    const g = mk("div", "group"),
      row = (id, t, ic) => {
        const r = mk("button", "row"),
          m = mk("div", "rm", (ic ? ic + "  " : "") + t);
        r.append(m, mk("span", "pill" + (S.bootMode === id ? " ok" : ""), S.bootMode === id ? "✓ Seçili" : "Seç"));
        r.onclick = () => {
          S.bootMode = id;
          save();
          bootSheet();
          refresh();
        };
        g.append(r);
      };
    row("", "Son kullandığım ayar", "🕘");
    S.modes.forEach((m) => row(m.id, m.name, m.icon));
    a.append(g);
    const b = mk("button", "full", "Tamam");
    b.onclick = closeSheet;
    a.append(b);
  });
}
export function mkCode() {
  return "ZKR1:" + btoa(unescape(encodeURIComponent(JSON.stringify({ s: snap(), modes: S.modes, boot: S.bootMode }))));
}
export function codeSheet() {
  sheet("Ayar kodu", (a) => {
    const t = mk("textarea");
    t.readOnly = true;
    t.value = mkCode();
    const b = mk("button", "full", "Kopyala");
    b.onclick = async () => {
      try {
        await navigator.clipboard.writeText(t.value);
        toast("Kod kopyalandı");
      } catch (e) {
        t.focus();
        t.select();
        toast("Metni seçip kopyalayın");
      }
    };
    a.append(
      t,
      b,
      mk(
        "p",
        "foot",
        "Bu kodu başka cihazdaki ya da sitedeki Kalp’te “Ayar kodu yapıştır” ile uygulayın. Sayılar ve favoriler dahil değildir.",
      ),
    );
  });
}
export function importSheet() {
  importDataSheet();
}
export const ICONS8 = ["🌹", "🕯️", "🤍", "🌀", "🌿", "🌙", "🌅", "🪷", "📿", "🌑"];
export function saveModeSheet() {
  let ico = "🌿";
  sheet("Ayarları mod olarak kaydet", (a) => {
    const nm = mk("input");
    nm.type = "text";
    nm.placeholder = "Mod adı (ör. Gece okuma)";
    nm.maxLength = 24;
    nm.value = "Modum " + (S.modes.filter((m) => m.id[0] === "u").length + 1);
    const ic = mk("div", "chips2");
    ic.style.margin = "10px 0";
    ICONS8.forEach((e, i) => {
      const b = mk("button", i ? "" : "on", e);
      b.onclick = () => {
        ico = e;
        [...ic.children].forEach((c) => c.classList.toggle("on", c === b));
      };
      ic.append(b);
    });
    let boot = true;
    const sw = mk("button", "sw on");
    sw.onclick = () => {
      boot = !boot;
      sw.classList.toggle("on", boot);
    };
    const bg = mk("div", "group");
    bg.append(srow("Her açılışta bu modu kullan", sw, "Uygulamayı kapatıp açınca bu renk ve ayarlarla başlar"));
    const sv = mk("button", "full", "Kaydet ve kullanmaya başla");
    sv.onclick = () => {
      const m = { id: "u" + Date.now(), name: nm.value.trim() || "Modum", icon: ico, s: snap(), auto: null };
      S.modes.push(m);
      S.modeId = m.id;
      if (boot) S.bootMode = m.id;
      S.modeSync = true;
      save();
      closeSheet();
      toast("Kaydedildi · " + m.name);
      checkAch();
      refresh();
    };
    a.append(nm, ic, bg, sv);
  });
}
export function editModeSheet(m) {
  sheet("Modu düzenle", (a) => {
    const nm = mk("input");
    nm.type = "text";
    nm.value = m.name;
    nm.maxLength = 24;
    const ic = mk("div", "chips2");
    ic.style.margin = "10px 0";
    ICONS8.forEach((e) => {
      const b = mk("button", m.icon === e ? "on" : "", e);
      b.onclick = () => {
        m.icon = e;
        save();
        editModeSheet(m);
        refresh();
      };
      ic.append(b);
    });
    const au = mk("div", "group"),
      sw = mk("button", "sw" + (m.auto ? " on" : ""));
    sw.onclick = () => {
      m.auto = m.auto ? null : { from: "21:00", to: "05:00" };
      S.lastAuto = "";
      save();
      editModeSheet(m);
      refresh();
    };
    au.append(srow("Otomatik zaman", sw, "Bu saatlerde kendiliğinden açılır (Modlarım’da otomatik mod açık olmalı)"));
    if (m.auto) {
      const fr = mk("div", "row"),
        f = mk("input"),
        t = mk("input");
      f.type = t.type = "time";
      f.value = m.auto.from;
      t.value = m.auto.to;
      f.onchange = () => {
        if (f.value) {
          m.auto.from = f.value;
          S.lastAuto = "";
          save();
          refresh();
        }
      };
      t.onchange = () => {
        if (t.value) {
          m.auto.to = t.value;
          S.lastAuto = "";
          save();
          refresh();
        }
      };
      fr.style.cssText = "gap:10px;align-items:center";
      fr.append(mk("span", "rsub", "Başla"), f, mk("span", "rsub", "Bitir"), t);
      au.append(fr);
    }
    au.append(
      srow(
        "Açılışta bu modu kullan",
        (() => {
          const bt = mk("button", "sw" + (S.bootMode === m.id ? " on" : ""));
          bt.onclick = () => {
            S.bootMode = S.bootMode === m.id ? "" : m.id;
            save();
            editModeSheet(m);
            refresh();
          };
          return bt;
        })(),
        "Uygulama her açıldığında bu görünümle başlar",
      ),
    );
    const sv = mk("button", "full", "Adı kaydet");
    sv.onclick = () => {
      m.name = nm.value.trim() || m.name;
      save();
      closeSheet();
      refresh();
    };
    const up = mk("button", "full", "Şu anki ayarlarla güncelle");
    up.onclick = () => {
      m.s = snap();
      save();
      toast("Mod güncellendi");
      closeSheet();
      refresh();
    };
    const dl = mk("button", "full bad", "Modu sil");
    dl.onclick = () => {
      S.modes = S.modes.filter((x) => x.id !== m.id);
      if (S.modeId === m.id) S.modeId = "";
      save();
      closeSheet();
      refresh();
    };
    a.append(nm, ic, au, sv, up, dl);
  });
}
export function modeTile(m) {
  const w = mk("div", "mw"),
    b = mk("button", "fold" + (S.modeId === m.id ? " act" : "")),
    pv = mk("div", "mprev"),
    dot = mk("i"),
    s2 = m.s;
  let bg, sub;
  if (s2.theme === "emerald") {
    const P = pal(s2);
    bg = "linear-gradient(150deg," + P.t + "," + P.m + "," + P.b + ")";
    dot.style.background = s2.accent || P.a;
    sub = "Renkli cam · " + (s2.autoPal ? "Otomatik" : s2.pal === "ozel" ? "Özel" : PALS[s2.pal][0]);
  } else {
    const th = THEMES.find((t) => t[0] === s2.theme);
    bg = th ? th[3] : "linear-gradient(105deg,#fff 50%,#111 50%)";
    dot.style.background =
      s2.accent || { gece: "#d9b86f", huzur: "#2f6f55", nakis: "#e0bb6c", teknoloji: "#6ee7f0" }[s2.theme] || "#127a68";
    sub = THN[s2.theme];
  }
  const hazir = SEEDS.find((x) => x[0] === m.id && x[1] === m.name);
  if (hazir) sub = hazir[4];
  if (m.auto) sub += " · " + m.auto.from + "–" + m.auto.to;
  pv.style.background = bg;
  pv.append(mk("b", "", m.icon), dot);
  b.append(pv, mk("div", "fname", m.name), mk("div", "fcnt", sub));
  b.onclick = () => applyMode(m);
  const mm = mk("button", "mm", "⋯");
  mm.setAttribute("aria-label", "Düzenle");
  mm.onclick = (e) => {
    e.stopPropagation();
    editModeSheet(m);
  };
  w.append(b, mm);
  return w;
}
