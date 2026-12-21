import { $, S, save } from "../../core/state.js";
import { get, setCount } from "../../core/counts.js";
import { NL, mk } from "../../ui/dom.js";
import { buzz, mile, popEl, tick, toast, toastUndo } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { checkAch, confirmSheet, rollDay } from "./progress.js";
import { renderSub } from "../settings/settings.js";
import { CLOCK, guardOK, lockHint, markProgs, paint } from "./reader.js";

/* Counter tab */
export function symEl() {
  if (S.sym === "custom" && S.symImg) {
    const w = mk("div", "wm"),
      i = document.createElement("img");
    i.src = S.symImg;
    i.alt = "";
    w.append(i);
    return w;
  }
  if (S.sym === "hu") {
    const w = mk("div", "wm");
    w.append(mk("span", "", "هو"));
    return w;
  }
  return null;
}
export function applySym() {
  ["rring", "cbig", "fring"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    el.querySelectorAll(":scope>.wm").forEach((x) => x.remove());
    const w = symEl();
    if (w) el.prepend(w);
  });
}
export function pickSym() {
  const f = document.createElement("input");
  f.type = "file";
  f.accept = "image/*";
  f.onchange = () => {
    const file = f.files && f.files[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      const im = new Image();
      im.onload = () => {
        const m = Math.min(1, 256 / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.width * m));
        c.height = Math.max(1, Math.round(im.height * m));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        S.symImg = c.toDataURL("image/png");
        S.sym = "custom";
        save();
        applySym();
        toast("Sembol kaydedildi");
        renderSub();
      };
      im.onerror = () => toast("Görsel okunamadı");
      im.src = rd.result;
    };
    rd.readAsDataURL(file);
  };
  f.click();
}
export function countSheet(id) {
  sheet("Sayıyı ayarla", (a) => {
    a.append(mk("p", "foot", "Elle saydıysanız (ör. gerçek tespih) bugünkü sayıyı buradan girin."));
    const i = mk("input");
    i.type = "number";
    i.min = 0;
    i.inputMode = "numeric";
    i.value = S.today[id] || 0;
    const b = mk("button", "full", "Kaydet");
    b.onclick = () => {
      const v = Math.max(0, Math.min(1e7, parseInt(i.value) || 0)),
        o = S.today[id] || 0;
      rollDay();
      setCount(id, v);
      const dn = S.day,
        mp = markProgs(get(id));
      save();
      paint();
      closeSheet();
      checkAch();
      if (v !== o)
        toastUndo("Sayı güncellendi", () => {
          setCount(id, o);
          mp.forEach((p) => delete p.done[dn]);
          save();
          paint();
        });
    };
    a.append(i, b);
  });
}
export function renderCount() {
  applySym();
  $("cn").textContent = (S.free || 0).toLocaleString(NL());
}

export function initFreeCounter() {
  $("cnt").addEventListener("click", (e) => {
    if (e.target.closest(".circ")) return;
    if (CLOCK) {
      lockHint();
      return;
    }
    if (!guardOK()) return;
    S.free++;
    buzz(10);
    tick();
    if (S.free % 33 === 0) {
      mile();
      buzz([1, 1, 1]);
    }
    popEl($("cn"));
    $("cbig").classList.add("press");
    setTimeout(() => $("cbig").classList.remove("press"), 90);
    save();
    renderCount();
  });
  $("cminus").onclick = () => {
    S.free = Math.max(0, S.free - 1);
    save();
    renderCount();
  };
  $("creset").onclick = () =>
    confirmSheet("Sayaç sıfırlansın mı?", "Bu sayaç 0’a döner; sonra “Geri al” diyebilirsin.", "Sıfırla", () => {
      const prev = S.free;
      S.free = 0;
      save();
      renderCount();
      if (prev)
        toastUndo("Sayaç sıfırlandı", () => {
          S.free = prev;
          save();
          renderCount();
        });
    });
}
