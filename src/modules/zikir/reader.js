import { seansYeri } from "./session.ts";
import { sesliBirak, sesliBolum } from "./audio.ts";
import { kaynakKutusu } from "../library/source.ts";
import { anlik, geriKoy } from "../../core/history.ts";
import { CATS, NOTE } from "../../content/library.js";
import { $, S, save } from "../../core/state.js";
import { cur, get, setCount, target, todayTotal } from "../../core/counts.js";
import { customDeleteSheet, customSheet } from "../library/custom.js";
import { CTX, NL, RING, RT, assignCTX, assignRES, assignRT, first, live, mk, setRing } from "../../ui/dom.js";
import {
  SESSIZ,
  buzz,
  celebrate,
  chime,
  mile,
  popEl,
  sessizAyarla,
  tick,
  toast,
  toastSonra,
  toastUndo,
  ui,
} from "../../ui/feedback.js";
import { applyTheme, wake } from "../../ui/theme.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { refresh } from "../../app/navigation.js";
import { slotNow } from "../library/smart.js";
import { SESS, checkAch, confirmSheet, noteSheet, progSheet, rollDay, shareItem, tickSwitch } from "./progress.js";
import { NOTIF, askNotif, showNotif } from "../../services/reminders.js";
import { folderSheet, isDone, nz } from "../library/library.js";
import { applySym, countSheet } from "./free-counter.js";
import { act, segc, slr, srow, swc } from "../../ui/controls.js";

