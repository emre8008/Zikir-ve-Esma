import { acilir } from "../../ui/controls.js";
import { okumaAyarlari } from "../../ui/sesli-oku.ts";
import { neyDegisti, neyGuncelle } from "../../services/ney.ts";
import { neyDosyaOku, neyDosyaSil, neyDosyaYaz } from "../../services/ney-kendi.ts";
import { sesHatasi } from "../../services/ses-deposu.ts";
import { sesKapat, ZSES } from "../../services/zikir-sesi.ts";
import { evSiraSheet } from "../home/order.ts";
import { openCat } from "../library/library.js";
import { yaziSayilari } from "../self/journal.ts";
import { progInfo } from "../zikir/progress.js";
import { yerOku, yerYaz } from "../../services/place.ts";
import { yerSheet } from "../prayer/prayer.ts";
import { enAktifGunler, gunOnce } from "../stats/summary.ts";
import { bugunAyet, hatimToplam, yuzde } from "../quran/progress.ts";
import { TOPLAM } from "../quran/text.ts";
import { HADIS_SURUM, HADIS_VAR } from "../hadith/hadith.ts";
import { takipAyari } from "../worship/worship.ts";
import { kaynakOzeti } from "../library/source.ts";
import { adOf } from "../../core/counts.js";
import { gunSayfasi } from "../stats/day-detail.ts";
import { I } from "../../content/library.js";
import { $, S, dk, save, syncMode } from "../../core/state.js";
import { cloudText } from "../../services/cloud.js";
import { get } from "../../core/counts.js";
import { wipeAll } from "../../core/schema.js";
import { exportSheet, fmtDate, importDataSheet, resetToday, statsData } from "../stats/data.js";
import { CHEV, NL, VER, first, mk } from "../../ui/dom.js";
import { ENDS, MILES, TICKS, chime, fx, mile, showNews, tick, toast } from "../../ui/feedback.js";
import { PALS, applyGlass, applyTheme, pal, wake } from "../../ui/theme.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { refresh } from "../../app/navigation.js";
import { asst, smartRoutine } from "../library/smart.js";
import { autoModeTick, bootSheet, codeSheet, importSheet, modeTile, saveModeSheet } from "./modes.js";
import { ACH, confirmSheet } from "../zikir/progress.js";
import { onbOpen } from "../onboarding/onboarding.js";
import { askNotif, notifState } from "../../services/reminders.js";
import { remindSheet } from "./reminders.ts";
import { GUNLER, secilenler } from "../../services/reminder-ics.ts";
import { checkUpdate, showWelcome } from "../../app/shell.js";
import { applySym, pickSym } from "../zikir/free-counter.js";
import { act, extLink, foot, grp, lnk, secT, segRow, slr, slr2, srow, swc } from "../../ui/controls.js";
import { besEl } from "../zikir/reader.js";

