import { $, S } from "../core/state.js";
import { VER, mk } from "./dom.js";
import { closeSheet, sheet } from "./sheet.js";

/* helpers */
export let tt;
export function toast(t) {
  const e = $("toast");
  e.classList.remove("act");
  e.textContent = t;
  e.classList.add("on");
  clearTimeout(tt);
  tt = setTimeout(() => e.classList.remove("on"), 1900);
}
/** Gecikmeli kutlama mesajı: ekrandaki "Geri al" düğmesinin üstüne yazmaz, kapanmasını bekler */
export function toastSonra(t) {
  if ($("toast").classList.contains("act")) setTimeout(() => toastSonra(t), 400);
  else toast(t);
}
export function toastUndo(msg, fn, label) {
  const e = $("toast");
  e.textContent = msg + " ";
  const b = mk("button", "tundo", label || "Geri al");
  b.onclick = () => {
    try {
      fn();
    } catch (x) {}
    e.classList.remove("on", "act");
    if (!label) toast("Geri alındı");
  };
  e.append(b);
  e.classList.add("on", "act");
  clearTimeout(tt);
  tt = setTimeout(() => e.classList.remove("on", "act"), label ? 15000 : 7000);
}
export const HX = document.createElement("label");
/** Safari'de etikete tıklamak odağı gizli kutuya taşır; odak geri verilir */
function dokun() {
  const o = document.activeElement;
  HX.click();
  if (document.activeElement !== HX.firstChild) return;
  if (o && o !== document.body) o.focus({ preventScroll: true });
  else HX.firstChild.blur();
}
export function hap(n) {
  if (!S.vib) return;
  if (navigator.vibrate) {
    try {
      navigator.vibrate(n > 2 ? [45, 45, 45, 45, 110] : n > 1 ? [30, 70, 30] : 10);
    } catch (e) {}
    return;
  }
  try {
    dokun();
    if (n > 1) setTimeout(dokun, 90);
    if (n > 2) setTimeout(dokun, 200);
  } catch (e) {}
}
export function buzz(p) {
  hap(Array.isArray(p) ? p.length : 1);
}
export let AC = null,
  MG = null,
  NB = null;
