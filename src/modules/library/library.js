import { neyGuncelle } from "../../services/ney.ts";
import { grp, lnk } from "../../ui/controls.js";
import { kullan } from "../../core/usage.ts";
import { programAyari } from "../zikir/daily-plan.ts";
import { CATS, I, META, NOTE, ORDER } from "../../content/library.js";
import { $, S, save } from "../../core/state.js";
import { get, target } from "../../core/counts.js";
import { customSheet } from "./custom.js";
import { seansBasi, seansDuzenle, seanslar } from "../zikir/session.ts";
import { renderKisisel } from "../self/journal.ts";
import { TAB, tabTitle, CATV, assignCATV, assignflt, assignq, flt, mk, q, NL } from "../../ui/dom.js";
import { toast } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { goTab, refresh } from "../../app/navigation.js";
import { group } from "../../ui/item-list.js";
import { rank } from "./smart.js";
import { KONU, VAKIT } from "../../content/collections.ts";
import { collCard, renderColl } from "./collections.js";
import { folderSection, renderFavPage } from "./favorites.js";
import { openItem } from "../zikir/reader.js";
import { geceUygula, renderKuranSayfa } from "../quran/reader.ts";
import { renderIbadet } from "../worship/worship.ts";
import { renderGunler } from "../calendar/days.ts";
import { renderSifa } from "../quran/healing.ts";
import { renderHadis } from "../hadith/hadith.ts";

