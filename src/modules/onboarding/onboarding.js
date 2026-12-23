import { $, S, save } from "../../core/state.js";
import { KALP, WEL, mk } from "../../ui/dom.js";
import { toast } from "../../ui/feedback.js";
import { applyGlass, applyTheme } from "../../ui/theme.js";
import { refresh } from "../../app/navigation.js";
import { tickSwitch } from "../zikir/progress.js";
import { askNotif } from "../../services/reminders.js";
import { remindSheet } from "../settings/reminders.ts";
import { grp, segRow, srow, swc } from "../../ui/controls.js";
import { THEMES } from "../settings/settings.js";
import { yerOku } from "../../services/place.ts";
import { yerSheet } from "../prayer/prayer.ts";

/* --- İlk kullanım tanıtımı: kısa, atlanabilir, 5 adım --- */
export let ONB = 0;
export function maybeOnboard() {
  if (WEL) {
    setTimeout(maybeOnboard, 900);
    return;
  }
  if (S.setupDone || S.bootMode || S.modeId || $("p-read").classList.contains("on")) return;
  onbOpen();
}
export function onbOpen() {
  ONB = 0;
  $("onb").classList.add("on");
  onbRender();
}
export function onbClose() {
  $("onb").classList.remove("on");
  if (!S.setupDone) {
    S.setupDone = true;
    save();
  }
  refresh();
}
export function onbRender() {
  const o = $("onb");
  o.innerHTML = "";
  const top = mk("div", "onbt"),
    dots = mk("div", "dots2");
  for (let i = 0; i < 5; i++) dots.append(mk("i", i <= ONB ? "on" : ""));
  const skip = mk("button", "onbskip", "Atla");
  skip.onclick = onbClose;
  top.append(dots, skip);
  const body = mk("div", "onbb");
  [onb0, onb1, onb2, onbYer, onb3][ONB](body);
  const nav = mk("div", "onbn");
  if (ONB > 0) {
    const b = mk("button", "btn ghost", "Geri");
    b.onclick = () => {
      ONB--;
      onbRender();
    };
    nav.append(b);
  }
  const nx = mk("button", "btn", ONB < 4 ? "Devam" : "Bitir");
  nx.onclick = () => {
    if (ONB < 4) {
      ONB++;
      onbRender();
    } else {
      onbClose();
      toast("Hazırsın. Bismillâh…");
    }
  };
  nav.append(nx);
  o.append(top, body, nav);
}
const kalpSimge = () => {
  const d = mk("div", "onbi onbk");
  d.innerHTML = KALP;
  return d;
};
export function onb0(b) {
  b.append(
    kalpSimge(),
    mk("h2", "", "Kalp’e hoş geldin"),
    mk("p", "onbp", "Bir dakikadan kısa sürer; istediğin an “Atla” diyebilirsin."),
  );
  const g = mk("div", "group");
  [
    ["🪞", "Kendini tanı", "Her gün bir soru; istersen yaz, istersen yalnızca düşün."],
    ["📿", "Zikret", "250’den fazla zikir ve dua, sayaç, Kur’an ve namaz vakitleri."],
    ["🔒", "Sana özel", "Yazdıkların ve sayıların yalnızca bu cihazda kalır."],
  ].forEach(([i, t, d]) => {
    const r = mk("div", "row"),
      ic = mk("div", "ico", i);
    ic.style.background = "var(--fill)";
    const m = mk("div", "rm");
    m.append(mk("div", "", t), mk("div", "rsub", d));
    m.lastChild.style.whiteSpace = "normal";
    r.append(ic, m);
    g.append(r);
  });
  b.append(g);
}
export function onb1(b) {
  b.append(
    mk("div", "onbi", "🎨"),
    mk("h2", "", "Görünümünü seç"),
    mk("p", "onbp", "İstediğin zaman Ayarlar’dan değiştirebilirsin."),
  );
  const g = mk("div", "tgrid");
  THEMES.filter((t) => ["cream", "huzur", "gul", "firuze", "nakis", "gece", "ceviz", "dark"].includes(t[0])).forEach(
    ([k, n, d, bg]) => {
      const c = mk("button", "tcard" + (S.theme === k ? " on" : "")),
        sw = mk("i", "tsw2");
      sw.style.background = bg;
      c.append(sw, mk("b", "", n));
      c.setAttribute("aria-pressed", S.theme === k);
      c.onclick = () => {
        S.theme = k;
        save();
        applyTheme();
        applyGlass();
        onbRender();
      };
      g.append(c);
    },
  );
  b.append(g);
}
export function onb2(b) {
  b.append(
    mk("div", "onbi", "🎯"),
    mk("h2", "", "Günlük hedef ve sayaç"),
    mk("p", "onbp", "Günde kaç zikir yapmak istersin? Sonradan değiştirebilirsin."),
  );
  const g = mk("div", "presets");
  [100, 300, 500, 1000].forEach((v) => {
    const c = mk("button", S.goal === v ? "on" : "", String(v));
    c.onclick = () => {
      S.goal = v;
      save();
      onbRender();
    };
    g.append(c);
  });
  b.append(
    g,
    grp(
      srow("Titreşim", swc("vib"), "Dokunuş geri bildirimi"),
      srow("Tık sesi", tickSwitch(), "Her dokunuşta hafif ses"),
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
    ),
  );
}
/* İsteğe bağlı: konum kendiliğinden istenmez, yalnızca pencere içindeki düğmeyle */
export function onbYer(b) {
  const y = yerOku(),
    w = mk("div", "onbrow"),
    sec = mk("button", y ? "btn ghost" : "btn", y ? "📍 " + y.ad + " · değiştir" : "Şehir seç");
  sec.onclick = () => yerSheet(() => onbRender());
  w.append(sec);
  b.append(
    mk("div", "onbi", "🕌"),
    mk("h2", "", "Namaz vakitleri"),
    mk("p", "onbp", "Şehrini seçersen vakitler ana sayfada, kıble Namaz ekranında görünür. İstersen şimdilik geç."),
    w,
    mk("p", "onbp small", "Seçimin yalnızca bu cihazda kalır."),
  );
}
export function onb3(b) {
  b.append(
    mk("div", "onbi", "⏰"),
    mk("h2", "", "Hatırlatma"),
    mk(
      "p",
      "onbp",
      "Kalp bir web uygulamasıdır; belli saatte kendiliğinden bildirim gönderemez. Bunun yerine sabah ve akşam için takvimine tekrarlayan hatırlatma ekleyebilirsin.",
    ),
  );
  const b1 = mk("button", "btn", "Takvime hatırlatma ekle");
  b1.onclick = () => remindSheet();
  const b2 = mk("button", "btn ghost", "Bildirim iznini şimdi aç (isteğe bağlı)");
  b2.onclick = () => askNotif();
  const w = mk("div", "onbrow");
  w.append(b1, b2);
  b.append(
    w,
    mk(
      "p",
      "onbp small",
      "Bildirim izni isteğe bağlıdır ve yalnızca günlük hedefini tamamladığında (uygulama arka plandaysa) haber verir. İzin yalnızca sen istediğinde ya da ilk günlük hedefini tamamlayınca bir kez sorulur.",
    ),
  );
}