export function pvUpdate() {
  const pv = document.querySelector(".pv");
  if (!pv) return;
  const P = pal();
  pv.style.background = "linear-gradient(150deg," + P.t + "," + P.m + "," + P.b + ")";
  pv.querySelector("i").style.background = S.accent || P.a;
}
export function palGrid() {
  const w = mk("div", "palg");
  Object.entries(PALS)
    .concat([["ozel", ["Özel"]]])
    .forEach(([k, p]) => {
      const b = mk("button", "pal" + (S.pal === k && !S.autoPal ? " on" : "")),
        dot = mk("i");
      dot.style.background =
        k === "ozel"
          ? "conic-gradient(#f66,#fc4,#6d6,#4cf,#a6f,#f66)"
          : "linear-gradient(150deg," + p[1] + "," + p[2] + "," + p[3] + ")";
      b.append(dot, mk("span", "", p[0]));
      b.onclick = () => {
        S.pal = k;
        S.autoPal = false;
        save();
        applyTheme();
        applyGlass();
        renderSub();
      };
      w.append(b);
    });
  return w;
}
const RENK_AD = {
  "#f3cd70": "Altın",
  "#ff8a80": "Mercan",
  "#7ee0c3": "Nane",
  "#8ec5ff": "Açık mavi",
  "#d7b8ff": "Lila",
  "#ffb86b": "Turuncu",
  "#f48fb1": "Pembe",
  "#ffffff": "Beyaz",
  "#127a68": "Zümrüt",
  "#2563eb": "Mavi",
  "#b45309": "Kahverengi",
  "#be185d": "Gül",
  "#7c3aed": "Mor",
  "#0e7490": "Turkuaz",
  "#15803d": "Yeşil",
  "#dc2626": "Kırmızı",
};
export function accRow() {
  const dk = DARKT.includes(S.theme),
    L = dk
      ? ["#f3cd70", "#ff8a80", "#7ee0c3", "#8ec5ff", "#d7b8ff", "#ffb86b", "#f48fb1", "#ffffff"]
      : ["#127a68", "#2563eb", "#b45309", "#be185d", "#7c3aed", "#0e7490", "#15803d", "#dc2626"],
    w = mk("div", "sw-row"),
    d = mk("button", "swt" + (!S.accent ? " on" : ""));
  d.style.background = "conic-gradient(#aaa 0 50%,#666 0)";
  d.setAttribute("aria-label", "Varsayılan");
  d.onclick = () => {
    S.accent = "";
    save();
    applyTheme();
    renderSub();
  };
  w.append(d);
  L.forEach((c) => {
    const b = mk("button", "swt" + (S.accent === c ? " on" : ""));
    b.style.background = c;
    b.setAttribute("aria-label", RENK_AD[c]);
    b.setAttribute("aria-pressed", String(S.accent === c));
    b.onclick = () => {
      S.accent = c;
      save();
      applyTheme();
      renderSub();
    };
    w.append(b);
  });
  return w;
}
export function picker(key, title, map) {
  sheet(title, (a) => {
    const g = mk("div", "group");
    Object.entries(map).forEach(([k, v]) => {
      const r = mk("button", "row"),
        m = mk("div", "rm", v[0]);
      r.append(m, mk("span", "pill" + (S[key] === k ? " ok" : ""), S[key] === k ? "✓ Seçili" : "Dinle"));
      r.onclick = () => {
        S[key] = k;
        save();
        if (v[1]) v[1]();
        picker(key, title, map);
        renderSub();
      };
      g.append(r);
    });
    a.append(g);
    const b = mk("button", "full", "Tamam");
    b.onclick = closeSheet;
    a.append(b);
  });
}
/** Hazır kayıt yerine kişinin telefonundaki bir ses dosyası */
function kendiNey() {
  const g = grp(),
    i = mk("input");
  i.type = "file";
  i.accept = "audio/*,.mp3,.m4a,.wav,.aac";
  i.hidden = true;
  i.setAttribute("aria-label", "Ney kaydı dosyası");
  const ciz = async () => {
    const d = await neyDosyaOku().catch(() => null);
    g.replaceChildren(
      i,
      lnk("Çalan kayıt", d ? d.ad : "Hazır ney kaydı", () => i.click()),
      act(d ? "Başka bir dosya seç" : "Telefonumdan ney kaydı seç", () => i.click()),
    );
    if (d)
      g.append(
        act("Hazır ney kaydına dön", async () => {
          await neyDosyaSil();
          await neyDegisti();
          await ciz();
          toast("Hazır ney kaydı çalacak");
        }),
      );
  };
  i.onchange = async () => {
    const f = i.files[0];
    if (!f) return;
    try {
      await neyDosyaYaz(f);
      S.ney = true;
      save();
      await neyDegisti();
      toast("Kendi ney kaydın çalacak");
      renderSub();
    } catch (e) {
      toast(sesHatasi(e));
      i.value = "";
    }
  };
  void ciz();
  return g;
}
/** Zikirlere ve sûrelere eklenen kişisel sesler; tek tek silme zikrin kendi sayfasındadır */
function zikirSesleri() {
  const g = mk("div");
  ZSES.say().then(
    (n) => {
      if (!n) return;
      g.append(
        secT("Zikir ve sûre seslerim"),
        grp(
          srow("Bu telefondaki sesler", mk("span", "rsub", n + " kayıt")),
          act(
            "Hepsini sil…",
            () =>
              confirmSheet(
                "Zikir ve sûre seslerinin hepsi silinsin mi?",
                n + " kayıt bu telefondan silinir ve geri alınamaz. Sayıların ve zikirlerin durur.",
                "Sil",
                async () => {
                  sesKapat();
                  await ZSES.hepsiniSil();
                  renderSub();
                },
              ),
            true,
          ),
        ),
      );
    },
    () => {},
  );
  return g;
}
export const THEMES = [
  ["gece", "Semâ", "Gece laciverti ve mat altın", "linear-gradient(150deg,#070a14,#16224d 62%,#d9b86f)", "yeni"],
  ["huzur", "Seher", "Beyaz, krem ve yumuşak yeşil", "linear-gradient(150deg,#ffffff,#e3eee7 62%,#2f6f55)", "yeni"],
  [
    "nakis",
    "Dergâh",
    "Geleneksel nakış, zümrüt ve altın",
    "linear-gradient(150deg,#0a2e2c,#154c47 62%,#e0bb6c)",
    "yeni",
  ],
  ["gul", "Gülistan", "Gül yaprağı pembesi, bordo yazı", "linear-gradient(150deg,#fffafa,#f3dcda 62%,#9b2c46)", "yeni"],
  [
    "firuze",
    "Firuze",
    "Çini turkuazı; aydınlık ve serin",
    "linear-gradient(150deg,#ffffff,#cfe6e7 62%,#0c6470)",
    "yeni",
  ],
  [
    "ceviz",
    "Ceviz",
    "Kandil ışığında ahşap; koyu ve sıcak",
    "linear-gradient(150deg,#1e1611,#4a3322 62%,#e0a868)",
    "yeni",
  ],
  [
    "erguvan",
    "Erguvan",
    "Akşam moru ve gül kurusu; koyu",
    "linear-gradient(150deg,#1a1222,#3b2650 62%,#dba8dd)",
    "yeni",
  ],
  [
    "teknoloji",
    "Dinamik",
    "Modern, canlı; camgöbeği ve mor vurgu",
    "linear-gradient(150deg,#0a0e14,#16203a 55%,#6ee7f0 80%,#8b7cff)",
    "klasik",
  ],
  [
    "emerald",
    "Zümrüt cam",
    "Koyu zümrüt, sıcak krem yazı, mat altın vurgu",
    "linear-gradient(150deg,#12806c,#0a4f43,#04251f)",
    "klasik",
  ],
  ["cream", "Sükûn", "Sıcak krem zemin, zümrüt vurgu", "linear-gradient(150deg,#fffaf0,#efe3c8)", "yeni"],
  ["light", "Açık", "Sade açık tema", "linear-gradient(150deg,#ffffff,#e4ecea)", "klasik"],
  ["dark", "Koyu", "Koyu gri tema", "linear-gradient(150deg,#2c2c2f,#111112)", "klasik"],
  ["amoled", "AMOLED siyah", "Saf siyah; OLED ekranda pil tasarrufu", "#000", "klasik"],
  ["auto", "Otomatik", "Sistemin açık/koyu ayarını izler", "linear-gradient(105deg,#fff 50%,#111 50%)", "klasik"],
];
export function themeSheet() {
  sheet("Tema", (a) => {
    [
      ["yeni", "Tasavvufî"],
      ["klasik", "Diğer"],
    ].forEach(([gk, gt]) => {
      a.append(mk("div", "tgroup", gt));
      const g = mk("div", "group");
      THEMES.filter((t) => t[4] === gk).forEach(([k, n, d, bg]) => {
        const r = mk("button", "row"),
          sw = mk("i", "tsw");
        sw.style.background = bg;
        const m = mk("div", "rm");
        m.append(mk("div", "", n), mk("div", "rsub", d));
        r.append(sw, m, mk("span", "pill" + (S.theme === k ? " ok" : ""), S.theme === k ? "✓ Seçili" : "Seç"));
        r.dataset.theme = k;
        r.setAttribute("aria-pressed", S.theme === k);
        r.onclick = () => {
          S.theme = k;
          save();
          applyTheme();
          applyGlass();
          closeSheet();
          refresh();
        };
        g.append(r);
      });
      a.append(g);
    });
  });
}
export const THN = {
    emerald: "Zümrüt cam",
    cream: "Sükûn",
    light: "Açık",
    dark: "Koyu",
    amoled: "AMOLED siyah",
    gece: "Semâ",
    huzur: "Seher",
    nakis: "Dergâh",
    gul: "Gülistan",
    firuze: "Firuze",
    ceviz: "Ceviz",
    erguvan: "Erguvan",
    teknoloji: "Dinamik",
    auto: "Otomatik",
  },
  DARKT = ["emerald", "dark", "amoled", "gece", "nakis", "ceviz", "erguvan", "teknoloji"],
  TCOL = {
    cream: "#f4ecda",
    huzur: "#f6f7f2",
    amoled: "#000000",
    gece: "#070a14",
    nakis: "#0a2e2c",
    gul: "#fbf1f0",
    firuze: "#ecf5f5",
    ceviz: "#1e1611",
    erguvan: "#1a1222",
    teknoloji: "#0a0e14",
  },
  FONTN = { serif: "Zarif", sans: "Sade", georgia: "Klasik" };