/* Reader */
export function openItem(id, ctx, rt) {
  const was = $("p-read").classList.contains("on");
  assignRT(rt || null);
  assignRES(false);
  S.sel = id;
  assignCTX(ctx && ctx.length ? ctx : [id]);
  S.recent = [id, ...S.recent.filter((x) => x !== id)].slice(0, 10);
  save();
  renderReader(true);
  $("p-read").classList.add("on");
  if (!was) setLock(!!S.lockOpen);
  if (S.wake) wake(true);
}
export function closeReader() {
  if (SESSIZ) closeSessiz();
  $("p-read").classList.remove("on");
  sesliBirak();
  clearTimeout(ALT);
  setLock(false);
  closeSheet();
  refresh();
}
export const hasBes = (x) => nz(x.t).slice(0, 90).includes("bismill");
export function besEl() {
  const b = mk("div", "bes");
  b.append(
    mk("div", "ar", "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"),
    mk("div", "bo serif", "Bismillâhirrahmânirrahîm"),
    mk("div", "bm", "Rahmân ve Rahîm olan Allâh’ın adıyla"),
  );
  return b;
}
export function setFocusText() {
  const x = cur();
  $("fa").textContent = x.ar || "";
  $("fa").style.display = x.ar ? "" : "none";
  $("ftx").textContent = first(x.t);
  $("fbes").style.display = S.bes && !hasBes(x) ? "" : "none";
}
export function renderReader(reset) {
  S.last = { id: S.sel, ts: Date.now() };
  const x = cur(),
    i = CTX.indexOf(x.id);
  if (RT === "seans") seansYeri(x.id);
  $("rpos").textContent = CATS[x.c] + (CTX.length > 1 ? " · " + (i + 1) + "/" + CTX.length : "");
  const p = mk("div", "paper");
  if (S.bes && !hasBes(x)) p.append(besEl());
  p.append(mk("div", "k", CATS[x.c]));
  if (x.ar) {
    const q = mk("p", "arl", x.ar);
    q.dir = "rtl";
    q.lang = "ar";
    p.append(q);
  }
  p.append(mk("p", "ok serif", x.t));
  if (x.m) p.append(mk("h4", "", "Anlamı"), mk("p", "an", x.m));
  const nt = NOTE[x.c],
    ex = [];
  if (x.note) ex.push(mk("div", "note", x.note));
  if (nt) {
    const d2 = mk("details"),
      s2 = mk("summary", "", CATS[x.c] + " hakkında");
    d2.append(s2, mk("p", "", nt));
    ex.push(d2);
  }
  if (S.notes[x.id]) {
    const d = mk("div", "mynote");
    d.append(mk("b", "", "Niyetim"), mk("span", "", S.notes[x.id]));
    p.append(d);
  }
  if (S.calm) {
    if (ex.length) {
      const m = mk("details", "more"),
        sm = mk("summary", "", "Kitap notu ve bilgi");
      m.append(sm, ...ex);
      p.append(m);
    }
  } else ex.forEach((e) => p.append(e));
  sesliBirak(x.id);
  p.append(sesliBolum(x.id, first(x.t)));
  const kay = kaynakKutusu(x.id);
  if (kay) p.append(kay);
  const b = $("rbody");
  b.innerHTML = "";
  b.append(p);
  if (reset) b.scrollTop = 0;
  $("rstar").querySelector(".ti").textContent = S.fav[x.id] ? "★" : "☆";
  $("rstar").querySelector(".ti").style.color = S.fav[x.id] ? "var(--gold)" : "";
  $("rring").innerHTML = RING + '<div class="rnum"><b></b> <span class="of"></span> <span class="rem"></span></div>';
  paint();
  applySym();
}
export const NUM = '<div class="rnum"><b></b> <span class="of"></span> <span class="rem"></span></div>';
export function paint() {
  const x = cur(),
    n = S.today[x.id] || 0,
    T = target(x),
    fin = !!T && n >= T,
    rem = T
      ? n < T
        ? "kalan " + (T - n).toLocaleString(NL())
        : n === T
          ? "tamam ✓"
          : "+" + (n - T).toLocaleString(NL()) + " fazla"
      : "",
    of = T ? "/ " + T.toLocaleString(NL()) : "serbest";
  const fill = (el) => {
    if (!el.querySelector("b")) el.innerHTML = RING + NUM;
    el.classList.toggle("done", fin);
    el.querySelector("b").textContent = n.toLocaleString(NL());
    el.querySelector(".of").textContent = of;
    el.querySelector(".rem").textContent = rem;
    setRing(el, T ? n / T : (n % 100) / 100);
  };
  const rr = $("rring");
  fill(rr);
  rr.setAttribute("aria-label", [n.toLocaleString(NL()) + " " + of, rem].filter(Boolean).join(" ") + ". Say");
  $("rtg").textContent = T ? "Hedef: " + T.toLocaleString(NL()) : "Hedef: serbest";
  const f = $("fring");
  if (f.firstChild) fill(f);
  if (SESSIZ) sessizCiz(n, T, fin, rem, of);
}
export function autoNext() {
  setTimeout(() => {
    const i = CTX.indexOf(S.sel);
    for (let k = 1; k < CTX.length; k++) {
      const x = get(CTX[(i + k) % CTX.length]);
      if (!isDone(x)) {
        S.sel = x.id;
        S.recent = [x.id, ...S.recent.filter((y) => y !== x.id)].slice(0, 10);
        save();
        renderReader(true);
        if ($("focus").classList.contains("on")) setFocusText();
        return;
      }
    }
    toastSonra("Hepsi tamamlandı ✓");
    ui("done");
    if (RT === "sabah" || RT === "aksam") S.af.rout = 1;
    assignRT(null);
  }, 950);
}
export function dayGoalReached(t) {
  setTimeout(() => toastSonra("Günlük hedefin tamamlandı 🎉"), 1300);
  live("Günlük hedef tamamlandı");
  if (S.goalNotif && document.hidden) showNotif("Günlük hedef tamamlandı", "Bugün " + t + " zikir yaptın.");
  if (!S.notifAsked && NOTIF() && Notification.permission === "default")
    setTimeout(() => {
      if (S.notifAsked || SESSIZ) return;
      S.notifAsked = true;
      save();
      askNotif(
        "Günlük hedefini tamamladın! İstersen, hedefini tamamladığında (uygulama arka plandayken) bildirim göstermemizi sağlayabilirsin. İzin vermek zorunda değilsin.",
      );
    }, 3200);
}
export function markProgs(x) {
  const m = [];
  if (isDone(x))
    S.progs.forEach((p) => {
      if (p.item === x.id && !p.done[S.day]) {
        p.done[S.day] = 1;
        m.push(p);
        if (Object.keys(p.done).length >= p.days) {
          S.af.prog = 1;
          setTimeout(() => toastSonra("🎉 Süreç tamamlandı"), 2400);
        }
      }
    });
  return m;
}
/* Her +1 sayımdan sonra ortak işler: günlük hedef, seans, gece rozeti */
export function sayildi() {
  const t = todayTotal();
  if (t - 1 < S.goal && t >= S.goal) dayGoalReached(t);
  SESS.n++;
  if (new Date().getHours() < 4) S.af.night = 1;
}
export function bump(d) {
  rollDay();
  const x = cur(),
    T = target(x),
    b = S.today[x.id] || 0,
    n = Math.max(0, b + d);
  setCount(x.id, n);
  if (d > 0) {
    sayildi();
    markProgs(x);
    const sl = slotNow(),
      sm = (S.slot[sl] = S.slot[sl] || {});
    sm[x.id] = (sm[x.id] || 0) + 1;
    tick();
    if (T && n === T) {
      S.af.goal = 1;
      buzz([1, 1, 1]);
      chime();
      celebrate();
      toast("Tamamlandı ✓");
      live("Hedef tamamlandı");
      if (RT && S.auto) autoNext();
    } else {
      if (n % 33 === 0 && SESSIZ) buzz([1, 1]);
      else buzz(10);
      if (n % 33 === 0) {
        mile();
        live(String(n));
      }
    }
    popEl($("rring").querySelector("b"));
    if ($("focus").classList.contains("on")) popEl($("fring").querySelector("b"));
  }
  save();
  paint();
  checkAch();
}
/* --- Dokunma kilidi ve yanlış dokunma koruması: yalnızca ARTIRMAYI engeller; −1 (geri alma) ve onaylı sıfırlama çalışır --- */
export const GAPS = { off: 0, light: 120, strong: 250 };
export let LOCK = false,
  CLOCK = false,
  LASTTAP = 0,
  LOCKHINT = 0,
  ALT = null;
