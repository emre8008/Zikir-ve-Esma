import { arsivle } from "../core/history.ts";
import { isPage } from "../ui/dom.js";
import { $, ICONURI, S, assignBOOT, flush, save, syncFromStorage } from "../core/state.js";
import { cloudInit } from "../services/cloud.js";
import { loadState, normalize } from "../core/schema.js";
import { toastUndo } from "../ui/feedback.js";
import { applyGlass, applyTheme } from "../ui/theme.js";
import { goTab, refresh } from "./navigation.js";
import { autoModeTick, seedModes } from "../modules/settings/modes.js";
import { rollDay } from "../modules/zikir/progress.js";
import { showWelcome } from "./shell.js";
import { paint } from "../modules/zikir/reader.js";

/* PWA bits */
export const BUILD = "multi";
export function pwaSetup() {
  try {
    if (BUILD !== "single") {
      if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
        const had = !!navigator.serviceWorker.controller;
        addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
        // Uygulama günlerce kapanmadan durabilir: geri dönünce en çok saatte bir yeni sürüme bakılır
        let son = Date.now();
        document.addEventListener("visibilitychange", () => {
          if (document.hidden || Date.now() - son < 3600e3) return;
          son = Date.now();
          navigator.serviceWorker
            .getRegistration()
            .then((r) => r && r.update())
            .catch(() => {});
        });
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (had) setTimeout(() => toastUndo("Yeni sürüm hazır.", () => location.reload(), "Yenile"), 400);
        });
      }
      return;
    }
    const m = {
        name: "Kalp",
        short_name: "Kalp",
        display: "standalone",
        background_color: "#0c5c4f",
        theme_color: "#0c5c4f",
        start_url: ".",
        icons: [{ src: ICONURI, sizes: "180x180", type: "image/png" }],
      },
      l = document.createElement("link");
    l.rel = "manifest";
    l.href = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: "application/manifest+json" }));
    document.head.append(l);
  } catch (e) {}
}

/** Simgeye basılı tutunca çıkan kısayollar (manifest.json > shortcuts) */
function kisayol() {
  const k = new URLSearchParams(location.search).get("ac");
  if (k === null) return "";
  history.replaceState(history.state, "", location.pathname);
  return ["quran", "lib", "count", "prayer"].includes(k) ? k : "";
}
export function initPwa() {
  pwaSetup();
  document.addEventListener(
    "pointerdown",
    (e) => {
      const g = e.target.closest(".glass,#tabbar,#dock,.circ,#rring,.cbig");
      if (!g) return;
      const r = g.getBoundingClientRect();
      g.style.setProperty("--mx", e.clientX - r.left + "px");
      g.style.setProperty("--my", e.clientY - r.top + "px");
      g.classList.add("lit");
      const off = () => g.classList.remove("lit");
      addEventListener("pointerup", off, { once: true });
      addEventListener("pointercancel", off, { once: true });
    },
    { passive: true },
  );
  loadState();
  seedModes();
  normalize();
  setTimeout(syncFromStorage, 300);
  setTimeout(() => {
    syncFromStorage();
    assignBOOT(false);
    flush();
    arsivle();
    // Yüklü uygulamada tarayıcıdan veriyi kendiliğinden silmemesini iste
    if (matchMedia("(display-mode: standalone)").matches) navigator.storage?.persist?.().catch(() => {});
  }, 1500);
  showWelcome();
  {
    const bm = S.modes.find((m) => m.id === S.bootMode);
    if (bm) {
      Object.assign(S, JSON.parse(JSON.stringify(bm.s)));
      S.modeId = bm.id;
    }
  }
  applyTheme();
  applyGlass();
  S.lastAuto = "";
  autoModeTick();
  setInterval(() => {
    if (rollDay()) {
      save();
      refresh();
      if ($("p-read").classList.contains("on")) paint();
    }
    autoModeTick();
  }, 60000);
  cloudInit();
  const kisa = kisayol();
  if (kisa) return goTab(kisa);
  goTab(isPage(S.start) ? S.start : S.start === "last" && S.lastTab && S.lastTab !== "set" ? S.lastTab : "today");
}
