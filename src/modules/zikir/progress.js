import { kaynakSatiri } from "../library/source.ts";
import { arsivle } from "../../core/history.ts";
import { S, day, dk, flush, save, syncFromStorage } from "../../core/state.js";
import { cloudSave } from "../../services/cloud.js";
import { get, target } from "../../core/counts.js";
import { HID, TAB, assignHID, assignRES, first, mk } from "../../ui/dom.js";
import { toast, toastSonra, ui } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { refresh } from "../../app/navigation.js";
import { streak } from "../../ui/item-list.js";
import { renderToday } from "../home/home.js";
import { autoModeTick } from "../settings/modes.js";
import { showWelcome } from "../../app/shell.js";
import { markProgs, openItem, renderReader } from "./reader.js";

export function noteSheet(id) {
  sheet("Niyet / not", (a) => {
    const t = mk("textarea");
    t.placeholder = "Bu zikri hangi niyetle okuyorsun?";
    t.value = S.notes[id] || "";
    const sv = mk("button", "full", "Kaydet");
    sv.onclick = () => {
      const v = t.value.trim();
      if (v) S.notes[id] = v;
      else delete S.notes[id];
      save();
      closeSheet();
      renderReader();
      checkAch();
    };
    a.append(t, sv);
    if (S.notes[id]) {
      const d = mk("button", "full bad", "Notu sil");
      d.onclick = () => {
        delete S.notes[id];
        save();
        closeSheet();
        renderReader();
      };
      a.append(d);
    }
  });
}
export function shareItem(id) {
  const x = get(id),
    t = first(x.t) + "\n\n" + x.m + "\n\n— " + kaynakSatiri(id) + "Kalp";
  closeSheet();
  if (navigator.share) navigator.share({ text: t }).catch(() => {});
  else if (navigator.clipboard)
    navigator.clipboard
      .writeText(t)
      .then(() => toast("Metin kopyalandı"))
      .catch(() => toast("Paylaşım desteklenmiyor"));
  else toast("Paylaşım desteklenmiyor");
}
export const dayDiff = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 864e5);
export function progInfo(p) {
  const idx = dayDiff(p.start, S.day);
  let missed = false;
  for (let i = 0; i < Math.min(idx, p.days); i++) {
    const d = new Date(p.start + "T00:00:00");
    d.setDate(d.getDate() + i);
    if (!p.done[dk(d)]) {
      missed = true;
      break;
    }
  }
  const n = Object.keys(p.done).length;
  return { idx, n, missed, complete: n >= p.days };
}
export function progSheet(id) {
  sheet("Süreç başlat", (a) => {
    a.append(
      mk(
        "p",
        "foot",
        "Kitap bazı zikirleri 19, 40 veya 80 gün aralıksız önerir. Her gün hedef dolunca o gün işaretlenir; bir gün atlanırsa süreç “kesildi” görünür.",
      ),
    );
    const g = mk("div", "presets");
    [7, 19, 40, 80].forEach((n) => {
      const b = mk("button", "", n + " gün");
      b.onclick = () => {
        const x = get(id);
        if (!target(x)) S.tg[id] = 33;
        S.progs.push({ id: "p" + Date.now(), item: id, days: n, start: S.day, done: {} });
        markProgs(x);
        save();
        closeSheet();
        toast("Süreç başladı · " + n + " gün");
        checkAch();
      };
      g.append(b);
    });
    a.append(g);
  });
}
export function progMenu(p) {
  const x = get(p.item);
  sheet(first(x.t), (a) => {
    const go = mk("button", "full", "Zikre git");
    go.onclick = () => {
      closeSheet();
      openItem(p.item, [p.item]);
    };
    const rs = mk("button", "full", "Yeniden başlat");
    rs.onclick = () => {
      p.start = S.day;
      p.done = {};
      save();
      closeSheet();
      refresh();
    };
    const dl = mk("button", "full bad", "Süreci sil");
    dl.onclick = () => {
      S.progs = S.progs.filter((y) => y.id !== p.id);
      save();
      closeSheet();
      refresh();
    };
    a.append(go, rs, dl);
  });
}
export const totalAll = () => Object.values(S.all).reduce((a, b) => a + b, 0);
export const ACH = [
  ["first", "İlk adım", "İlk zikrini say", "🌱", () => totalAll() >= 1],
  ["h100", "Yüzlük", "Toplam 100 zikir", "📿", () => totalAll() >= 100],
  ["k1", "Bin", "Toplam 1.000 zikir", "✨", () => totalAll() >= 1000],
  ["k10", "On bin", "Toplam 10.000 zikir", "🌟", () => totalAll() >= 10000],
  ["goal", "İlk hedef", "Bir zikrin hedefini tamamla", "🎯", () => !!S.af.goal],
  ["s3", "3 gün", "3 günlük seri", "🔥", () => (S.bestStreak || 0) >= 3],
  ["s7", "Bir hafta", "7 günlük seri", "🌙", () => (S.bestStreak || 0) >= 7],
  ["s40", "Kırk gün", "40 günlük seri", "🏔️", () => (S.bestStreak || 0) >= 40],
  ["rout", "Rutin", "Sabah ya da akşam rutinini bitir", "🌅", () => !!S.af.rout],
  ["night", "Gece kuşu", "Gece 00:00–04:00 arası zikir", "🦉", () => !!S.af.night],
  ["fold", "Koleksiyoncu", "3 klasör oluştur", "🗂️", () => S.folders.length >= 3],
  ["mode", "Renk ustası", "2 kendi modunu kaydet", "🎨", () => S.modes.filter((m) => m.id[0] === "u").length >= 2],
  ["prog", "Sebat", "Bir süreci tamamla", "🏆", () => !!S.af.prog],
  ["note", "Niyet", "Bir zikre niyet notu yaz", "📝", () => Object.keys(S.notes).length >= 1],
];
export function checkAch() {
  S.bestStreak = Math.max(S.bestStreak || 0, streak());
  const q = [];
  ACH.forEach((a) => {
    if (!S.ach[a[0]] && a[4]()) {
      S.ach[a[0]] = Date.now();
      q.push(a);
    }
  });
  if (q.length) {
    save();
    setTimeout(() => {
      toastSonra("🏅 " + q[0][1] + (q.length > 1 ? " +" + (q.length - 1) : ""));
      ui("done");
    }, 1900);
  }
}
export let SESS = { t: Date.now(), n: 0 };
export function rollDay() {
  if (S.day === day()) return false;
  S.day = day();
  S.today = {};
  setTimeout(arsivle, 0);
  return true;
}
export function endSess() {
  const d = Date.now() - SESS.t;
  if (d > 5000 || SESS.n > 0) {
    S.lastSess = { ms: d, n: SESS.n, ts: Date.now() };
    S.totalMs = (S.totalMs || 0) + d;
    S.sessions = (S.sessions || 0) + 1;
    save();
  }
  flush();
  cloudSave();
  SESS = { t: Date.now(), n: 0 };
}
export function confirmSheet(title, msg, okLabel, fn, destructive) {
  sheet(title, (a) => {
    if (msg) a.append(mk("p", "foot", msg));
    const b = mk("button", "full" + (destructive === false ? "" : " bad"), okLabel);
    b.onclick = () => {
      closeSheet();
      fn();
    };
    const c = mk("button", "full", "Vazgeç");
    c.onclick = closeSheet;
    a.append(b, c);
  });
}
export function tickSwitch() {
  const sw = mk("button", "sw" + (S.sTick !== "off" ? " on" : ""));
  sw.setAttribute("role", "switch");
  sw.onclick = () => {
    if (S.sTick === "off") S.sTick = window.__tickPrev || "soft";
    else {
      window.__tickPrev = S.sTick;
      S.sTick = "off";
    }
    sw.classList.toggle("on", S.sTick !== "off");
    save();
  };
  return sw;
}

export function initProgress() {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      assignHID(Date.now());
      endSess();
    } else {
      SESS = { t: Date.now(), n: 0 };
      syncFromStorage();
      if (rollDay()) {
        save();
        refresh();
      }
      // Kısa aradan dönünce ve bir şey yazarken açılış ekranı araya girmesin
      if (HID && Date.now() - HID > 1800000 && !document.querySelector("#p-cat.on .dform")) showWelcome();
      assignRES(true);
      autoModeTick();
      if (TAB === "today") renderToday();
    }
  });
  addEventListener("pagehide", endSess);
}
