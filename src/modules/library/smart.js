import { I } from "../../content/library.js";
import { S, save } from "../../core/state.js";
import { target } from "../../core/counts.js";
import { first, mk } from "../../ui/dom.js";
import { toast } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { nz } from "./library.js";
import { closeSub } from "../settings/settings.js";
import { openItem } from "../zikir/reader.js";

/* Akıllı motor (cihaz içi) */
export const TOPICS = {
  Huzur: ["huzur", "sükûn", "sakin", "gönül", "kalp", "rahat", "bunalım", "stres", "iç sıkıntı"],
  Rızık: ["rızık", "borç", "geçim", "bereket", "fakir", "maaş", "ticaret"],
  Korunma: ["korun", "cin", "nazar", "şer", "büyü", "sığın", "muhafaza", "belâ", "düşman"],
  Bağışlanma: ["bağışla", "istiğfar", "tövbe", "günah", "affet"],
  İlim: ["ilim", "öğren", "anlay", "idrak", "kavra", "akıl"],
  Hâcet: ["hâcet", "dilek", "istek", "murat", "dert", "zorluk", "kolaylık", "sıkıntı"],
  Uyku: ["uyku", "yatar", "yatmadan", "gece"],
  Sabır: ["sabır", "sabit", "dayan"],
  Şükür: ["şükür", "hamd", "övgü", "teşekkür"],
  Şifa: ["şifa", "hasta", "sağlık", "derman"],
  Aile: ["çocuk", "evlat", "zürriyet", "aile", "eşler"],
};
export const slotNow = () => {
  const h = new Date().getHours();
  return h < 5 ? "gece" : h < 11 ? "sabah" : h < 17 ? "gunduz" : h < 21 ? "aksam" : "gece";
};
export function prep(x) {
  if (x._t === undefined) {
    x._t = nz(x.t);
    x._m = nz(x.m);
    x._o = nz(x.note || "");
  }
  return x;
}
export function expand(tk) {
  const out = new Set(tk);
  for (const k in TOPICS) {
    const syn = TOPICS[k].map(nz);
    if (tk.some((t) => t.length >= 3 && (nz(k) === t || syn.some((y) => y.startsWith(t) || t.startsWith(y)))))
      syn.forEach((y) => out.add(y));
  }
  return [...out];
}
export function rank(w) {
  const tk = w.split(" ").filter((t) => t.length > 1),
    ex = expand(tk);
  return I.map((x) => {
    prep(x);
    let sc = 0;
    tk.forEach((t) => {
      if (x._t.includes(t)) sc += 4;
      if (x._m.includes(t)) sc += 3;
      if (x._o.includes(t)) sc += 3;
    });
    ex.forEach((t) => {
      if (tk.includes(t)) return;
      if (x._m.includes(t)) sc += 1;
      if (x._o.includes(t)) sc += 1.5;
      if (x._t.includes(t)) sc += 0.8;
    });
    return { x, sc };
  })
    .filter((r) => r.sc > 0)
    .sort((a, b) => b.sc - a.sc)
    .map((r) => r.x);
}
export function recommend(k) {
  const sl = slotNow(),
    Ls = S.slot[sl] || {},
    mx = Math.max(1, ...Object.values(Ls)),
    kw = { sabah: /sabah/i, aksam: /ak[sş]am/i, gece: /gece|yatma|yatar|uyku/i, gunduz: /öğle|gündüz/i }[sl],
    lab = {
      sabah: "Sabah vakti için önerilir",
      aksam: "Akşam vakti için önerilir",
      gece: "Yatmadan önce önerilir",
      gunduz: "Gün içi için önerilir",
    }[sl];
  return I.filter((x) => x.c !== "e")
    .map((x) => {
      let sc = 0,
        why = "";
      const n = S.today[x.id] || 0,
        T = target(x);
      if (T && n >= T) return { x, sc: -99, why: "" };
      if (n > 0 && T) {
        sc += 5;
        why = "Yarım kalan zikrin · " + n + "/" + T;
      }
      if (kw && kw.test(x.note || "")) {
        sc += 4;
        if (!why) why = lab;
      }
      if (Ls[x.id]) {
        sc += 3 * (Ls[x.id] / mx);
        if (!why) why = "Bu saatlerde sık okuyorsun";
      }
      if (S.fav[x.id]) {
        sc += 2;
        if (!why) why = "Favorin";
      }
      if (x.n > 0) sc += 0.3;
      if (!why) why = T ? "Kitaptaki öneri: " + T + " kere" : "Serbest sayım";
      return { x, sc, why };
    })
    .filter((r) => r.sc > 0)
    .sort((a, b) => b.sc - a.sc)
    .slice(0, k);
}
export function asst() {
  sheet("Bugün ne okuyayım?", (a) => {
    const inp = mk("input");
    inp.type = "text";
    inp.placeholder = "Ör. rızık, korunma, huzur, ilim…";
    const ch = mk("div", "chips2");
    ch.style.margin = "10px 0";
    const res = mk("div");
    const run = () => {
      res.innerHTML = "";
      const w = nz(inp.value.trim()),
        L = w ? rank(w).slice(0, 10) : recommend(8).map((r) => r.x);
      if (!L.length) {
        res.append(mk("p", "foot", "Bu konuda öneri bulunamadı."));
        return;
      }
      const g = mk("div", "group");
      L.forEach((x) => {
        const r = mk("button", "row"),
          m = mk("div", "rm");
        m.append(mk("div", "rtt serif", first(x.t)), mk("div", "rsub", first(x.m)));
        r.append(m);
        r.onclick = () => {
          closeSheet();
          openItem(
            x.id,
            L.map((y) => y.id),
          );
        };
        g.append(r);
      });
      res.append(g);
    };
    Object.keys(TOPICS).forEach((k) => {
      const b = mk("button", "", k);
      b.onclick = () => {
        inp.value = k;
        run();
      };
      ch.append(b);
    });
    inp.oninput = run;
    a.append(inp, ch, res);
    run();
  });
}
export function smartRoutine() {
  const rc = recommend(8);
  if (!rc.length) {
    toast("Öneri için biraz veri gerek");
    return;
  }
  const name = "Akıllı · " + { sabah: "Sabah", gunduz: "Gün", aksam: "Akşam", gece: "Gece" }[slotNow()];
  let f = S.folders.find((f) => f.name === name);
  if (!f) {
    f = { id: "f" + Date.now(), name, items: [] };
    S.folders.push(f);
  }
  f.items = rc.map((r) => r.x.id);
  save();
  closeSub();
  toast("Klasör hazır: " + name);
  openItem(f.items[0], f.items, "fav");
}
