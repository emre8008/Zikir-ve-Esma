import { programKartlari } from "../zikir/daily-plan.ts";
import { I } from "../../content/library.js";
import { $, S, day, dk, save } from "../../core/state.js";
import { get, target, todayTotal } from "../../core/counts.js";
import { KALP, NL, RES, RING, assignRES, first, mk, setRing } from "../../ui/dom.js";
import { goTab } from "../../app/navigation.js";
import { itemRow, streak } from "../../ui/item-list.js";
import { asst, recommend, slotNow } from "../library/smart.js";
import { progInfo, progMenu } from "../zikir/progress.js";
import { isDone, openCat } from "../library/library.js";
import { bugunHicri, yaklasanGun } from "../calendar/days.ts";
import { namazSatiri } from "../prayer/next.ts";
import { bugunIbadet, ibadetSifirla } from "../worship/worship.ts";
import { gununAyetiKarti } from "../quran/daily-verse.ts";
import { HADIS_VAR, gununHadisKarti } from "../hadith/hadith.ts";
import { grp, lnk } from "../../ui/controls.js";
import { openItem } from "../zikir/reader.js";
import { neyGuncelle } from "../../services/ney.ts";
import { dusunceKarti, kisiselSatirlar, soruKarti } from "../self/daily.ts";
import { gonulKarti } from "../self/gonul.ts";
import { evSirasi } from "./order.ts";
import { hizliErisim } from "./shortcuts.ts";