export let SUB = null;
export function openSub(k, back) {
  SUB = k;
  $("sback").lastChild.textContent = back || "Ayarlar";
  renderSub();
  $("p-sub").classList.add("on");
}
export function closeSub() {
  SUB = null;
  $("p-sub").classList.remove("on");
}
export function renderSub() {
  if (!SUB) return;
  const h = $("subb"),
    st = h.scrollTop;
  h.innerHTML = "";
  const T = SUBS[SUB];
  $("snt").textContent = T[0];
  h.append(mk("h1", "lg", T[0]));
  T[1](h);
  h.scrollTop = st;
}
export const SUBS = {
  color: [
    "Renk ve görünüm",
    (h) => {
      h.append(
        grp(act("💾 Bu ayarları kaydet ve kullanmaya başla", saveModeSheet)),
        secT("Tema"),
        grp(lnk("Tema", THN[S.theme], themeSheet)),
      );
      if (S.theme === "emerald") {
        const P = pal(),
          pv = mk("div", "pv"),
          pa = mk("i");
        pv.style.background = "linear-gradient(150deg," + P.t + "," + P.m + "," + P.b + ")";
        pa.style.background = S.accent || P.a;
        pv.append(
          pa,
          mk("span", "", S.autoPal ? "Saate göre otomatik" : S.pal === "ozel" ? "Özel palet" : PALS[S.pal][0]),
        );
        h.append(
          secT("Palet"),
          pv,
          palGrid(),
          grp(
            srow(
              "Saate göre otomatik renk",
              swc("autoPal", () => {
                applyTheme();
                applyGlass();
                renderSub();
              }),
              "Şafak, gün, akşam ve gece paletleri",
            ),
          ),
        );
        if (S.pal === "ozel" && !S.autoPal)
          h.append(
            secT("Renk stüdyosu"),
            grp(
              slr2("Ton", S.cust, "h", 0, 360),
              slr2("Canlılık", S.cust, "s", 10, 90),
              slr2("Parlaklık", S.cust, "l", 14, 52),
            ),
            foot("Kendi paletini oluştur: ton, canlılık ve parlaklık."),
          );
      }
      h.append(
        secT("Vurgu rengi"),
        accRow(),
        secT("Okuma zemini"),
        grp(
          segRow(
            "Kâğıt",
            [
              ["c", "Krem kâğıt"],
              ["w", "Beyaz"],
            ],
            "paper",
            applyTheme,
          ),
        ),
      );
    },
  ],
  glass: [
    "Liquid Glass",
    (h) => {
      h.append(
        secT("Cam"),
        grp(
          segRow(
            "Cam stili",
            [
              ["clear", "Net"],
              ["tint", "Renkli"],
            ],
            "gstyle",
            applyGlass,
          ),
          slr("Şeffaflık", "gl", 0, 100, applyGlass, (v) => "%" + v),
          slr("Bulanıklık", "blur", 0, 100, applyGlass, (v) => "%" + v),
          slr("Işık yansıması", "shine", 0, 100, applyGlass, (v) => "%" + v),
        ),
        foot("Şeffaflığı azalttıkça cam daha opak ve okunaklı olur."),
        secT("Şekil"),
        grp(
          segRow(
            "Köşe yuvarlaklığı",
            [
              [0, "Keskin"],
              [1, "Orta"],
              [2, "Yuvarlak"],
            ],
            "rad",
            applyGlass,
          ),
          segRow(
            "Alt menü",
            [
              [true, "Etiketli"],
              [false, "Sadece simge"],
            ],
            "tabl",
            applyGlass,
          ),
        ),
      );
    },
  ],
  sound: [
    "Ses, titreşim ve efekt",
    (h) => {
      h.append(
        secT("Ney"),
        grp(
          srow("Arka planda ney", swc("ney", neyGuncelle), "İlk dokunuşta başlar; Kur’an okurken susar"),
          slr("Ney sesi", "neyV", 5, 100, neyGuncelle, (v) => "%" + v),
        ),
        kendiNey(),
        foot(
          "Hazır kayıt gerçek ney icrasıdır: SegahNey atölyesi, İzmir. Kayıt: xserra, Freesound (CC BY 4.0). Kendi seçtiğin dosya yalnızca bu cihazda durur; yedeğe girmez, hiçbir yere gönderilmez.",
        ),
        zikirSesleri(),
        ...okumaAyarlari(renderSub),
        secT("Sesler"),
        grp(
          lnk("Tık sesi", TICKS[S.sTick][0], () => picker("sTick", "Tık sesi", TICKS)),
          lnk("Bitiş sesi", ENDS[S.sEnd][0], () => picker("sEnd", "Bitiş sesi", ENDS)),
          lnk("Her 33’te", MILES[S.sMile][0], () => picker("sMile", "33’lük ses", MILES)),
          srow("Arayüz sesleri", swc("sUi"), "Sekme, favori ve rutin sesleri"),
          slr("Ses seviyesi", "vol", 0, 100, null, (v) => "%" + v),
        ),
        act("▶︎ Sesleri dene", () => {
          tick();
          setTimeout(mile, 350);
          setTimeout(chime, 800);
        }),
        secT("Titreşim ve efekt"),
        grp(
          srow("Titreşim", swc("vib"), "Android ve iPhone (iOS 17.4+)"),
          segRow(
            "Bitiş efekti",
            [
              ["glow", "Işıltı"],
              ["confetti", "Konfeti"],
              ["off", "Kapalı"],
            ],
            "fxEnd",
          ),
          segRow(
            "Animasyonlar",
            [
              ["full", "Tam"],
              ["low", "Az"],
              ["off", "Kapalı"],
            ],
            "anim",
            applyTheme,
          ),
          srow(
            "Ekran açık kalsın",
            swc("wake", () => wake(S.wake)),
            "Zikir sırasında",
          ),
          srow("Sırayla okurken otomatik ilerle", swc("auto"), "Rutin, favori ve klasör listelerinde"),
        ),
        act("▶︎ Bitiş efektini dene", fx),
      );
    },
  ],
  read: [
    "Okuma ve yazı",
    (h) => {
      {
        const SZ = ["Küçük", "Orta", "Büyük", "Çok büyük"],
          pv = mk("div", "paper rprev");
        const upd = () => {
          pv.innerHTML = "";
          pv.append(besEl());
          pv.append(mk("p", "ok serif", "SubhanAllâhi ve bihamdihi"), mk("p", "an", "Allâh’ı hamdıyla tespih ederim."));
        };
        upd();
        h.append(
          secT("Yazı boyutları"),
          grp(
            slr("Arapça metin", "fsAr", 0, 3, applyTheme, (v) => SZ[v]),
            slr("Okunuş", "fsTr", 0, 3, applyTheme, (v) => SZ[v]),
            slr("Anlam", "fsMe", 0, 3, applyTheme, (v) => SZ[v]),
          ),
          pv,
          foot("Üç boyut birbirinden bağımsızdır. Önizlemede besmele ve örnek bir zikir görünür."),
        );
      }
      h.append(
        secT("Yazı"),
        grp(
          segRow(
            "Yazı tipi",
            [
              ["serif", "Zarif"],
              ["sans", "Sade"],
              ["georgia", "Klasik"],
            ],
            "font",
            applyTheme,
          ),
          segRow(
            "Arayüz yazı boyutu",
            [
              [100, "Normal"],
              [115, "Büyük"],
              [130, "Çok büyük"],
            ],
            "uiz",
            () => {
              applyTheme();
              refresh();
            },
          ),
          segRow(
            "Satır aralığı",
            [
              ["1.35", "Sıkı"],
              ["1.55", "Normal"],
              ["1.8", "Ferah"],
            ],
            "lh",
            applyTheme,
          ),
          srow("İtalik okunuş", swc("ital", applyTheme)),
        ),
        secT("Metin"),
        grp(
          srow("Besmele göster", swc("bes"), "Her zikir ve duanın başında"),
          srow(
            "Arapça rakamlar",
            swc("arnum", () => refresh()),
            "Sayaçlarda ٠١٢٣ biçimi",
          ),
          srow(
            "Yüksek okunaklılık",
            swc("hc", () => {
              applyTheme();
              applyGlass();
              refresh();
            }),
            "Daha net kontrast, daha az saydamlık",
          ),
        ),
        secT("Zikir sembolü"),
        grp(
          segRow(
            "Sembol",
            [
              ["none", "Yok"],
              ["hu", "HÛ"],
              ["custom", "Kendi görselim"],
            ],
            "sym",
            () => {
              applySym();
              renderSub();
            },
          ),
          act("🖼️ Görsel yükle…", pickSym),
          ...(S.symImg
            ? [
                act(
                  "Yüklenen görseli kaldır",
                  () => {
                    S.symImg = "";
                    if (S.sym === "custom") S.sym = "none";
                    save();
                    applySym();
                    renderSub();
                  },
                  true,
                ),
              ]
            : []),
        ),
        foot(
          "Sayaç halkasında ve açılış ekranında silik bir sembol olarak görünür. Ahmed Hulûsi’nin sitesindeki sembolü kendi görseliniz olarak yükleyebilirsiniz; görsel yalnızca sizin cihazınızda ve hesabınızda saklanır. Görselin kullanım hakkı size aittir, yaymadan önce sahibinden izin almanızı öneririm.",
        ),
      );
    },
  ],
  smart: [
    "Akıllı özellikler",
    (h) => {
      const v = [];
      for (let i = 1; i <= 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const x = S.hist[dk(d)];
        if (x > 0) v.push(x);
      }
      const avg = v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : 0,
        sug = avg ? Math.max(50, Math.round((avg * 1.1) / 50) * 50) : 0;
      let ap;
      if (sug) {
        ap = mk("button", "pill ok", "Uygula: " + sug);
        ap.onclick = () => {
          S.goal = sug;
          save();
          toast("Günlük hedef " + sug);
          renderSub();
        };
      } else ap = mk("span", "rsub", "Veri yok");
      h.append(
        mk("p", "cap", "Hepsi cihazınızda çalışır; internet ve hesap gerekmez."),
        secT("Öneriler"),
        grp(
          srow("Sana özel öneriler", swc("smart"), "Ana sayfada; saat ve alışkanlığa göre"),
          srow("Kaldığın yerden devam kartı", swc("resume"), "Uygulamaya dönünce ana sayfada"),
          act("✨ Bana özel rutin oluştur", smartRoutine),
          act("💬 Bugün ne okuyayım?", () => {
            closeSub();
            asst();
          }),
        ),
        secT("Hedef"),
        grp(
          srow(
            "Önerilen günlük hedef",
            ap,
            avg ? "Son günlerin ortalaması " + avg + " · %10 üstü" : "Birkaç gün kullanınca öneri çıkar",
          ),
        ),
        secT("Öğrenme"),
        grp(
          act(
            "Alışkanlık verisini sıfırla",
            () => {
              S.slot = {};
              save();
              toast("Sıfırlandı");
            },
            true,
          ),
        ),
        foot(
          "Uygulama hangi saatte neyi okuduğunuzu ve yarım kalanları hatırlar; aramada “rızık”, “korunma” gibi konuları da anlar.",
        ),
      );
    },
  ],
  counter: [
    "Sayaç ve dokunma",
    (h) => {
      h.append(
        secT("Yanlış dokunmayı önle"),
        grp(
          segRow(
            "Çok hızlı art arda dokunuşlar",
            [
              ["off", "Kapalı"],
              ["light", "Hafif"],
              ["strong", "Güçlü"],
            ],
            "guard",
          ),
          srow("Okumayı kilitli aç", swc("lockOpen"), "Cepte ya da ekran açıkken yanlışlıkla sayılmasın"),
          segRow(
            "Otomatik kilit",
            [
              [0, "Kapalı"],
              [15, "15 sn"],
              [30, "30 sn"],
              [60, "1 dk"],
            ],
            "autoLock",
          ),
        ),
        foot(
          "Hafif: 0,12 sn, Güçlü: 0,25 sn içindeki ikinci dokunuş sayılmaz. Kilitliyken sayma durur; geri alma (−1) ve onaylı sıfırlama çalışır. Kilidi açmak için kilit simgesine basılı tutun (Seçenekler menüsünde de “Kilidi aç” vardır).",
        ),
        secT("Yerleşim"),
        grp(
          segRow(
            "Elle kullanım",
            [
              ["right", "Sağ el"],
              ["left", "Sol el"],
            ],
            "hand",
            applyTheme,
          ),
          srow("Sade okuma ekranı", swc("calm"), "Kitap notu ve bölüm bilgisi tek satırda toplanır"),
        ),
        foot("Araç çubuğu ve −1 / sıfırla düğmeleri ekranın altındadır; sol el seçilirse yönleri aynalanır."),
      );
    },
  ],
  remind: [
    "Hatırlatma",
    (h) => {
      const st = notifState();
      h.append(
        mk(
          "p",
          "cap",
          "Web uygulaması belli saatte kendiliğinden bildirim gönderemez; bunun için takvim hatırlatması kullanılır.",
        ),
        secT("Takvim"),
        grp(
          ...secilenler().map((x) => srow(x.ad, mk("span", "rsub", x.s), GUNLER[x.g])),
          act("Hatırlatmaları seç ve takvime ekle…", () => remindSheet(renderSub)),
        ),
        foot("Namaz vakitleri Namaz ekranından, kandil ve bayramlar Dini günler ekranından takvime eklenir."),
        secT("Bildirim"),
        grp(
          srow(
            "İzin durumu",
            mk(
              "span",
              "rsub",
              { granted: "Açık", denied: "Reddedildi", default: "Sorulmadı", unsupported: "Desteklenmiyor" }[st],
            ),
          ),
          srow("Hedef tamamlanınca bildir", swc("goalNotif"), "Yalnızca uygulama arka plandayken"),
          act("Bildirim iznini yönet…", () => askNotif()),
        ),
        foot("İzin yalnızca sen istediğinde ya da ilk günlük hedefini tamamlayınca (bir kez) sorulur."),
      );
    },
  ],
  ibadet: [
    "Namaz ve ibadet",
    (h) => {
      const y = yerOku();
      h.append(
        secT("Konum ve vakitler"),
        grp(
          lnk("Yer", y ? y.ad : "Seçilmedi", () => yerSheet(renderSub)),
          ...(y
            ? [
                act(
                  "Kayıtlı yeri sil",
                  () => {
                    yerYaz(null);
                    renderSub();
                    toast("Yer silindi");
                  },
                  true,
                ),
              ]
            : []),
          srow("Vakit yöntemi", mk("span", "rsub", "Türkiye"), "Diyanet yönteminin yaklaşık hesabı"),
        ),
        foot("Yer yalnızca bu cihazda saklanır; yedeğe girmez."),
        secT("Takip"),
        ...takipAyari(renderSub),
      );
    },
  ],
  ev: [
    "Ana Sayfa",
    (h) => {
      h.append(
        mk("p", "cap", "Ana Sayfa’da görmek istediklerini seç. Kapattığın bölüm silinmez; menüden yine açılır."),
        grp(
          srow("Gönül Sözleri", swc("evSoz")),
          srow("Günün sorusu", swc("evSoru")),
          srow("Günün düşüncesi", swc("evDus")),
          srow("Zikir hedefi ve sayaç", swc("evZikir")),
          srow("Konular, günlük ve haftalık değerlendirme", swc("evKisi")),
          srow("Sıradaki namaz", swc("evNamaz")),
          srow("Hızlı erişim", swc("evHiz")),
          srow("Sabah ve akşam rutini", swc("evRutin"), "“Daha fazla göster” altında"),
          srow("Günün âyeti", swc("evAyet"), "“Daha fazla göster” altında"),
          ...(HADIS_VAR ? [srow("Günün hadisi", swc("evHadis"))] : []),
        ),
        grp(act("Bölümlerin sırasını değiştir…", () => evSiraSheet(renderSub))),
        foot("Başladığın süreçler ve bugünkü programın, varsa her zaman görünür."),
      );
    },
  ],
  gen: [
    "Genel",
    (h) => {
      const st = mk("div", "step"),
        gv = mk("span", "", S.goal),
        mn = mk("button", "", "−"),
        pl = mk("button", "", "+");
      mn.onclick = () => {
        S.goal = Math.max(50, S.goal - 50);
        gv.textContent = S.goal;
        save();
      };
      pl.onclick = () => {
        S.goal += 50;
        gv.textContent = S.goal;
        save();
      };
      st.append(mn, gv, pl);
      h.append(
        secT("Açılış"),
        grp(
          srow("Açılış ekranı", swc("welcome"), "Besmele ve günün düşüncesi ya da sorusu; dokununca geçer"),
          act("Şimdi göster", () => showWelcome(true)),
          act("Tanıtımı yeniden göster", () => {
            closeSub();
            onbOpen();
          }),
          segRow(
            "Açılış sayfası",
            [
              ["today", "Ana Sayfa"],
              ["quran", "Kur’an"],
              ["lib", "Zikir"],
              ["count", "Sayaç"],
              ["last", "Son"],
            ],
            "start",
          ),
        ),
        secT("Hedef"),
        grp(srow("Günlük hedef", st, "Ana sayfadaki halka")),
      );
    },
  ],
  data: [
    "Veriler",
    (h) => {
      h.append(
        secT("Yedek ve geri yükleme"),
        grp(
          act("Dışa aktar (JSON / CSV)…", exportSheet),
          act("Yedekten geri yükle…", importDataSheet),
          act("Bugünü sıfırla…", resetToday, true),
        ),
        foot(
          "Düzenli yedek almanız önerilir. Geri yüklerken “Birleştir” mevcut sayılarınızı korur. Namaz yeri yedeğe girmez; yeniden seçmeniz gerekir.",
        ),
        secT("Veri ve gizlilik"),
        grp(lnk("Verileriniz nasıl saklanır?", "Cihazda, gizlilik ve silme", () => openSub("privacy", "Veriler"))),
        secT("Tehlikeli bölge"),
        grp(
          act(
            "Tüm verileri sil…",
            () =>
              sheet("Tüm veriler silinsin mi?", (a) => {
                a.append(
                  mk(
                    "p",
                    "foot",
                    "Bu cihazdaki tüm sayılar, günlük yazıları, yedek kopyalar ve (varsa) hesap kaydı silinir. Bu işlem geri alınamaz.",
                  ),
                );
                const b = mk("button", "full bad", "Evet, her şeyi sil");
                b.onclick = () => wipeAll();
                const c = mk("button", "full", "Vazgeç");
                c.onclick = closeSheet;
                a.append(b, c);
              }),
            true,
          ),
        ),
      );
    },
  ],
  privacy: [
    "Veri ve gizlilik",
    (h) => {
      const T = [
          [
            "Sayılar ve ayarlar nerede?",
            "Bu cihazın tarayıcı deposunda (localStorage; eski günlerin ayrıntısı IndexedDB). Bozulmaya karşı iki ek yedek kopya (günlük ve oturum başı) tutulur.",
          ],
          [
            "Hesap kaydı",
            "Claude içinde açıldığında, izin verirseniz ayarlarınız ve sayılarınız yalnızca size özel alana da kaydolur. Site sürümünde hesap kaydı yoktur.",
          ],
          [
            "Neler toplanmaz?",
            "Reklam, analitik ve takip yoktur. Uygulama internetten veri çekmez; hesap kaydı dışında hiçbir yere veri göndermez.",
          ],
          [
            "Konum",
            "Yalnızca “Konumumu bir kez kullan” düğmesine bastığınızda istenir. Seçtiğiniz şehir ya da yaklaşık konum (1 km) bu cihazda saklanır; yedeğe ve hesap kaydına girmez.",
          ],
          [
            "İbadet takibi",
            "İsteğe bağlıdır ve kapalı gelir. İşaretler yalnızca bu cihazda ve kendi aldığınız yedekte bulunur; hesap kaydına gönderilmez.",
          ],
          [
            "Okuma defteri ve hızlı erişim",
            "Âyetlere yazdığınız notlar yalnızca bu cihazda ve kendi aldığınız yedekte bulunur; hesap kaydına gönderilmez. Hızlı erişim, açtığınız ekranları bu cihazda sayar.",
          ],
          [
            "Günlük ve değerlendirmeler",
            "Yazdıklarınız yalnızca bu cihazda ve kendi aldığınız yedekte bulunur; hesap kaydına gönderilmez, kimse okuyamaz. Şifrelenmez: telefonunuzu açabilen biri uygulamadan görebilir.",
          ],
          ["Görseller", "Yüklediğiniz sembol görseli yalnızca sizde saklanır."],
          ["Silme", "Ayarlar > Veriler > Tüm verileri sil: cihazdaki tüm kayıtlar ve varsa hesap kaydı silinir."],
          [
            "Yedek",
            "“Dışa aktar” ile yedek dosyası alabilir, “Yedekten geri yükle” ile dosyayı seçerek geri yükleyebilirsiniz.",
          ],
        ],
        g = mk("div", "group");
      T.forEach(([t, d]) => {
        const r = srow(t, null, d);
        r.querySelector(".rsub").style.whiteSpace = "normal";
        g.append(r);
      });
      h.append(g);
    },
  ],
  stats: [
    "İstatistikler",
    (h) => {
      const s = statsData(),
        grid = mk("div", "sg");
      const yaz = (v) => (typeof v === "number" ? v.toLocaleString(NL()) : v);
      [
        ["Bugün", s.today],
        ["Son 7 gün", s.week],
        ["Son 30 gün", s.month],
        ["Toplam", s.total],
      ].forEach(([k, v]) => {
        const c = mk("div", "sc");
        c.append(mk("b", "", yaz(v)), mk("span", "", k));
        grid.append(c);
      });
      h.append(
        grid,
        acilir("Ayrıntılar", [
          grp(
            ...[
              ["Dün", s.yesterday],
              ["Bu yıl", s.year],
              ["Aktif gün", s.activeDays],
              ["Günlük ortalama", s.avg],
              ["En iyi gün", s.best.n ? s.best.n.toLocaleString(NL()) + " · " + s.best.date.slice(5) : "—"],
              ["Seri / en uzun", s.streak + " / " + s.bestStreak],
              [
                "Hedefe ulaşılan gün" + (s.goalRate ? " (" + s.goalRate.dolan + "/" + s.goalRate.gun + ")" : ""),
                s.goalRate ? "%" + s.goalRate.yuzde : "—",
              ],
            ].map(([k, v]) => srow(k, mk("span", "pill", yaz(v)))),
          ),
          foot("Hedef oranı, son 30 günün şu anki günlük hedefinle (" + S.goal + ") karşılaştırmasıdır."),
        ]),
      );
      const aktif = enAktifGunler();
      if (aktif)
        h.append(
          secT("En aktif günler"),
          grp(...aktif.map((x) => srow(x.ad, mk("span", "pill", "ort. " + x.ort.toLocaleString(NL()))))),
          foot("Son 12 haftadaki günlük zikir ortalaması."),
        );
      const son30 = dk(gunOnce(29));
      h.append(
        secT("Kur’an okuma"),
        grp(
          srow(
            "Hatim ilerlemesi",
            mk("span", "pill", "%" + yuzde()),
            hatimToplam().toLocaleString(NL()) + " / " + TOPLAM.toLocaleString(NL()) + " âyet",
          ),
          srow("Bugün", mk("span", "pill", bugunAyet().toLocaleString(NL()) + " âyet")),
          srow(
            "Son 30 gün",
            mk(
              "span",
              "pill",
              Object.keys(S.kGun)
                .reduce((a, g) => a + (g >= son30 ? S.kGun[g] : 0), 0)
                .toLocaleString(NL()) + " âyet",
            ),
          ),
        ),
      );
      const yz = yaziSayilari(),
        biten = S.progs.filter((p) => progInfo(p).complete).length;
      h.append(
        secT("Yazılarım ve programlarım"),
        grp(
          srow("Toplam yazı", mk("span", "pill", yz.top)),
          srow("Son 30 gün", mk("span", "pill", yz.ay + " yazı"), yz.gun + " ayrı günde"),
          srow("Cevaplanan günün sorusu", mk("span", "pill", yz.soru)),
          srow("Değerlendirme", mk("span", "pill", yz.deger), "Konu, günlük, haftalık ve aylık"),
          srow("Tamamlanan hedef ve sözler", mk("span", "pill", yz.biten)),
          srow("Tamamlanan zikir programı", mk("span", "pill", biten)),
          lnk("📔 Günlüğüm", "Bütün yazılar", () => openCat("d:gunluk")),
        ),
        foot("Bunlar yalnızca sayımdır; gelişimin puanı yoktur."),
      );
      const top = Object.entries(S.all)
        .filter(([id, n]) => n > 0 && adOf(id))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);
      if (top.length) {
        h.append(secT("En çok okunanlar"));
        const g = mk("div", "group");
        top.forEach(([id, n]) => {
          const r = srow(adOf(id).slice(0, 60), mk("span", "pill", n.toLocaleString(NL())));
          r.querySelector(".rm div").className = "rtt serif";
          g.append(r);
        });
        h.append(g);
      }
      h.append(secT("Günlük kayıtlar"));
      const days = Object.keys(S.hist)
        .filter((k) => S.hist[k] > 0)
        .sort()
        .reverse();
      if (!days.length) h.append(mk("div", "empty", "Henüz kayıt yok"));
      else {
        const g = mk("div", "group");
        const satir = (d) => {
          const b = mk("button", "row"),
            m = mk("div", "rm");
          m.append(mk("div", "", fmtDate(d)));
          const r = mk("div", "rr");
          r.append(mk("span", "pill", S.hist[d].toLocaleString(NL())));
          r.insertAdjacentHTML("beforeend", CHEV);
          b.append(m, r);
          b.onclick = () => gunSayfasi(d);
          g.append(b);
        };
        h.append(g);
        let k = 0;
        const eski = mk("button", "full", "Daha eski günler");
        eski.onclick = () => {
          days.slice(k, (k += 30)).forEach(satir);
          eski.hidden = k >= days.length;
        };
        eski.onclick();
        h.append(eski);
      }
      h.append(grp(act("Dışa aktar (JSON / CSV)…", exportSheet)));
    },
  ],
  modes: [
    "Modlarım",
    (h) => {
      h.append(mk("p", "cap", "Bir moda dokun; renk, yazı ve ses birlikte değişsin."));
      const pb = mk("button", "btn", "Şimdiki görünümü mod olarak kaydet");
      pb.style.cssText = "width:100%;margin:0 0 16px";
      pb.onclick = saveModeSheet;
      h.append(pb);
      const gr = mk("div", "gridf");
      S.modes.forEach((m) => gr.append(modeTile(m)));
      h.append(
        gr,
        mk("div", "sec", "Otomatik"),
        grp(
          srow(
            "Saate göre otomatik mod",
            swc("modeAuto", () => {
              S.lastAuto = "";
              autoModeTick();
            }),
            "Moda saat aralığı verirsen o saatlerde kendiliğinden açılır",
          ),
        ),
        foot("Modun sağ üstündeki ⋯ ile adını, simgesini ve saat aralığını düzenleyebilirsin."),
        mk("div", "sec", "Kayıt ve taşıma"),
        grp(
          srow("Kayıt durumu", null, cloudText()),
          srow("Seçtiğim modu hatırla", swc("rememberMode"), "Uygulamayı kapatıp açınca son seçtiğin modla başlar"),
          srow(
            "Değişiklikleri aktif moda kaydet",
            swc("modeSync", () => {
              if (S.modeSync && S.modeId) syncMode();
              save();
            }),
            "Bir modu kullanırken yaptığın ayarlar o moda kendiliğinden kaydolur",
          ),
          lnk(
            "Açılışta kullanılan mod",
            (() => {
              const m = S.modes.find((x) => x.id === S.bootMode);
              return m ? m.icon + " " + m.name : "Son kullandığım ayar";
            })(),
            bootSheet,
          ),
          act("Ayar kodunu kopyala", codeSheet),
          act("Ayar kodu yapıştır", importSheet),
        ),
        foot("Ayar kodu, modlarını ve görünümünü başka bir telefona ya da siteye taşır."),
      );
    },
  ],
  ach: [
    "Başarımlar",
    (h) => {
      const n = Object.keys(S.ach).length;
      h.append(mk("p", "cap", n + " / " + ACH.length + " açıldı · kullandıkça yenileri açılır"));
      const g = mk("div", "bgs");
      ACH.forEach((a) => {
        const ok = !!S.ach[a[0]],
          b = mk("div", "bdg" + (ok ? "" : " lock"));
        b.append(mk("div", "bi", a[3]), mk("div", "bn2", a[1]), mk("div", "bd", a[2]));
        g.append(b);
      });
      h.append(g);
    },
  ],
  tips: [
    "Nasıl kullanılır?",
    (h) => {
      const T = [
          ["❓", "Günün sorusu", "Ana Sayfa’da her gün yeni bir soru. Yazmak isteğe bağlı."],
          ["🪞", "Kendini Tanı", "26 konu: oku, bir soruya dokun, kendi değerlendirmeni yaz."],
          [
            "📔",
            "Günlüğüm",
            "Hedef, şükür, ders, söz ve gelecekteki kendine mektup. Kaydetmeden çıkarsan yazın taslakta kalır.",
          ],
          ["▶️", "Zikir seansı", "Zikir ekranında birkaç zikri sıraya diz, bıraktığın yerden sürdür."],
          ["👆", "Say", "Halkaya dokun. Hedef dolunca zil, titreşim ve ışık efekti gelir."],
          ["◎", "Odak modu", "Okuma ekranındaki ◎ ile tam ekran açılır; ekranın her yerine dokunarak say."],
          ["↔︎", "Kaydır", "Okuma ekranında sağa-sola kaydırarak önceki ve sonraki zikre geç."],
          ["🎭", "Modlar", "Menü › Modlar’dan görünümü tek dokunuşla değiştir."],
          ["Aa", "Seçenekler", "Klasöre ekle, niyet notu, süreç başlat, sayıyı düzenle, paylaş."],
          ["🔎", "Ara", "“rızık”, “korunma”, “huzur” gibi konuyu yaz; kitaptan bulur."],
          ["🗓️", "Süreçler", "19, 40 veya 80 gün aralıksız takip için Seçenekler’den başlat."],
        ],
        g = mk("div", "group");
      T.forEach(([i, t, d]) => {
        const r = mk("div", "row"),
          ic = mk("div", "ico", i);
        ic.style.background = "var(--fill)";
        const m = mk("div", "rm");
        m.append(mk("div", "", t), mk("div", "rsub", d));
        m.lastChild.style.whiteSpace = "normal";
        r.append(ic, m);
        g.append(r);
      });
      const I2 = [
          ["iPhone", "Safari’de Paylaş düğmesi, ardından “Ana Ekrana Ekle”."],
          ["Android", "Chrome menüsü ⋮, ardından “Uygulamayı yükle”."],
        ],
        g2 = mk("div", "group");
      I2.forEach(([t, d]) => {
        const r = srow(t, null, d);
        r.querySelector(".rsub").style.whiteSpace = "normal";
        g2.append(r);
      });
      h.append(g, secT("Ana ekrana ekle"), g2, foot("Ana ekrana eklediğinizde uygulama tam ekran açılır."));
    },
  ],
  hist: [
    "Sürüm geçmişi",
    (h) => {
      const L = [
          ["5.0.0-b12", "Sessiz zikir modu: karanlık ekran, her yere dokunarak sayma, ses yok"],
          ["5.0.0-b11", "Sesli okuma daha tok ve anlaşılır; ton ve ses seçimi"],
          ["5.0.0-b10", "Sesli okuma: anlamlar, sözler ve yazılar"],
          ["5.0.0-b9", "İlk açılışta boş ekran yerine kalp"],
          ["5.0.0-b8", "Âyet tekrarı; sûrelere kendi ses dosyanı ekleme ve bölüm tekrarı"],
          ["5.0.0-b7", "Hızlı açılış, bitiş tarihli hatim planı, Ana Sayfa sırası, sesli zikir, pusula uyarısı"],
          ["5.0.0-b6", "Kitap gibi Kur’an, yeni menü, renkli okunuş, yeni temalar ve modlar, kendi ney kaydın"],
          ["5.0.0-b5", "Gönül Sözleri: Geylânî, Halid-i Bağdâdî ve Niyazi Mısrî’den 26 yeni söz"],
          ["5.0.0-b4", "Gönül Sözleri: Allah dostlarından kaynaklı sözler, tefekkür ve kendi notların"],
          ["5.0.0-b3", "Gerçek ney kaydı; daha sade ve okunaklı ekranlar; tasavvufî modlar"],
          ["5.0.0-b2", "Simge: gonca gül biçiminde ince kırmızı kalp; arka planda hafif ney"],
          ["5.0.0-b1", "Kalp: Kendini Tanı, Düşün, günlük ve değerlendirmeler, zikir seansları, yeni logo ve menü"],
          ["4.1.0-b8", "Hızlı erişim, Kur’an okuma defteri ve birden çok yer imi"],
          ["4.1.0-b7", "İlk açılışta şehir seçimi; alt menü daha okunaklı"],
          ["4.1.0-b6", "Şifa âyetleri"],
          ["4.1.0-b5", "Hatırlatmalar: günün âyeti, dua, Kur’an, günlük hedef, Cuma ve kendi hatırlatmaların"],
          ["4.1.0-b4", "Yayın hazırlığı"],
          ["4.1.0-b3", "Safari’de klavye odağı; kutlama mesajı “Geri al” düğmesini kapatmıyor"],
          ["4.1.0-b2", "Günün âyeti; istatistiklerde en aktif günler ve Kur’an okuma"],
          ["4.1.0-b1", "Yayın adayı: Hakkında ekranında bütün kaynaklar ve lisanslar"],
          ["4.1.0-a11", "Erişilebilirlik (ekran okuyucu, klavye) ve güvenlik iyileştirmeleri"],
          ["4.1.0-a10", "İsteğe bağlı ibadet takibi; Ana Sayfa’da sıradaki namaz; 30 günlük vakitler"],
          ["4.1.0-a9", "Hicrî tarih ve Dini günler ekranı: kandiller, Ramazan, bayramlar; takvime ekleme"],
          ["4.1.0-a8", "Namaz vakitleri için 30 günlük takvim hatırlatması: vakit ve kaç dakika önce seçimi"],
          ["4.1.0-a7", "Namaz vakitleri (yaklaşık hesap), sıradaki vakte kalan süre, 7 günlük liste ve kıble yönü"],
          ["4.1.0-a6", "Zikirlerdeki rivayetlere hadis kaynağı bilgisi"],
          [
            "4.1.0-a5",
            "Kur’an okuma: 114 sûrenin okunuşu ve Ahmed Hulûsi’nin anlamı; arama, mushaf ve nüzûl sırası, kaldığın yerden devam, favori âyetler, hatim ve günlük hedef, gece okuma",
          ],
          [
            "4.1.0-a4",
            "Zikir ekranında vakte ve konuya göre bölümler: sabah, akşam ve gece, namaz sonrası, günlük, cuma, huzur, peygamber duaları",
          ],
          ["4.1.0-a3", "Her maddede kaynak bilgisi ve âyet numarası; doğrulanmamış rivayetlerin işaretlenmesi"],
          [
            "4.1.0-a2",
            "Saatli zikir geçmişi, dün/yıl toplamları, hedef oranı, haftalık ve aylık grafikler, serbest sayacın istatistiğe eklenmesi, günlük program, yedeği dosyadan geri yükleme; yeni alt menü (Ana Sayfa, Zikir, Kur’an, Namaz, Daha Fazla), sadeleşen ana sayfa, hızlı açık/koyu tema seçimi, grafikler İstatistik’te; veri kaybı, gün dönümü ve geri tuşu düzeltmeleri",
          ],
          [
            "4.0.0-a2",
            "Aşama 2 — sayaç: Arapça/okunuş/anlam için bağımsız yazı boyutları, kalan sayı, dokunma kilidi ve yanlış dokunma koruması, başparmak bölgesinde araç çubuğu, sade okuma ekranı, geliştirilmiş odak modu",
          ],
          [
            "4.0.0-a1",
            "Aşama 1 — tasarım sistemi: 4 yeni tema (Gece Altın, Huzur, Nakış, Dinamik), hareket ve yazı ailesi belirteçleri, tema seçici ve tanıtımda yeni temalar",
          ],
          [
            "3.8.1",
            "Son kalite denetimi: bozuk kayıt duyurusu, içe aktarma boyut sınırı, kabuğun yana kayması düzeltildi, kontrast/dokunma alanı düzeltmeleri, h21 okunuşu kitapla eşitlendi",
          ],
          [
            "3.8",
            "Kitaptaki anlamların tamamlanması (106 madde güncellendi), premium arayüz sistemi, Krem ve AMOLED tema, yeni gezinme (İstatistik sekmesi, Favoriler Kütüphane’de), geri tuşu, ilk kullanım tanıtımı, takvim hatırlatması, bildirim izni akışı, Arapça sağdan sola desteği, animasyon ve yazı boyutu ayarları",
          ],
          [
            "3.7",
            "Özel zikir oluşturma, geçmiş ve istatistikler, dışa/içe aktarma (JSON/CSV), bozulan kayıttan otomatik kurtarma, geri al, veri güvenliği sertleştirmesi",
          ],
          [
            "3.6",
            "Palet kontrast düzeltmesi, zikir sembolü (kendi görselin), yüksek okunaklılık, sayıyı düzenle, nasıl kullanılır",
          ],
          ["3.5", "Korunma duaları özel bölümü (kitaba göre), açılışta teşekkür ve hatırlatma"],
          [
            "3.4",
            "Yeni Kütüphane kartları, klasörler Favoriler’e taşındı, 17 palet ve 15 hazır mod, ilk açılışta görünüm seçimi, yeni simge",
          ],
          ["3.3", "Hesaba kayıt (kapatıp açınca ayarlar gelir), kaydet ve kullanmaya başla, seçtiğin modu hatırla"],
          ["3.2", "Açılış modu, otomatik kayıt, ayar kodu, sürüm geçmişi"],
          ["3.1", "Modlar, kaldığın yerden devam, süreçler, başarımlar, niyet notu, paylaş"],
          ["3.0", "Renk stüdyosu, yeni sesler, cam ayarları, akıllı öneriler, okuma ayarları"],
          ["2.2", "Zümrüt tema (simge renkleri)"],
          ["2.1", "Besmele, bitiş sesi ve titreşim"],
          ["2.0", "Klasör görünümü, kendi klasörlerin, rutinler, istatistikler, akıllı arama"],
          ["1.x", "iOS tarzı arayüz, Liquid Glass, sayaç ve kütüphane (251 zikir)"],
        ],
        g = mk("div", "group");
      L.forEach(([v, t], i) => {
        const r = srow("Sürüm " + v + (i === 0 ? "  · şimdiki" : ""), null, t);
        r.querySelector(".rsub").style.whiteSpace = "normal";
        g.append(r);
      });
      h.append(g);
    },
  ],
  about: [
    "Hakkında",
    (h) => {
      h.append(
        grp(
          srow(
            "Sürüm",
            mk("span", "rsub", "Kalp " + VER),
            matchMedia("(display-mode: standalone)").matches || navigator.standalone
              ? "Ana ekran uygulaması olarak çalışıyor"
              : "Tarayıcıda çalışıyor",
          ),
          act("Yenilikler", showNews),
          act("Nasıl kullanılır?", () => openSub("tips", "Hakkında")),
          act("Güncellemeyi denetle", checkUpdate),
          act("Sürüm geçmişi", () => openSub("hist", "Hakkında")),
        ),
        mk("div", "sec", "Teşekkür"),
        grp(
          srow(
            "Ahmed Hulûsi Hocamıza teşekkürlerimizle",
            null,
            "Bu uygulama, “Dua ve Zikir” ve “Kur’ân-ı Kerîm Çözümü” kitaplarındaki bilgilere göre hazırlandı.",
          ),
          srow("En büyük özelliğimiz", null, "Allâh’ın kulu olmak; bunun dışında bir özelliğimiz yoktur."),
          srow("Halife", null, "İnsan, yeryüzünde halife olarak yaratıldı."),
          srow("Ölmeden önce ölmek", null, "Ölmeden önce ölmemiz gerektiğini unutmayalım."),
        ),
        grp(srow("Kaynak durumu", null, kaynakOzeti())),
        mk("div", "sec", "Kaynaklar"),
        grp(
          extLink("Zikir, dua ve Kur’an anlamı", "Ahmed Hulûsi · ahmedhulusi.org", "https://www.ahmedhulusi.org"),
          ...(HADIS_VAR
            ? [extLink("Hadisler", "HadeethEnc.com · sürüm " + HADIS_SURUM, "https://hadeethenc.com/tr/home")]
            : []),
          extLink("Yer koordinatları", "GeoNames · CC BY 4.0", "https://www.geonames.org"),
          extLink("Ney kaydı", "xserra, Freesound · CC BY 4.0", "https://freesound.org/people/xserra/sounds/115614/"),
          extLink("Vakit ve kıble hesabı", "Adhan kütüphanesi · lisanslar", "lisanslar.txt"),
        ),
        foot(
          "Zikirlerin kaynağı: Ahmed Hulûsi, “Dua ve Zikir”. Kendini Tanı ve Düşün yazıları uygulamaya özgüdür; bilimsel kaynaklar yazıların altındadır. Toplam " +
            I.length +
            " zikir, dua ve âyet. Telefonda tarayıcı menüsünden “Ana ekrana ekle” ile uygulama gibi açabilirsiniz.",
        ),
      );
    },
  ],
};
export function renderSet() {
  const h = $("set");
  h.innerHTML = "";
  h.append(mk("h1", "lg", "Ayarlar"), mk("p", "cap", "Görünüm, ana sayfa, hatırlatma ve yedek."));
  const items = [
    [
      "modes",
      "🎭",
      "Modlarım",
      () => {
        const m = S.modes.find((x) => x.id === S.modeId);
        return m ? m.icon + " " + m.name : "Kayıtlı görünüm ve ses ayarları";
      },
    ],
    [
      "color",
      "🎨",
      "Renk ve görünüm",
      () =>
        THN[S.theme] +
        (S.theme === "emerald" ? " · " + (S.autoPal ? "Otomatik" : S.pal === "ozel" ? "Özel" : PALS[S.pal][0]) : ""),
    ],
    ["ev", "🏠", "Ana Sayfa", () => "Hangi bölümler görünsün"],
    ["glass", "🫧", "Liquid Glass", () => "Şeffaflık %" + S.gl + " · Bulanıklık %" + S.blur],
    [
      "remind",
      "⏰",
      "Hatırlatma",
      () =>
        ({
          granted: "Bildirim açık",
          denied: "Bildirim reddedildi",
          default: "Takvim hatırlatması",
          unsupported: "Takvim hatırlatması",
        })[notifState()],
    ],
    [
      "counter",
      "👆",
      "Sayaç ve dokunma",
      () =>
        ({ off: "Koruma kapalı", light: "Hafif koruma", strong: "Güçlü koruma" })[S.guard] +
        (S.lockOpen ? " · kilitli açılır" : ""),
    ],
    ["sound", "🔊", "Ses, titreşim ve efekt", () => TICKS[S.sTick][0] + " · " + ENDS[S.sEnd][0]],
    ["read", "📖", "Okuma ve yazı", () => FONTN[S.font] + " yazı tipi"],
    ["ibadet", "🕌", "Namaz ve ibadet", () => (yerOku()?.ad || "Yer seçilmedi") + (S.ibAc ? " · takip açık" : "")],
    ["smart", "✨", "Akıllı özellikler", () => (S.smart ? "Açık" : "Kapalı")],
    ["gen", "⚙️", "Genel", () => "Günlük hedef " + S.goal],
    ["data", "💾", "Veriler", () => "Yedek ve sıfırlama"],
    ["about", "ℹ️", "Hakkında", () => "Sürüm " + VER],
  ];
  const g = mk("div", "group");
  items.forEach(([k, ic, t, sub]) => {
    const b = mk("button", "row"),
      i = mk("div", "ico", ic);
    i.style.background = "var(--fill)";
    const m = mk("div", "rm");
    m.append(mk("div", "", t), mk("div", "rsub", sub()));
    const r = mk("div", "rr");
    r.insertAdjacentHTML("beforeend", CHEV);
    b.append(i, m, r);
    b.onclick = () => openSub(k);
    g.append(b);
  });
  h.append(g);
}

export function initSettings() {
  $("sback").onclick = closeSub;
}
