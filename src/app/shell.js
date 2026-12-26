import { goTab } from "./navigation.js";
import { $, S } from "../core/state.js";
import { simdikiSoz } from "../core/soz-sirasi.ts";
import { KALP, mk, PARENT, TAB, VER, assignWEL } from "../ui/dom.js";
import { toast, toastUndo } from "../ui/feedback.js";
import { closeSheet } from "../ui/sheet.js";
import { closeCat } from "../modules/library/library.js";
import { closeSub } from "../modules/settings/settings.js";
import { closeFocus, closeReader, closeSessiz } from "../modules/zikir/reader.js";
import { BUILD } from "./pwa.js";

export function showWelcome(force) {
  if (!S.welcome && !force) return;
  assignWEL(true);
  const w = $("welcome");
  $("wlogo").innerHTML = KALP;
  // Her açılışta başka bir gönül sözü; Ana Sayfa’daki kartta da aynı söz durur
  const x = simdikiSoz(60_000);
  $("wdus").replaceChildren(mk("p", "serif", x.t), mk("small", "", x.kim));
  w.classList.remove("out");
  w.classList.add("on");
  const b = $("wbar");
  b.style.transition = "none";
  b.style.width = "0";
  void b.offsetWidth;
  b.style.transition = "width 5s linear";
  b.style.width = "100%";
  clearTimeout(showWelcome.t);
  showWelcome.t = setTimeout(closeWelcome, 5000);
}
export function closeWelcome() {
  clearTimeout(showWelcome.t);
  const w = $("welcome");
  if (!w.classList.contains("on")) return;
  w.classList.add("out");
  setTimeout(() => {
    w.classList.remove("on", "out");
    assignWEL(false);
  }, 450);
}
/* Geri tuşu ve Esc: açık katmanları üstten kapatır */
export function topLayer() {
  if ($("onb") && $("onb").classList.contains("on")) return "onb";
  if ($("welcome").classList.contains("on")) return "welcome";
  if ($("asheet").classList.contains("on")) return "sheet";
  if ($("sessiz").classList.contains("on")) return "sessiz";
  if ($("focus").classList.contains("on")) return "focus";
  if ($("p-read").classList.contains("on")) return "read";
  if ($("p-sub").classList.contains("on")) return "sub";
  if ($("p-cat").classList.contains("on")) return "cat";
  if (PARENT[TAB]) return "tab";
  return null;
}
/** Kenardan kaydırma ile geri: alt sayfalar (liste, ayar, alt ekran). Okuma ekranında yatay kaydırma zikir değiştirir; orada çalışmaz. */
export const KENAR = 28;
const GERI_KATMAN = ["cat", "sub", "tab"];
/** Tarayıcının ya da telefonun kendi geri hareketi kaydırmayla aynı anda gelirse ikinci katman kapanmasın */
let sonKenar = 0,
  sonPop = 0;
export function kenarGeri(x0, y0, x1, y1) {
  if (x0 > KENAR || x1 - x0 < 70 || Math.abs(y1 - y0) > 60) return null;
  if (!GERI_KATMAN.includes(topLayer() || "")) return null;
  if (Date.now() - sonPop < 600) return null;
  sonKenar = Date.now();
  return closeTop();
}
export function closeTop() {
  const t = topLayer();
  if (t === "welcome") closeWelcome();
  else if (t === "sheet") closeSheet();
  else if (t === "sessiz") closeSessiz();
  else if (t === "focus") closeFocus();
  else if (t === "read") closeReader();
  else if (t === "sub") closeSub();
  else if (t === "cat") closeCat();
  else if (t === "tab") goTab(PARENT[TAB]);
  return t;
}
export function armBack() {
  try {
    history.pushState({ zk: 1 }, "");
  } catch (e) {}
}
export async function checkUpdate() {
  try {
    if (BUILD === "single" || !("serviceWorker" in navigator)) {
      toast("Bu sürüm otomatik güncellenir (Kalp " + VER + ")");
      return;
    }
    const r = await navigator.serviceWorker.getRegistration();
    if (!r) {
      toast("Çevrimdışı önbellek yok; sayfayı yenileyin");
      return;
    }
    toast("Denetleniyor…");
    let yeni = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => (yeni = true), { once: true });
    await r.update();
    setTimeout(() => {
      if (r.installing) toast("Yeni sürüm iniyor…");
      else if (yeni || r.waiting) toastUndo("Yeni sürüm hazır.", () => location.reload(), "Yenile");
      else toast("Güncel: Kalp " + VER);
    }, 1500);
  } catch (e) {
    toast("Güncelleme denetlenemedi (çevrimdışı olabilir)");
  }
}
export function fitDock() {
  const d = $("dock"),
    b = $("rbody");
  if (d && d.offsetHeight && b) b.style.paddingBottom = d.offsetHeight + 26 + "px";
}

export function initShell() {
  $("welcome").addEventListener("click", closeWelcome);
  window.addEventListener("error", () => {
    if (!window.__eh) {
      window.__eh = 1;
      try {
        toast("Küçük bir sorun oldu; verileriniz korunuyor");
      } catch (e) {}
    }
  });
  try {
    history.replaceState({ zk: 0 }, "");
    armBack();
  } catch (e) {}
  addEventListener("popstate", () => {
    sonPop = Date.now();
    if (sonPop - sonKenar < 600) return armBack();
    if (closeTop()) armBack();
  });
  let kx = -1,
    ky = 0;
  document.addEventListener(
    "touchstart",
    (e) => {
      const d = e.touches[0];
      kx = e.touches.length === 1 && d.clientX <= KENAR ? d.clientX : -1;
      ky = d.clientY;
    },
    { passive: true },
  );
  document.addEventListener(
    "touchend",
    (e) => {
      if (kx < 0) return;
      const d = e.changedTouches[0];
      kenarGeri(kx, ky, d.clientX, d.clientY);
      kx = -1;
    },
    { passive: true },
  );
  document.addEventListener("touchcancel", () => (kx = -1), { passive: true });
  /* Ana ekranda geri basıldıktan sonra yeniden katman açılırsa geri tuşu uygulamadan çıkmasın */
  document.addEventListener(
    "click",
    () =>
      setTimeout(() => {
        if (topLayer() && !(history.state && history.state.zk === 1)) armBack();
      }, 100),
    true,
  );
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeTop();
  });
  if (window.ResizeObserver) new ResizeObserver(fitDock).observe($("dock"));
  addEventListener("resize", fitDock);
}