/* Library */
export const nz = (s) =>
  s
    .toLocaleLowerCase("tr")
    .replace(/[âäà]/g, "a")
    .replace(/[îı]/g, "i")
    .replace(/[ûü]/g, "u")
    .replace(/[ôö]/g, "o")
    .replace(/ş/g, "s")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/[’'`´]/g, "")
    .replace(/\s+/g, " ");
export const isDone = (x) => {
  const T = target(x);
  return !!T && (S.today[x.id] || 0) >= T;
};
export function newFolderSheet(after) {
  sheet("Yeni klasör", (a) => {
    const i = mk("input");
    i.type = "text";
    i.placeholder = "Klasör adı (ör. Sabah)";
    i.maxLength = 30;
    const b = mk("button", "full", "Oluştur");
    b.onclick = () => {
      const n = i.value.trim();
      if (!n) {
        toast("Bir ad yazın");
        return;
      }
      const f = { id: "f" + Date.now(), name: n, items: [] };
      S.folders.push(f);
      save();
      closeSheet();
      if (after) after(f);
      else refresh();
    };
    a.append(i, b);
    setTimeout(() => i.focus(), 420);
  });
}
export function folderSheet(id) {
  sheet("Klasöre ekle", (a) => {
    if (S.folders.length) {
      const g = mk("div", "group");
      S.folders.forEach((f) => {
        const has = f.items.includes(id),
          r = mk("button", "row"),
          m = mk("div", "rm");
        m.append(mk("div", "", "📁  " + f.name));
        r.append(m, mk("span", "pill" + (has ? " ok" : ""), has ? "✓ Ekli" : "Ekle"));
        r.onclick = () => {
          if (has) f.items = f.items.filter((y) => y !== id);
          else f.items.push(id);
          save();
          folderSheet(id);
          toast(has ? "Klasörden çıkarıldı" : "Klasöre eklendi");
        };
        g.append(r);
      });
      a.append(g);
    }
    const b = mk("button", "full", "＋ Yeni klasör");
    b.onclick = () =>
      newFolderSheet((f) => {
        f.items.push(id);
        save();
        toast("Klasöre eklendi");
      });
    a.append(b);
  });
}
export function catCard(c) {
  const its = I.filter((x) => x.c === c),
    dn = its.filter(isDone).length,
    b = mk("button", "cc");
  b.dataset.k = c;
  b.style.setProperty("--c", META[c][1]);
  b.append(
    mk("div", "cci", META[c][0]),
    mk("div", "ccn", CATS[c]),
    mk("div", "ccs", its.length + " zikir" + (dn ? " · " + dn + " tamam" : "")),
  );
  const pb = mk("i", "ccp");
  pb.style.width = (its.length ? (dn / its.length) * 100 : 0) + "%";
  b.append(pb);
  b.onclick = () => openCat(c, b);
  return b;
}
export function renderLib() {
  const h = $("lib");
  h.innerHTML = "";
  h.append(mk("h1", "lg", "Zikir"), mk("p", "cap", I.length + " zikir, dua ve âyet · Ahmed Hulûsi, “Dua ve Zikir”"));
  const s = mk("div", "search");
  s.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  const inp = mk("input");
  inp.type = "search";
  inp.placeholder = "Tüm zikirlerde ara";
  inp.value = q;
  s.append(inp);
  const body = mk("div");
  const say = mk("button", "btn", "Serbest sayaç" + (S.free ? " · " + S.free.toLocaleString(NL()) : ""));
  say.style.cssText = "width:100%;margin:0 0 14px";
  say.onclick = () => goTab("count");
  h.append(say, s, body);
  const draw = () => {
    body.innerHTML = "";
    const w = nz(q.trim());
    if (w) {
      const L = rank(w);
      if (!L.length) {
        body.append(mk("div", "empty", "Sonuç bulunamadı"));
        return;
      }
      body.append(mk("div", "sec", L.length + " sonuç"), group(L.slice(0, 80), true));
      return;
    }
    const nf = I.filter((x) => S.fav[x.id]).length,
      fb = mk("button", "cc");
    fb.dataset.k = "fav";
    fb.style.setProperty("--c", "#b45309");
    fb.append(
      mk("div", "cci", "⭐"),
      mk("div", "ccn", "Favoriler"),
      mk("div", "ccs", nf + " favori · " + S.folders.length + " klasör"),
    );
    fb.onclick = () => openCat("fav", fb);
    const sg = mk("div", "ccg"),
      vg = mk("div", "ccg");
    sg.append(fb, ...["kor", ...Object.keys(KONU)].map(collCard));
    vg.append(...Object.keys(VAKIT).map(collCard));
    body.append(
      grp(
        lnk("📖 Kur’an", "114 sûre, okunuş ve anlam", () => goTab("quran")),
        lnk("🕌 Namaz vakitleri ve kıble", "81 il ve ilçeleri", () => goTab("prayer")),
      ),
      ...seanslar(),
      mk("div", "sec", "Vakte göre"),
      vg,
      mk("div", "sec", "Favoriler ve konular"),
      sg,
      mk("div", "sec", "Kitabın bölümleri"),
    );
    const gr = mk("div", "ccg");
    ORDER.forEach((c) => gr.append(catCard(c)));
    body.append(gr);
  };
  inp.oninput = () => {
    assignq(inp.value);
    draw();
  };
  draw();
}
export const CATSTACK = [];
export function backLabel() {
  const p = CATSTACK[CATSTACK.length - 1];
  return p ? (p === "fav" ? "Favoriler" : p.startsWith("f:") ? "Klasör" : "Geri") : tabTitle(TAB);
}
export function openCat(c, el) {
  if (CATV && c !== CATV && $("p-cat").classList.contains("on")) CATSTACK.push(CATV);
  assignCATV(c);
  kullan(c);
  assignflt("all");
  renderCat();
  if (!CATV) return;
  $("cback").lastChild.textContent = backLabel();
  const p = $("p-cat");
  p.classList.toggle("zoom", !!el);
  if (el) {
    const r = el.getBoundingClientRect(),
      pr = $("tabs").getBoundingClientRect();
    p.style.transformOrigin = r.left + r.width / 2 - pr.left + "px " + (r.top + r.height / 2 - pr.top) + "px";
  }
  void p.offsetWidth;
  p.classList.add("on");
}
export function closeCat(force) {
  queueMicrotask(neyGuncelle);
  if (!force && CATSTACK.length) {
    assignCATV(CATSTACK.pop());
    renderCat();
    $("cback").lastChild.textContent = backLabel();
    return;
  }
  CATSTACK.length = 0;
  assignCATV(null);
  $("p-cat").classList.remove("on");
  if (!force && ["quran", "today", "self", "think"].includes(TAB)) refresh();
}
export function renderCat() {
  void neyGuncelle();
  const c = CATV,
    h = $("catb");
  geceUygula();
  if (c === "sifa") {
    renderSifa();
    return;
  }
  delete h.dataset.g;
  if (!c || !c.startsWith("q:")) delete h.dataset.q;
  if (!c || !c.startsWith("d:")) delete h.dataset.d;
  if (c && c.startsWith("d:")) {
    // Silinmiş bir yazının ekranında kalınmasın
    if (!renderKisisel(c.slice(2))) closeCat();
    return;
  }
  if (c && c.startsWith("q:")) {
    renderKuranSayfa(c.slice(2));
    return;
  }
  if (c === "ibadet") {
    renderIbadet();
    return;
  }
  if (c === "gunler") {
    renderGunler();
    return;
  }
  if (c === "hadis") {
    renderHadis();
    return;
  }
  if (c === "fav") {
    renderFavPage();
    return;
  }
  if (c && c.startsWith("k:")) {
    renderColl(c.slice(2));
    return;
  }
  h.innerHTML = "";
  const isF = c.startsWith("f:"),
    fo = isF ? S.folders.find((f) => f.id === c.slice(2)) : null;
  if (isF && !fo) {
    assignCATV(null);
    $("p-cat").classList.remove("on");
    return;
  }
  $("cnt2").textContent = fo ? fo.name : CATS[c];
  if (fo) h.append(mk("h1", "lg", fo.name), mk("p", "cap", "Kendi klasörünüz · " + fo.items.length + " zikir"));
  else {
    const its = I.filter((x) => x.c === c),
      dn = its.filter(isDone).length,
      bn = mk("div", "cban"),
      tx = mk("div");
    bn.style.setProperty("--c", META[c][1]);
    tx.append(
      mk("div", "cbn", CATS[c]),
      mk("div", "cbs", its.length + " zikir" + (dn ? " · " + dn + " bugün tamam" : "")),
    );
    bn.append(mk("div", "cbi", META[c][0]), tx);
    h.append(bn, mk("p", "cap", (NOTE[c] || "").split(/(?<=[.!?])\s/)[0].slice(0, 170)));
  }
  if (c === "u") {
    const nb = mk("button", "btn", "＋ Yeni zikir");
    nb.style.margin = "0 0 14px";
    nb.onclick = () => customSheet();
    h.append(nb);
  }
  if (fo) {
    const L = fo.items.map(get).filter(Boolean);
    if (L.length) {
      h.append(...seansBasi(fo.id), group(L, true), seansDuzenle(fo.id));
      folderSection(h);
    } else {
      const e = mk(
        "div",
        "empty",
        "Henüz zikir yok.\nAşağıdan ekleyebilir ya da bir zikri açıp Aa › “Klasöre ekle” diyebilirsin.",
      );
      e.style.whiteSpace = "pre-line";
      h.append(e, seansDuzenle(fo.id));
    }
    const rn = mk("button", "full", "Yeniden adlandır"),
      dl = mk("button", "full bad", "Klasörü sil");
    rn.onclick = () =>
      sheet("Klasör adı", (a) => {
        const i = mk("input");
        i.type = "text";
        i.value = fo.name;
        i.maxLength = 30;
        const b = mk("button", "full", "Kaydet");
        b.onclick = () => {
          const n = i.value.trim();
          if (!n) return;
          fo.name = n;
          save();
          closeSheet();
          refresh();
        };
        a.append(i, b);
      });
    dl.onclick = () =>
      sheet("Klasör silinsin mi?", (a) => {
        const b = mk("button", "full bad", "Evet, sil");
        b.onclick = () => {
          S.folders = S.folders.filter((f) => f.id !== fo.id);
          save();
          closeSheet();
          closeCat();
          refresh();
        };
        const k = mk("button", "full", "Vazgeç");
        k.onclick = closeSheet;
        a.append(b, k);
      });
    if (fo.items.length) h.append(programAyari(fo, refresh));
    h.append(rn, dl);
    return;
  }
  const FL = [
      ["all", "Hepsi"],
      ["s", "Sayılı"],
      ["z", "Sayısız"],
    ],
    sg = mk("div", "seg"),
    lst = mk("div");
  sg.style.setProperty("--n", 3);
  sg.style.setProperty(
    "--i",
    FL.findIndex((f) => f[0] === flt),
  );
  const fill = () => {
    lst.innerHTML = "";
    const L = I.filter((x) => x.c === c && (flt === "all" || (flt === "s" ? x.n !== 0 : x.n === 0)));
    lst.append(
      L.length
        ? group(L, false, true)
        : mk(
            "div",
            "empty",
            c === "u" ? "Henüz özel zikir yok. Yukarıdaki düğmeyle ekleyin." : "Bu filtrede zikir yok",
          ),
    );
  };
  FL.forEach(([k, t], i) => {
    const b = mk("button", flt === k ? "on" : "", t);
    b.onclick = () => {
      assignflt(k);
      sg.style.setProperty("--i", i);
      [...sg.children].forEach((c2) => c2.classList.toggle("on", c2 === b));
      fill();
    };
    sg.append(b);
  });
  sg.style.marginBottom = "14px";
  h.append(sg, lst);
  fill();
  if (NOTE[c]) h.append(mk("p", "foot", NOTE[c]));
}

export function initLibrary() {
  $("cback").onclick = () => closeCat();
}
