import { zikriSil } from "../../core/history.ts";
import { I } from "../../content/library.js";
import { $, S, save } from "../../core/state.js";
import { get, todayTotal } from "../../core/counts.js";
import { first, mk } from "../../ui/dom.js";
import { toast } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { refresh } from "../../app/navigation.js";
import { closeReader, renderReader } from "../zikir/reader.js";

/* --- özel zikir --- */
export function customSave(id, v) {
  const t = String((v && v.t) || "")
      .trim()
      .slice(0, 400),
    m = String((v && v.m) || "")
      .trim()
      .slice(0, 600),
    ar = String((v && v.ar) || "")
      .trim()
      .slice(0, 600),
    n = Math.max(0, Math.min(100000, Math.floor(+(v && v.n) || 0)));
  if (!t) {
    toast("Zikir metni boş olamaz");
    return null;
  }
  if (S.custom.find((c) => c.id !== id && c.t.toLowerCase() === t.toLowerCase())) {
    toast("Bu zikir zaten var");
    return null;
  }
  if (id) {
    const c = S.custom.find((x) => x.id === id);
    if (!c) return null;
    c.t = t;
    c.m = m;
    c.ar = ar;
    c.n = n;
    const it = get(id);
    if (it) {
      it.t = t;
      it.m = m;
      it.ar = ar;
      it.n = n;
      it._t = undefined;
    }
    delete S.tg[id];
  } else {
    if (S.custom.length >= 500) {
      toast("En fazla 500 özel zikir");
      return null;
    }
    id = "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    S.custom.push({ id, t, m, ar, n });
    I.push({ c: "u", id, t, m, ar, n, note: "" });
  }
  save();
  return id;
}
export function customDelete(id) {
  const i = S.custom.findIndex((c) => c.id === id);
  if (i < 0) return;
  S.custom.splice(i, 1);
  const j = I.findIndex((x) => x.id === id);
  if (j >= 0) I.splice(j, 1);
  delete S.fav[id];
  delete S.notes[id];
  delete S.tg[id];
  delete S.today[id];
  delete S.all[id];
  S.folders.forEach((f) => {
    f.items = f.items.filter((x) => x !== id);
  });
  S.progs = S.progs.filter((p) => p.item !== id);
  S.recent = S.recent.filter((x) => x !== id);
  Object.keys(S.log).forEach((d) => delete S.log[d][id]);
  zikriSil(id).catch(() => {});
  if (S.sel === id) S.sel = I[0].id;
  S.hist[S.day] = todayTotal();
  save();
}
export function customSheet(id) {
  const c = id ? S.custom.find((x) => x.id === id) : null;
  sheet(c ? "Zikri düzenle" : "Yeni zikir", (a) => {
    const t = mk("textarea");
    t.placeholder = "Zikir metni / okunuşu";
    t.maxLength = 400;
    t.value = c ? c.t : "";
    t.style.height = "90px";
    t.setAttribute("aria-label", "Zikir metni");
    const ar = mk("textarea");
    ar.placeholder = "Arapça yazılışı (isteğe bağlı)";
    ar.maxLength = 600;
    ar.value = c ? c.ar || "" : "";
    ar.dir = "rtl";
    ar.lang = "ar";
    ar.style.height = "64px";
    ar.setAttribute("aria-label", "Arapça metin");
    const m = mk("textarea");
    m.placeholder = "Anlamı veya notu (isteğe bağlı)";
    m.maxLength = 600;
    m.value = c ? c.m : "";
    m.style.height = "70px";
    m.setAttribute("aria-label", "Anlam");
    const g = mk("div", "presets"),
      inp = mk("input");
    inp.type = "number";
    inp.min = 0;
    inp.max = 100000;
    inp.inputMode = "numeric";
    inp.value = c ? c.n : 33;
    inp.setAttribute("aria-label", "Hedef sayısı");
    [
      [33, "33"],
      [99, "99"],
      [100, "100"],
      [0, "Serbest"],
    ].forEach(([v, l]) => {
      const b = mk("button", "", l);
      b.onclick = () => {
        inp.value = v;
        [...g.children].forEach((x) => x.classList.toggle("on", x === b));
      };
      g.append(b);
    });
    const sv = mk("button", "full", c ? "Kaydet" : "Ekle");
    sv.onclick = () => {
      const r = customSave(id || null, { t: t.value, ar: ar.value, m: m.value, n: inp.value });
      if (r) {
        closeSheet();
        toast(c ? "Güncellendi" : "Zikir eklendi");
        refresh();
        if (c && $("p-read").classList.contains("on")) renderReader();
      }
    };
    a.append(ar, t, m, mk("p", "foot", "Hedef"), g, inp, sv);
  });
}
export function customDeleteSheet(id) {
  const x = get(id);
  if (!x) return;
  sheet("Bu zikir silinsin mi?", (a) => {
    a.append(mk("p", "foot", first(x.t).slice(0, 80) + " · favori, klasör ve süreç kayıtlarından da kaldırılır."));
    const b = mk("button", "full bad", "Evet, sil");
    b.onclick = () => {
      customDelete(id);
      closeSheet();
      if ($("p-read").classList.contains("on")) closeReader();
      else refresh();
      toast("Zikir silindi");
    };
    const c = mk("button", "full", "Vazgeç");
    c.onclick = closeSheet;
    a.append(b, c);
  });
}