export function ac() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const c = AC.createDynamicsCompressor();
      c.threshold.value = -14;
      c.ratio.value = 8;
      MG = AC.createGain();
      MG.connect(c);
      c.connect(AC.destination);
      const len = Math.floor(AC.sampleRate * 0.3);
      NB = AC.createBuffer(1, len, AC.sampleRate);
      const d = NB.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AC.state === "suspended") AC.resume();
    return AC;
  } catch (e) {
    return null;
  }
}
export const VOLG = () => Math.pow(S.vol / 100, 1.4) * 1.7;
export function tone(f, t0, dur, g, type, f2, att) {
  const a = ac();
  if (!a) return;
  try {
    const o = a.createOscillator(),
      e = a.createGain(),
      t = a.currentTime + t0,
      v = Math.max(0.0003, g * VOLG());
    o.type = type || "sine";
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o.connect(e);
    e.connect(MG);
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(v, t + (att || 0.006));
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch (x) {}
}
export function noise(t0, dur, g, freq, q, hp) {
  const a = ac();
  if (!a || !NB) return;
  try {
    const so = a.createBufferSource(),
      f = a.createBiquadFilter(),
      e = a.createGain(),
      t = a.currentTime + t0,
      v = Math.max(0.0003, g * VOLG());
    so.buffer = NB;
    f.type = hp ? "highpass" : "bandpass";
    f.frequency.value = freq;
    f.Q.value = q || 1;
    so.connect(f);
    f.connect(e);
    e.connect(MG);
    e.gain.setValueAtTime(v, t);
    e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    so.start(t);
    so.stop(t + dur + 0.02);
  } catch (x) {}
}
export const TICKS = {
  wood: [
    "Tahta",
    () => {
      noise(0, 0.035, 0.5, 1800, 5);
      tone(380 + Math.random() * 40, 0, 0.05, 0.35);
    },
  ],
  bead: [
    "Boncuk",
    () => {
      noise(0, 0.02, 0.45, 3500, 1, true);
      tone(2100 + Math.random() * 200, 0, 0.03, 0.22, "triangle");
      tone(1300, 0.018, 0.03, 0.14, "triangle");
    },
  ],
  drop: ["Damla", () => tone(1250, 0, 0.1, 0.38, "sine", 520)],
  soft: ["Yumuşak", () => tone(1400 + Math.random() * 140, 0, 0.06, 0.3, "triangle")],
  click: [
    "Klik",
    () => {
      noise(0, 0.012, 0.5, 3200, 2, true);
      tone(3000, 0, 0.012, 0.15, "square");
    },
  ],
  off: ["Kapalı", null],
};
export const ENDS = {
  chime: [
    "Zil",
    () => {
      [
        [784, 0],
        [988, 0.15],
        [1319, 0.31],
      ].forEach(([f, t]) => {
        tone(f, t, 1, 0.5);
        tone(f * 2, t, 0.55, 0.12);
      });
    },
  ],
  bell: [
    "Çan",
    () => {
      [1, 2.76, 5.4, 8.93].forEach((m, i) => tone(520 * m, 0, 1.8 - i * 0.25, 0.5 / (i + 1)));
    },
  ],
  crystal: [
    "Kristal",
    () => {
      [1568, 2093, 2637, 3136].forEach((f, i) => {
        tone(f, i * 0.09, 1.2, 0.28);
        tone(f * 1.5, i * 0.09, 0.6, 0.07);
      });
    },
  ],
  gong: [
    "Gong",
    () => {
      [1, 1.5, 2.02, 2.76].forEach((m, i) => tone(110 * m, 0, 2.4 - i * 0.3, 0.7 / (i + 1), "sine", null, 0.02));
      noise(0, 0.2, 0.15, 300, 1);
    },
  ],
  harp: [
    "Arp",
    () => {
      [523, 659, 784, 1047, 1319].forEach((f, i) => {
        tone(f, i * 0.08, 0.7, 0.4, "triangle");
        tone(f * 2, i * 0.08, 0.3, 0.08);
      });
    },
  ],
  bird: [
    "Kuş",
    () => {
      tone(2000, 0, 0.12, 0.3, "sine", 3200);
      tone(3200, 0.13, 0.1, 0.3, "sine", 2400);
      tone(2200, 0.28, 0.14, 0.3, "sine", 3400);
    },
  ],
  off: ["Kapalı", null],
};
export const MILES = {
  soft: ["Hafif", () => tone(1046, 0, 0.55, 0.4)],
  bell: ["Küçük çan", () => tone(880, 0, 0.9, 0.4)],
  off: ["Kapalı", null],
};
/** Sessiz zikir modu açıkken uygulama hiç ses çıkarmaz ve kutlama çizmez; titreşim ayara göre sürer */
export let SESSIZ = false;
export function sessizAyarla(v) {
  SESSIZ = !!v;
}
export function tick() {
  if (SESSIZ) return;
  const t = TICKS[S.sTick];
  if (t && t[1]) t[1]();
}
export function chime() {
  if (SESSIZ) return;
  const t = ENDS[S.sEnd];
  if (t && t[1]) t[1]();
}
export function mile() {
  if (SESSIZ) return;
  const t = MILES[S.sMile];
  if (t && t[1]) t[1]();
}
export function ui(k) {
  if (!S.sUi || SESSIZ) return;
  if (k === "tab") tone(900, 0, 0.05, 0.2, "sine", 650);
  else if (k === "fav") tone(1200, 0, 0.1, 0.32, "sine", 1700);
  else if (k === "done") {
    tone(660, 0, 0.12, 0.3);
    tone(990, 0.1, 0.25, 0.3);
  }
}
export function burst(el) {
  if (S.fxEnd === "off" || S.anim !== "full" || !el) return;
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const cx = r.left + r.width / 2,
    cy = r.top + r.height / 2,
    acc = getComputedStyle(document.documentElement).getPropertyValue("--tint").trim() || "#f3cd70",
    cols = ["#f3cd70", "#ffffff", "#f7e7b0", acc],
    cf = S.fxEnd === "confetti",
    N = cf ? 30 : 12;
  for (let i = 0; i < N; i++) {
    const e = document.createElement("i");
    e.style.cssText =
      "position:fixed;z-index:90;pointer-events:none;left:" +
      cx +
      "px;top:" +
      cy +
      "px;background:" +
      cols[i % cols.length] +
      ";border-radius:" +
      (cf ? "2px" : "50%") +
      ";width:" +
      (cf ? 6 : 8) +
      "px;height:" +
      (cf ? 11 : 8) +
      "px";
    document.body.append(e);
    const a = Math.random() * 6.28,
      d = 90 + Math.random() * 140;
    e.animate(
      [
        { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
        {
          transform:
            "translate(" +
            Math.cos(a) * d +
            "px," +
            (Math.sin(a) * d + 70) +
            "px) rotate(" +
            Math.floor(Math.random() * 540) +
            "deg) scale(.6)",
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" },
    ).onfinish = () => e.remove();
  }
}
export function celebrate() {
  if (SESSIZ) return;
  if (S.anim === "off") {
    burst(null);
    return;
  }
  [$("rring"), $("fring")].forEach((e) => {
    e.classList.remove("cel");
    void e.offsetWidth;
    e.classList.add("cel");
  });
  burst($("focus").classList.contains("on") ? $("fring") : $("rring"));
}
export function fx() {
  buzz([1, 1, 1]);
  chime();
  celebrate();
}
export function popEl(e) {
  if (!e || S.anim === "off") return;
  e.classList.remove("pop");
  void e.offsetWidth;
  e.classList.add("pop");
}
export function showNews() {
  sheet("Kalp " + VER + " · Yenilikler", (a) => {
    const g = mk("div", "group");
    [
      ["🪞", "Kendini Tanı", "26 konu: açıklama, örnek, kendine sorular ve küçük bir adım."],
      ["💭", "Düşün", "Düşünce yazıları ile kaynağı belli sözler."],
      [
        "📔",
        "Günlüğüm",
        "Günün sorusu, hedefler, şükür, mektup; haftalık ve aylık değerlendirme. Yalnızca cihazında kalır.",
      ],
      ["▶️", "Zikir seansları", "Farklı zikirleri sıraya diz, bıraktığın yerden sürdür."],
      ["🧭", "Yeni menü", "Altta Kur’an, Zikir ve Kendim; gerisi büyük düğmelerle Menü’de."],
      ["🤲", "İbadet takibi", "İsteğe bağlı: namaz, Kur’an, zikir, dua ve oruç. Menü’den açabilirsin."],
      ["🌙", "Dini günler", "Hicrî tarih, kandiller, Ramazan ve bayramlar; kaç gün kaldığıyla."],
      ["⏰", "Hatırlatmalar", "Ayarlar › Hatırlatma: günün âyeti, dua, Kur’an, Cuma ve kendi eklediklerin."],
      ["🔔", "Vakit hatırlatması", "Namaz ekranından 30 günlük vakitleri telefonunun takvimine ekleyebilirsin."],
      ["🕌", "Namaz vakitleri ve kıble", "Şehrini seç: altı vakit, kalan süre ve kıble yönü. Yaklaşık hesaptır."],
      [
        "📖",
        "Kur’an okuma",
        "114 sûrenin okunuşu ve anlamı, arama, kaldığın yerden devam, favoriler ve hatim takibi. İnternetsiz de çalışır.",
      ],
      [
        "🗂️",
        "Vakte ve konuya göre",
        "Zikir ekranında sabah, akşam, namaz sonrası, günlük, cuma, huzur ve peygamber duaları.",
      ],
      [
        "📚",
        "Kaynak bilgisi",
        "Her zikrin altında kaynağı ve âyet numarası; doğrulanmamış rivayetler açıkça belirtilir.",
      ],
      ["🕰️", "Saatli geçmiş", "İstatistikler’de bir güne dokununca hangi zikri saat kaçta çektiğin görünür."],
      ["📊", "Yeni istatistikler", "Dün, bu yıl, hedef oranı; günlük, haftalık ve aylık grafikler."],
      ["🔢", "Serbest sayaç", "Artık günlük hedefe, seriye ve istatistiklere eklenir."],
      ["🗓️", "Günlük program", "Bir klasörü seçtiğin günlerde ana sayfada göster."],
      ["💾", "Dosyadan geri yükleme", "Ayarlar › Veriler’den yedek dosyanı seçebilirsin."],
    ].forEach(([i, t, d]) => {
      const r = mk("div", "row"),
        ic = mk("div", "ico", i);
      ic.style.background = "var(--fill)";
      const m = mk("div", "rm");
      m.append(mk("div", "", t), mk("div", "rsub", d));
      m.lastChild.style.whiteSpace = "normal";
      r.append(ic, m);
      g.append(r);
    });
    a.append(g);
    const b = mk("button", "full", "Tamam");
    b.onclick = closeSheet;
    a.append(b);
  });
}

export function initFeedback() {
  HX.style.cssText = "position:fixed;left:-80px;top:-80px;width:44px;height:44px;opacity:.01;pointer-events:none";
  HX.innerHTML = '<input type="checkbox" switch tabindex="-1" aria-hidden="true" aria-label="Titreşim">';
  HX.setAttribute("aria-hidden", "true");
  document.body.append(HX);
  ["pointerdown", "touchend", "click"].forEach((ev) =>
    document.addEventListener(
      ev,
      () => {
        if (S.sTick !== "off" || S.sEnd !== "off" || S.sUi) ac();
      },
      { passive: true },
    ),
  );
}