export const LOCKSVG =
  '<svg class="lk-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/></svg><svg class="lk-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
export function lockHint() {
  const t = Date.now();
  if (t - LOCKHINT > 1600) {
    LOCKHINT = t;
    toast("Kilitli: açmak için kilit simgesine basılı tutun");
  }
}
export function guardOK() {
  const g = GAPS[S.guard] || 0,
    now = performance.now();
  if (g && now - LASTTAP < g) return false;
  LASTTAP = now;
  return true;
}
export function armAutoLock() {
  clearTimeout(ALT);
  const ms = window.__ALMS || (S.autoLock || 0) * 1000;
  if (ms > 0 && !LOCK && $("p-read").classList.contains("on"))
    ALT = setTimeout(() => {
      if ($("p-read").classList.contains("on") && !LOCK) {
        setLock(true);
        toast("Sayaç kilitlendi");
      }
    }, ms);
}
export function setLock(v) {
  LOCK = !!v;
  ["rlock", "flock", "slock"].forEach((i) => {
    const b = $(i);
    b.classList.toggle("on", LOCK);
    b.setAttribute("aria-pressed", String(LOCK));
    b.setAttribute("aria-label", LOCK ? "Kilitli. Açmak için basılı tutun" : "Dokunma kilidi");
  });
  $("p-read").classList.toggle("locked", LOCK);
  $("focus").classList.toggle("locked", LOCK);
  $("sessiz").classList.toggle("locked", LOCK);
  $("fhint").textContent = LOCK ? "Kilitli · kilit simgesine basılı tutarak aç" : "Ekranın herhangi bir yerine dokunun";
  armAutoLock();
}
export function setCLock(v) {
  CLOCK = !!v;
  const b = $("clock");
  b.classList.toggle("on", CLOCK);
  b.setAttribute("aria-pressed", String(CLOCK));
  b.setAttribute("aria-label", CLOCK ? "Kilitli. Açmak için basılı tutun" : "Dokunma kilidi");
  $("cbig").classList.toggle("locked", CLOCK);
}
export function tap() {
  if (LOCK) {
    lockHint();
    return;
  }
  if (!guardOK()) return;
  armAutoLock();
  bump(1);
}
export function bindLock(btn, isLocked, set) {
  let t = null,
    long = false;
  const end = () => {
    clearTimeout(t);
    btn.classList.remove("holding");
  };
  btn.addEventListener("pointerdown", () => {
    long = false;
    if (!isLocked()) return;
    btn.classList.add("holding");
    t = setTimeout(() => {
      long = true;
      btn.classList.remove("holding");
      set(false);
      toast("Kilit açıldı");
    }, 700);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((e) => btn.addEventListener(e, end));
  btn.addEventListener("click", () => {
    if (long) {
      long = false;
      return;
    }
    if (!isLocked()) {
      set(true);
      toast("Kilitlendi · açmak için basılı tutun");
    } else toast("Açmak için basılı tutun");
  });
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
}
export function step(k) {
  const i = CTX.indexOf(S.sel);
  if (CTX.length < 2) return;
  S.sel = CTX[(i + k + CTX.length) % CTX.length];
  S.recent = [S.sel, ...S.recent.filter((x) => x !== S.sel)].slice(0, 10);
  save();
  renderReader(true);
}
export let FDT = null;
export function fdim() {
  const f = $("focus");
  f.classList.remove("dim");
  clearTimeout(FDT);
  FDT = setTimeout(() => f.classList.add("dim"), 5000);
}
/* --- Sessiz zikir modu: ekran kararır, ekranın tamamı tek sayma düğmesidir; ses çıkmaz, titreşim ayara göre sürer ---
   Kayıt alanı eklemez: sayım, kilit ve yanlış dokunma koruması okuma ekranındakiyle aynıdır. */
let SHT = null;
const SESSIZ_ARKA = ["tabs", "tabbar", "p-read"];
export function sessizCiz(n, T, fin, rem, of) {
  const s = $("sessiz"),
    x = cur();
  s.classList.toggle("done", fin);
  $("snum").textContent = n.toLocaleString(NL());
  $("srem").textContent = T ? of + " · " + rem : "serbest";
  const t = $("sadt");
  if (t.dataset.id !== x.id) {
    // Zikrin tamamı: uzunluğa göre yazı küçülür; ekrana sığmazsa alan kaydırılır (dokunuş yine sayar)
    t.dataset.id = x.id;
    t.textContent = x.t;
    const n2 = x.t.length;
    t.className = n2 <= 110 ? "k1" : n2 <= 300 ? "k2" : "k3";
    $("sad").scrollTop = 0;
  }
  sadMaske();
  $("sbig").setAttribute("aria-label", [n.toLocaleString(NL()) + " " + of, rem].filter(Boolean).join(" ") + ". Say");
}
/** Metin sığmıyorsa ve sonuna gelinmediyse altta hafif solma: devamı olduğunu gösterir */
function sadMaske() {
  const a = $("sad");
  a.classList.toggle("tasar", a.scrollTop + a.clientHeight < a.scrollHeight - 2);
}
export function openSessiz() {
  if (SESSIZ) return;
  sessizAyarla(true);
  sesliBirak("");
  $("focus").classList.remove("on");
  document.body.classList.add("sessiz-on");
  $("sessiz").classList.add("on");
  SESSIZ_ARKA.forEach((i) => ($(i).inert = true));
  setLock(LOCK);
  paint();
  wake(true);
  const h = $("shint");
  h.classList.remove("gone");
  clearTimeout(SHT);
  SHT = setTimeout(() => h.classList.add("gone"), 3500);
  $("sbig").focus({ preventScroll: true });
}
export function closeSessiz() {
  if (!SESSIZ) return;
  sessizAyarla(false);
  clearTimeout(SHT);
  document.body.classList.remove("sessiz-on");
  $("sessiz").classList.remove("on");
  SESSIZ_ARKA.forEach((i) => ($(i).inert = false));
  const r = $("p-read").classList.contains("on");
  wake(S.wake && r);
  if (r) $("rsessiz").focus({ preventScroll: true });
}
export function closeFocus() {
  $("focus").classList.remove("on");
  wake(S.wake && $("p-read").classList.contains("on"));
  renderReader();
}

export function initReader() {
  $("rclose").onclick = closeReader;
  ["rlock", "flock", "clock", "slock"].forEach((i) => {
    $(i).innerHTML = LOCKSVG;
  });
  $("rlock").insertAdjacentHTML("beforeend", '<span class="tl">Kilit</span>');
  bindLock($("slock"), () => LOCK, setLock);
  $("rsessiz").onclick = openSessiz;
  $("sbig").onclick = tap;
  $("sad").onclick = tap;
  $("sad").addEventListener("scroll", sadMaske, { passive: true });
  $("sx").onclick = closeSessiz;
  $("sminus").onclick = () => bump(-1);
  bindLock($("rlock"), () => LOCK, setLock);
  bindLock($("flock"), () => LOCK, setLock);
  bindLock($("clock"), () => CLOCK, setCLock);
  $("rring").onclick = tap;
  $("rminus").onclick = () => bump(-1);
  $("rreset").onclick = () =>
    confirmSheet(
      "Bu zikrin bugünkü sayısı sıfırlansın mı?",
      "Bugünkü sayı silinir; sonra “Geri al” diyebilirsin.",
      "Sıfırla",
      () => {
        const x = cur(),
          prev = S.today[x.id] || 0,
          eski = anlik(x.id);
        setCount(x.id, 0);
        save();
        paint();
        if (prev)
          toastUndo("Sayı sıfırlandı", () => {
            setCount(x.id, prev);
            geriKoy(x.id, eski);
            save();
            paint();
          });
      },
    );
  $("rstar").onclick = () => {
    const id = S.sel;
    if (S.fav[id]) delete S.fav[id];
    else S.fav[id] = 1;
    save();
    renderReader();
    if (S.fav[id]) ui("fav");
    toast(S.fav[id] ? "Favorilere eklendi" : "Favorilerden çıkarıldı");
  };
  $("rnext").onclick = () => step(1);
  $("rprev").onclick = () => step(-1);
  (function () {
    let x0 = 0,
      y0 = 0;
    const b = $("rbody");
    b.addEventListener(
      "touchstart",
      (e) => {
        x0 = e.touches[0].clientX;
        y0 = e.touches[0].clientY;
      },
      { passive: true },
    );
    b.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - x0,
          dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 70 && Math.abs(dy) < 45) step(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
  })();
  $("rtg").onclick = () => {
    const x = cur();
    sheet("Hedef", (a) => {
      const P = [[0, "Serbest"]];
      if (x.n > 0) P.push([x.n, "Kitap: " + x.n]);
      [7, 33, 99, 100, 313, 500, 1000, 3600].forEach((v) => {
        if (!P.some((p) => p[0] === v)) P.push([v, String(v)]);
      });
      const g = mk("div", "presets");
      P.forEach(([v, t]) => {
        const b = mk("button", target(x) === v ? "on" : "", t);
        b.onclick = () => {
          S.tg[x.id] = v;
          save();
          paint();
          closeSheet();
        };
        g.append(b);
      });
      a.append(g);
      const i = mk("input");
      i.type = "number";
      i.min = 0;
      i.inputMode = "numeric";
      i.placeholder = "Özel sayı yazın";
      i.onchange = () => {
        S.tg[x.id] = Math.max(0, parseInt(i.value) || 0);
        save();
        paint();
        closeSheet();
      };
      a.append(i);
    });
  };
  $("raa").onclick = () =>
    sheet("Seçenekler", (a) => {
      const g = mk("div", "group");
      if (LOCK)
        g.append(
          act("🔓  Kilidi aç", () => {
            setLock(false);
            closeSheet();
            toast("Kilit açıldı");
          }),
        );
      g.append(
        srow("Titreşim", swc("vib"), "Dokunuş geri bildirimi"),
        srow("Tık sesi", tickSwitch(), "Her dokunuşta hafif ses"),
        act("📁  Klasöre ekle…", () => folderSheet(S.sel)),
        act("📝  Niyet / not…", () => noteSheet(S.sel)),
        act("🗓️  Süreç başlat (19 / 40 / 80 gün)…", () => progSheet(S.sel)),
        act("✏️  Sayıyı düzenle…", () => countSheet(S.sel)),
        ...(cur().c === "u"
          ? [
              act("✏️  Zikri düzenle…", () => customSheet(S.sel)),
              act("🗑️  Zikri sil…", () => customDeleteSheet(S.sel), true),
            ]
          : []),
        act("↗︎  Paylaş", () => shareItem(S.sel)),
      );
      const SZ = ["Küçük", "Orta", "Büyük", "Çok büyük"];
      g.append(
        slr("Arapça yazı boyutu", "fsAr", 0, 3, applyTheme, (v) => SZ[v]),
        slr("Okunuş yazı boyutu", "fsTr", 0, 3, applyTheme, (v) => SZ[v]),
        slr("Anlam yazı boyutu", "fsMe", 0, 3, applyTheme, (v) => SZ[v]),
      );
      let r;
      r = mk("div", "row");
      r.style.display = "block";
      const sp = segc(
        [
          ["c", "Krem kâğıt"],
          ["w", "Beyaz"],
        ],
        "paper",
        applyTheme,
      );
      sp.style.marginTop = "8px";
      r.append(mk("div", "", "Zemin"), sp);
      g.append(r);
      a.append(g);
    });
  /* Focus */
  $("fring").innerHTML =
    RING +
    '<div class="rnum" style="position:relative"><b></b> <span class="of"></span> <span class="rem"></span></div>';
  applySym();
  $("rfocus").onclick = () => {
    setFocusText();
    $("focus").classList.add("on");
    setLock(LOCK);
    paint();
    wake(true);
    fdim();
  };
  $("focus").addEventListener("pointerdown", fdim);
  $("fx").onclick = closeFocus;
  $("focus").addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    tap();
  });
  $("fminus").onclick = () => bump(-1);
  $("freset").onclick = () => $("rreset").onclick();
}
