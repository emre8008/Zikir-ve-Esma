import { arsivle, arsivOku, arsivYaz, temizArsiv } from "../../core/history.ts";
import { defter, defterBirlestir, defterYaz, temizDefter } from "../../core/journal.ts";
import { aralik, gunOnce, hedefOrani } from "./summary.ts";
import { DEF_S, S, assignS, day, dk, flush, persist, save } from "../../core/state.js";
import { cloudQueue } from "../../services/cloud.js";
import { adOf, setCount, todayTotal } from "../../core/counts.js";
import { applyAll, isObj, mergeState, normalize, pickKeys, rebuildCustom, sanitize } from "../../core/schema.js";
import { VER, mk } from "../../ui/dom.js";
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
    yesterday: H[dk(gunOnce(1))] || 0,
    year: aralik(new Date(new Date().getFullYear(), 0, 1), new Date()),
    goalRate: hedefOrani(),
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
/** Arşiv verilirse yedeğe geçmiş günlerin ayrıntısı da girer */
export function exportJSON(arsiv) {
  return JSON.stringify({
    app: "zikirmatik",
    schema: 3,
    version: VER,
    exportedAt: new Date().toISOString(),
    data: sanitize(S),
    defter: defter(),
    ...(arsiv ? { arsiv } : {}),
  });
}
export function exportCSV(arsiv) {
  const log = { ...(arsiv ? arsiv.gunler : {}), ...S.log };
  const q = (v) => '"' + String(v).replace(/"/g, '""') + '"',
    rows = ["tarih,zikir_kodu,zikir,sayi"];
  Object.keys(log)
    .sort()
    .forEach((d) =>
      Object.entries(log[d]).forEach(([id, n]) => {
        rows.push([d, id, q(adOf(id).slice(0, 80)), n].join(","));
      }),
    );
  Object.keys(S.hist)
    .sort()
    .forEach((d) => {
      if (!log[d] && S.hist[d]) rows.push([d, "", q("(toplam)"), S.hist[d]].join(","));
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
    if (c.length > 4e7) throw new Error("büyük");
    let data,
      arsiv = null,
      yazi = null;
    if (c.startsWith("ZKR1:")) {
      const z = JSON.parse(decodeURIComponent(escape(atob(c.slice(5).replace(/\s+/g, "")))));
      data = Object.assign({}, pickKeys(z.s, SNAPK), { modes: z.modes, bootMode: z.boot || "" });
    } else {
      const o = JSON.parse(c);
      if (isObj(o) && o.app === "zikirmatik" && isObj(o.data)) {
        data = o.data;
        arsiv = temizArsiv(o.arsiv);
        // Eski yedeklerde yazı yoktur; o zaman “Yerine koy” da buradaki yazılara dokunmaz
        if (Array.isArray(o.defter)) yazi = temizDefter(o.defter);
      } else if (isObj(o) && (o.hist || o.today || o.all)) data = o;
      else throw new Error("format");
    }
    // Yazılar sığmazsa hiçbir şey değişmesin diye önce onlar yazılır
    if (yazi && !defterYaz(mode === "replace" ? yazi : defterBirlestir(defter(), yazi))) {
      toast("Yedekteki yazılar için yer yok; hiçbir şey değiştirilmedi");
      return false;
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
    if (arsiv || mode === "replace")
      arsivYaz(arsiv || temizArsiv(null), mode === "replace")
        .then(arsivle)
        .catch(() => toast("Sayılar yüklendi; eski günlerin ayrıntısı yazılamadı"));
    return true;
  } catch (e) {
    toast("Geçersiz yedek");
    return false;
  }
}
export async function exportSheet() {
  let ars = null;
  try {
    ars = await arsivOku();
  } catch (e) {}
  sheet("Dışa aktar", (a) => {
    const json = exportJSON(ars);
    const b1 = mk("button", "full", "Yedek dosyası indir (JSON)");
    b1.onclick = () => downloadText("kalp-yedek-" + day() + ".json", json, "application/json");
    const b2 = mk("button", "full", "Yedeği metin olarak kopyala");
    b2.onclick = async () => {
      try {
        await navigator.clipboard.writeText(json);
        toast("Kopyalandı");
      } catch (e) {
        t.hidden = false;
        t.focus();
        t.select();
        toast("Metni seçip kopyalayın");
      }
    };
    const t = mk("textarea");
    t.readOnly = true;
    t.hidden = true;
    t.value = json;
    t.setAttribute("aria-label", "Yedek metni");
    const b3 = mk("button", "full", "Geçmişi CSV indir");
    b3.onclick = () => downloadText("kalp-gecmis-" + day() + ".csv", "\ufeff" + exportCSV(ars), "text/csv");
    a.append(b1, b2, t, b3);
    if (!ars) a.append(mk("p", "foot", "Eski günlerin ayrıntısı okunamadı; yedek yalnızca güncel verileri içeriyor."));
    a.append(
      mk(
        "p",
        "foot",
        "Yedekte günlük yazıların da vardır; dosyayı yalnızca kendin için sakla. İndirme çalışmazsa yedeği kopyalayıp bir notlar uygulamasına yapıştır.",
      ),
    );
  });
}
/* Yedeğin içinde ne olduğunu yüklemeden önce gösterir; okunamıyorsa null */
export function yedekOzeti(text) {
  try {
    const o = JSON.parse(String(text).trim()),
      d = isObj(o.data) ? o.data : o;
    if (!(d.hist || d.today || d.all)) return null;
    const R = sanitize(d);
    return {
      tarih: o.exportedAt ? new Date(o.exportedAt).toLocaleDateString("tr-TR", { dateStyle: "long" }) : "tarih yok",
      zikir: Object.values(R.all || {}).reduce((x, y) => x + y, 0),
      gun: Object.keys(R.hist || {}).length,
      yazi: Array.isArray(o.defter) ? temizDefter(o.defter).length : null,
    };
  } catch (e) {
    return null;
  }
}
export function importDataSheet() {
  let metin = "";
  sheet("Yedeği geri yükle", (a) => {
    const f = mk("input");
    f.type = "file";
    f.accept = ".json,application/json,text/plain";
    f.hidden = true;
    const sec = mk("button", "full", "Yedek dosyası seç");
    sec.onclick = () => f.click();
    const bilgi = mk("p", "foot", "Dosya seçin ya da yedek metnini yapıştırın.");
    bilgi.setAttribute("role", "status");
    const t = mk("textarea");
    t.placeholder = "Yedek metni (JSON ya da ZKR1 kodu)";
    t.style.height = "80px";
    t.setAttribute("aria-label", "Yedek metni");
    const m = mk("button", "full", "Birleştir (önerilen)"),
      r = mk("button", "full bad", "Yerine koy (mevcut veriler silinir)");
    const al = (v) => {
      metin = v.trim();
      const o = yedekOzeti(metin),
        kod = metin.startsWith("ZKR1:");
      bilgi.textContent = o
        ? "Yedek: " +
          o.tarih +
          " · " +
          o.zikir.toLocaleString("tr") +
          " zikir · " +
          o.gun +
          " gün · " +
          (o.yazi === null ? "yazı içermiyor" : o.yazi + " yazı")
        : kod
          ? "Ayar kodu: yalnızca görünüm ve modlar"
          : metin
            ? "Bu bir Kalp yedeği değil."
            : "Dosya seçin ya da yedek metnini yapıştırın.";
      m.disabled = r.disabled = !o && !kod;
      r.hidden = kod;
    };
    f.onchange = async () => {
      const d = f.files && f.files[0];
      if (!d) return;
      if (d.size > 4e7) {
        bilgi.textContent = "Dosya çok büyük.";
        return;
      }
      try {
        t.value = "";
        al(await d.text());
      } catch (e) {
        bilgi.textContent = "Dosya okunamadı.";
      }
      f.value = "";
    };
    t.oninput = () => al(t.value);
    al("");
    m.onclick = () => {
      if (importData(metin, "merge")) {
        closeSheet();
        toast("Yedek birleştirildi");
      }
    };
    r.onclick = () =>
      sheet("Mevcut veriler silinip yedek yüklensin mi?", (b) => {
        const o = yedekOzeti(metin),
          n0 = defter().length;
        if (n0)
          b.append(
            mk(
              "p",
              "foot",
              o && o.yazi === null
                ? "Bu yedek yazı içermiyor; günlüğündeki " + n0 + " yazı olduğu gibi kalır."
                : "Günlüğündeki " + n0 + " yazı da silinir, yerine yedekteki " + (o ? o.yazi : 0) + " yazı gelir.",
            ),
          );
        const y = mk("button", "full bad", "Evet, yerine koy");
        y.onclick = () => {
          if (importData(metin, "replace")) {
            closeSheet();
            toast("Yedek yüklendi");
          }
        };
        const n = mk("button", "full", "Vazgeç");
        n.onclick = closeSheet;
        b.append(y, n);
      });
    a.append(sec, f, bilgi, t, m, r);
  });
}
export function resetToday() {
  sheet("Bugünün tüm sayıları sıfırlansın mı?", (a) => {
    a.append(mk("p", "foot", "Bugünkü sayılar silinir ve toplamlarınızdan düşer. Sonra “Geri al” diyebilirsiniz."));
    const b = mk("button", "full bad", "Evet, sıfırla");
    b.onclick = () => {
      const sn = JSON.stringify({ today: S.today, all: S.all, hist: S.hist, log: S.log[S.day] || null, ses: S.ses });
      Object.keys(S.today).forEach((id) => setCount(id, 0));
      save();
      closeSheet();
      refresh();
      toastUndo("Bugün sıfırlandı", () => {
        const o = JSON.parse(sn);
        S.today = o.today;
        S.all = o.all;
        S.hist = o.hist;
        S.ses = o.ses;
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