function miniler(L) {
  const hs = mk("div", "hs");
  L.forEach((x) => {
    const m = mk("button", "mini"),
      T = target(x),
      n = S.today[x.id] || 0;
    m.append(
      mk("div", "rtt serif", first(x.t)),
      mk("span", "pill" + (T && n >= T ? " ok" : ""), T ? (n ? n + "/" + T : T + "×") : n ? n + " ∞" : "∞"),
    );
    m.onclick = () =>
      openItem(
        x.id,
        L.map((y) => y.id),
      );
    hs.append(m);
  });
  return hs;
}
function oneriler(h) {
  if (S.smart) {
    const rc = recommend(3);
    if (rc.length) {
      h.append(
        mk(
          "div",
          "sec",
          "Sana özel · " + { sabah: "sabah", gunduz: "gün içi", aksam: "akşam", gece: "gece" }[slotNow()],
        ),
      );
      const g = mk("div", "group"),
        ids = rc.map((r) => r.x.id);
      rc.forEach((r) => {
        const row = itemRow(r.x, ids, false);
        row.querySelector(".rsub").textContent = r.why;
        g.append(row);
      });
      h.append(g);
    }
    const ab = mk("button", "btn", "✨ Bugün ne okuyayım?");
    ab.style.marginTop = "14px";
    ab.onclick = asst;
    h.append(ab);
  }
}
let ACIK = false;
export function renderToday() {
  const h = $("today");
  h.innerHTML = "";
  const bas = mk("div", "evbas");
  bas.innerHTML = KALP;
  const tar = mk("div", "evtar");
  tar.append(
    mk("h1", "sr", "Ana Sayfa"),
    mk("b", "", new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })),
    mk("p", "cap", bugunHicri() || ""),
  );
  bas.append(tar);
  const ney = mk("button", "neyd", S.ney ? "♫ Ney" : "♫ Kapalı");
  ney.setAttribute("aria-label", "Arka planda ney");
  ney.setAttribute("aria-pressed", String(S.ney));
  ney.onclick = () => {
    S.ney = !S.ney;
    save();
    ney.textContent = S.ney ? "♫ Ney" : "♫ Kapalı";
    ney.setAttribute("aria-pressed", String(S.ney));
    void neyGuncelle();
  };
  bas.append(ney);
  h.append(bas);
  const B = {},
    koy = (id, ...n) => (B[id] ??= []).push(...n);
  if (S.evSoz) koy("soz", gonulKarti());
  if (S.evHiz) koy("hiz", hizliErisim(renderToday));
  const us = [];
  if (S.evNamaz) us.push(namazSatiri());
  if (S.ibAc)
    us.push(
      lnk("🤲 İbadet takibi", bugunIbadet(), () => {
        ibadetSifirla();
        openCat("ibadet");
      }),
    );
  const yg = yaklasanGun();
  if (yg) us.push(lnk("🌙 " + yg.ad, yg.ne, () => openCat("gunler")));
  if (us.length) koy("namaz", grp(...us));
  if (S.resume && RES && S.last && get(S.last.id)) {
    const x = get(S.last.id),
      n = S.today[x.id] || 0,
      T = target(x),
      bn = mk("div", "resume"),
      tx = mk("div");
    tx.style.cssText = "flex:1;min-width:0";
    tx.append(
      mk(
        "div",
        "rsub",
        "Tekrar hoş geldin" +
          (S.lastSess
            ? " · son seans " + Math.max(1, Math.round(S.lastSess.ms / 60000)) + " dk, " + S.lastSess.n + " zikir"
            : ""),
      ),
      mk("div", "rtt serif", first(x.t)),
    );
    const go = mk("button", "btn", T && n < T ? "Devam · " + n + "/" + T : "Aç");
    go.style.padding = "8px 16px";
    go.onclick = () =>
      openItem(
        x.id,
        S.recent.filter((i) => get(i)),
      );
    const cl = mk("button", "xs", "✕");
    cl.onclick = () => {
      assignRES(false);
      renderToday();
    };
    bn.append(tx, go, cl);
    koy("devam", bn);
  }
  if (S.evSoru) koy("soru", soruKarti());
  const tot = todayTotal(),
    done = I.filter((x) => {
      const T = target(x);
      return T && (S.today[x.id] || 0) >= T;
    }).length;
  if (S.evZikir) {
    const c1 = mk("div", "card today");
    const rw = mk("div", "ringw" + (tot >= S.goal ? " done" : ""));
    rw.innerHTML = RING + '<div class="big">' + tot.toLocaleString(NL()) + "</div>";
    setRing(rw, tot / S.goal);
    const st = mk("div", "stats");
    [
      [S.goal.toLocaleString(NL()), "günlük hedef"],
      [done, "tamamlanan"],
      [streak(), "günlük seri"],
      [Object.keys(S.today).filter((k) => S.today[k] > 0).length, "farklı zikir"],
    ].forEach(([a, b]) => {
      const d = mk("div");
      d.append(mk("b", "", a), mk("span", "", b));
      st.append(d);
    });
    c1.append(rw, st);
    koy("zikir", c1);
    const hizli = mk("button", "btn", "Serbest sayaç");
    hizli.style.cssText = "width:100%;margin:0 0 4px";
    hizli.onclick = () => goTab("count");
    koy("zikir", hizli);
  }
  if (S.evKisi)
    koy(
      "kisi",
      mk("div", "sec", "Kendin için"),
      grp(...kisiselSatirlar().map(([a, b, v]) => lnk(a, b, () => openCat(v)))),
    );
  const fav = I.filter((x) => S.fav[x.id]);
  if (fav.length) koy("fav", mk("div", "sec", "Favori zikirlerim"), miniler(fav.slice(0, 8)));
  const RT_DEF = [
      ["sabah", "Sabah", "🌅", ["i1", "i2", "t4", "a2", "h16", "h18", "a11"]],
      ["aksam", "Akşam", "🌙", ["i1", "i2", "a2", "h16", "h18", "a11", "s7", "x7"]],
    ],
    rg = mk("div", "rgrid");
  RT_DEF.forEach(([k, nm, ic, ids]) => {
    const L = ids.map(get).filter(Boolean),
      d = L.filter(isDone).length,
      b = mk("button", "rcard");
    b.append(mk("div", "ri", ic), mk("div", "rn", nm + " rutini"), mk("div", "rs", d + " / " + L.length + " tamam"));
    const pb = mk("i", "rpb");
    pb.style.width = (d / L.length) * 100 + "%";
    b.append(pb);
    b.onclick = () => {
      const f = L.find((x) => !isDone(x)) || L[0];
      openItem(
        f.id,
        L.map((x) => x.id),
        k,
      );
    };
    rg.append(b);
  });
  const prog = programKartlari();
  if (prog) koy("prog", mk("div", "sec", "Bugünkü programım"), prog);
  if (S.progs.length) {
    koy("prog", mk("div", "sec", "Süreçlerim"));
    const g = mk("div", "group");
    S.progs.forEach((p) => {
      const x = get(p.item);
      if (!x) return;
      const f = progInfo(p),
        b = mk("button", "row"),
        m = mk("div", "rm");
      m.append(
        mk("div", "rtt serif", first(x.t)),
        mk(
          "div",
          "rsub",
          f.complete
            ? "✓ Tamamlandı · " + p.days + " gün"
            : f.missed
              ? "Kesildi · " + f.n + "/" + p.days + " gün"
              : "Gün " +
                Math.min(f.idx + 1, p.days) +
                "/" +
                p.days +
                (p.done[S.day] ? " · bugün ✓" : " · bugün bekliyor"),
        ),
      );
      const dots = mk("div", "dots");
      for (let i = 0; i < Math.min(p.days, 80); i++) {
        const d = new Date(p.start + "T00:00:00");
        d.setDate(d.getDate() + i);
        const e = mk("i");
        if (p.done[dk(d)]) e.className = "on";
        else if (i < f.idx) e.className = "miss";
        dots.append(e);
      }
      m.append(dots);
      b.append(m);
      b.onclick = () => progMenu(p);
      g.append(b);
    });
    koy("prog", g);
  }
  if (HADIS_VAR && S.evHadis) koy("hadis", gununHadisKarti());
  for (const id of evSirasi()) if (B[id]) h.append(...B[id]);
  const fazla = mk("button", "full", ACIK ? "Daha az göster" : "Daha fazla göster");
  fazla.setAttribute("aria-expanded", String(ACIK));
  fazla.onclick = () => {
    const y = h.scrollTop;
    ACIK = !ACIK;
    renderToday();
    h.scrollTop = y;
  };
  h.append(fazla);
  if (ACIK) {
    if (S.evDus) h.append(dusunceKarti());
    if (S.evRutin) h.append(mk("div", "sec", "Rutinler"), rg);
    if (S.evAyet) h.append(gununAyetiKarti());
    const cand = I.filter((x) => x.n > 0 && x.c !== "e" && first(x.t).length < 80),
      seed = [...day()].reduce((a, c) => a + c.charCodeAt(0), 0),
      gz = cand[seed % cand.length];
    const hero = mk("div", "hero");
    hero.append(mk("small", "", "Günün zikri"), mk("div", "ht serif", first(gz.t)), mk("div", "hm", first(gz.m)));
    const hb = mk("button", "btn", "Başla");
    hb.onclick = () =>
      openItem(
        gz.id,
        cand.map((x) => x.id),
      );
    hero.append(hb);
    h.append(hero);
    oneriler(h);
    const rec = S.recent.map(get).filter(Boolean);
    if (rec.length) h.append(mk("div", "sec", "Son kullanılanlar"), miniler(rec.slice(0, 8)));
  }
}
