import { DEF_S, S, assignS, day, dk, flush, persist, save } from "../../core/state.js";
import { cloudQueue } from "../../services/cloud.js";
import { get, setCount, todayTotal } from "../../core/counts.js";
import { applyAll, isObj, mergeState, normalize, pickKeys, rebuildCustom, sanitize } from "../../core/schema.js";
import { VER, first, mk } from "../../ui/dom.js";
import { toast, toastUndo } from "../../ui/feedback.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { refresh } from "../../app/navigation.js";
import { streak } from "../../ui/item-list.js";
import { SNAPK, seedModes } from "../settings/modes.js";

/* --- istatistik, dışa/içe aktarma --- */
export function statsData() {
  const H = S.hist,
    sum = (n) => {
      let t = 0;
      for (let i = 0; i < n; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        t += H[dk(d)] || 0;
      }
      return t;
    };
  const days = Object.keys(H).filter((k) => H[k] > 0);
  let best = ["", 0];
  days.forEach((k) => {
    if (H[k] > best[1]) best = [k, H[k]];
  });
  return {
    today: todayTotal(),
    week: sum(7),
    month: sum(30),
    total: Object.values(S.all).reduce((a, b) => a + b, 0),
    activeDays: days.length,
    avg: days.length ? Math.round(days.reduce((a, k) => a + H[k], 0) / days.length) : 0,
    best: { date: best[0], n: best[1] },
    streak: streak(),
    bestStreak: Math.max(S.bestStreak || 0, streak()),
  };
}
export const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "short" });
export function exportJSON() {
  return JSON.stringify({
    app: "zikirmatik",
    schema: 2,
    version: VER,
    exportedAt: new Date().toISOString(),
    data: sanitize(S),
  });
}
export function exportCSV() {
  const q = (v) => '"' + String(v).replace(/"/g, '""') + '"',
    rows = ["tarih,zikir_kodu,zikir,sayi"];
  Object.keys(S.log)
    .sort()
    .forEach((d) =>
      Object.entries(S.log[d]).forEach(([id, n]) => {
        const x = get(id);
        rows.push([d, id, q(x ? first(x.t).slice(0, 80) : ""), n].join(","));
      }),
    );
  Object.keys(S.hist)
    .sort()
    .forEach((d) => {
      if (!S.log[d] && S.hist[d]) rows.push([d, "", q("(toplam)"), S.hist[d]].join(","));
    });
  return rows.join("\n");
}
export function downloadText(name, text, mime) {
  try {
    const b = new Blob([text], { type: mime }),
      a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = name;
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 600);
  } catch (e) {
    toast("İndirme bu görünümde desteklenmiyor; kopyalayın");
  }
}
export function importData(text, mode) {
  try {
    const c = String(text || "").trim();
    if (c.length > 4e6) throw new Error("büyük");
    let data;
    if (c.startsWith("ZKR1:")) {
      const z = JSON.parse(decodeURIComponent(escape(atob(c.slice(5).replace(/\s+/g, "")))));
      data = Object.assign({}, pickKeys(z.s, SNAPK), { modes: z.modes, bootMode: z.boot || "" });
    } else {
      const o = JSON.parse(c);
      if (isObj(o) && o.app === "zikirmatik" && isObj(o.data)) data = o.data;
      else if (isObj(o) && (o.hist || o.today || o.all)) data = o;
      else throw new Error("format");
    }
    const R = sanitize(data);
    R.ts = Date.now();
    if (mode === "replace") {
      const base = JSON.parse(JSON.stringify(DEF_S));
      assignS(Object.assign(base, R));
      ["fsAr", "fsTr", "fsMe"].forEach((k) => {
        if (!(k in R)) S[k] = "fs" in R ? R.fs : 1;
      });
      if (S.day !== day()) {
        S.day = day();
        S.today = {};
      }
    } else {
      const L = JSON.parse(JSON.stringify(S));
      Object.assign(S, sanitize(mergeState(L, R, true)));
    }
    S.ts = Date.now();
    rebuildCustom();
    normalize();
    seedModes();
    persist();
    flush();
    cloudQueue();
    applyAll();
    return true;
  } catch (e) {
    toast("Geçersiz yedek");
    return false;
  }
}
export function exportSheet() {
  sheet("Dışa aktar", (a) => {
    const t = mk("textarea");
    t.readOnly = true;
    t.value = exportJSON();
    t.style.height = "110px";
    t.setAttribute("aria-label", "Yedek metni");
    const b1 = mk("button", "full", "JSON’u kopyala");
    b1.onclick = async () => {
      try {
        await navigator.clipboard.writeText(t.value);
        toast("Kopyalandı");
      } catch (e) {
        t.focus();
        t.select();
        toast("Metni seçip kopyalayın");
      }
    };
    const b2 = mk("button", "full", "JSON dosyası indir");
    b2.onclick = () => downloadText("zikirmatik-yedek-" + day() + ".json", t.value, "application/json");
    const b3 = mk("button", "full", "Geçmişi CSV indir");
    b3.onclick = () => downloadText("zikirmatik-gecmis-" + day() + ".csv", "\ufeff" + exportCSV(), "text/csv");
    a.append(
      t,
      b1,
      b2,
      b3,
      mk("p", "foot", "İndirme bu görünümde çalışmazsa JSON’u kopyalayıp bir notlar uygulamasına yapıştırın."),
    );
  });
}
export function importDataSheet() {
  sheet("İçe aktar", (a) => {
    const t = mk("textarea");
    t.placeholder = "Yedek metnini yapıştırın (JSON ya da ZKR1 kodu)";
    t.style.height = "110px";
    t.setAttribute("aria-label", "Yedek metni");
    const m = mk("button", "full", "Birleştir (önerilen)");
    m.onclick = () => {
      if (importData(t.value, "merge")) {
        closeSheet();
        toast("Yedek birleştirildi");
      }
    };
    const r = mk("button", "full bad", "Yerine koy (mevcut veriler silinir)");
    r.onclick = () =>
      sheet("Mevcut veriler silinip yedek yüklensin mi?", (b) => {
        const y = mk("button", "full bad", "Evet, yerine koy");
        y.onclick = () => {
          if (importData(t.value, "replace")) {
            closeSheet();
            toast("Yedek yüklendi");
          }
        };
        const n = mk("button", "full", "Vazgeç");
        n.onclick = closeSheet;
        b.append(y, n);
      });
    a.append(t, m, r);
  });
}
export function resetToday() {
  sheet("Bugünün tüm sayıları sıfırlansın mı?", (a) => {
    a.append(mk("p", "foot", "Bugünkü sayılar silinir ve toplamlarınızdan düşer. Sonra “Geri al” diyebilirsiniz."));
    const b = mk("button", "full bad", "Evet, sıfırla");
    b.onclick = () => {
      const sn = JSON.stringify({ today: S.today, all: S.all, hist: S.hist, log: S.log[S.day] || null });
      Object.keys(S.today).forEach((id) => setCount(id, 0));
      save();
      closeSheet();
      refresh();
      toastUndo("Bugün sıfırlandı", () => {
        const o = JSON.parse(sn);
        S.today = o.today;
        S.all = o.all;
        S.hist = o.hist;
        if (o.log) S.log[S.day] = o.log;
        else delete S.log[S.day];
        save();
        refresh();
      });
    };
    const c = mk("button", "full", "Vazgeç");
    c.onclick = closeSheet;
    a.append(b, c);
  });
}
