import { ICONURI, S, dk, save } from "../core/state.js";
import { TIME_RE } from "../core/schema.js";
import { downloadText } from "../modules/stats/data.js";
import { mk } from "../ui/dom.js";
import { toast } from "../ui/feedback.js";
import { closeSheet, sheet } from "../ui/sheet.js";
import { grp } from "../ui/controls.js";

/* --- Bildirim izni (bağlam açıklanarak, sen istediğinde ya da ilk hedef tamamlanınca) --- */
export const NOTIF = () => typeof Notification !== "undefined";
export const notifState = () => (NOTIF() ? Notification.permission : "unsupported");
export function showNotif(title, body) {
  try {
    if (notifState() !== "granted") return false;
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration)
      navigator.serviceWorker
        .getRegistration()
        .then((r) => {
          if (r && r.showNotification) r.showNotification(title, { body, icon: ICONURI, tag: "zk" });
          else new Notification(title, { body, icon: ICONURI });
        })
        .catch(() => {
          try {
            new Notification(title, { body });
          } catch (e) {}
        });
    else new Notification(title, { body, icon: ICONURI });
    return true;
  } catch (e) {
    return false;
  }
}
export function askNotif(why) {
  sheet("Bildirim izni", (a) => {
    const st = notifState();
    a.append(
      mk(
        "p",
        "foot",
        why ||
          "Zikirmatik bildirimi yalnızca günlük hedefini tamamladığında ve uygulama arka plandayken gösterir. İstediğin zaman kapatabilirsin.",
      ),
    );
    if (st === "unsupported")
      a.append(
        mk(
          "p",
          "foot",
          "Bu tarayıcı web bildirimini desteklemiyor. iPhone’da önce Safari’de Paylaş > Ana Ekrana Ekle ile uygulamayı ana ekrana eklemelisin (iOS 16.4 ve üzeri).",
        ),
      );
    else if (st === "granted") {
      const b = mk("button", "full", "Test bildirimi gönder");
      b.onclick = () => {
        showNotif("Zikirmatik", "Bildirimler açık ✓");
        closeSheet();
      };
      a.append(b);
    } else if (st === "denied")
      a.append(
        mk(
          "p",
          "foot",
          "İzin daha önce reddedilmiş. Tarayıcı ya da iPhone ayarlarından Zikirmatik için bildirimi açabilirsin.",
        ),
      );
    else {
      const b = mk("button", "full", "İzin iste");
      b.onclick = async () => {
        S.notifAsked = true;
        save();
        let p = "denied";
        try {
          p = await Notification.requestPermission();
        } catch (e) {}
        closeSheet();
        toast(p === "granted" ? "Bildirim izni verildi" : "İzin verilmedi");
      };
      a.append(b);
    }
    const c = mk("button", "full", "Şimdi değil");
    c.onclick = closeSheet;
    a.append(c);
  });
}
/* --- Takvim hatırlatması (.ics): tekrarlayan günlük etkinlik + alarm --- */
export function icsText() {
  const pad = (n) => String(n).padStart(2, "0"),
    n = new Date(),
    stamp =
      n.getUTCFullYear() +
      pad(n.getUTCMonth() + 1) +
      pad(n.getUTCDate()) +
      "T" +
      pad(n.getUTCHours()) +
      pad(n.getUTCMinutes()) +
      pad(n.getUTCSeconds()) +
      "Z",
    day = dk(n).replace(/-/g, "");
  const ev = (id, title, hm, desc) => {
    const [h, m] = hm.split(":");
    return [
      "BEGIN:VEVENT",
      "UID:zikirmatik-" + id + "@local",
      "DTSTAMP:" + stamp,
      "DTSTART:" + day + "T" + h + m + "00",
      "DURATION:PT15M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:" + title,
      "DESCRIPTION:" + desc,
      "BEGIN:VALARM",
      "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + title,
      "END:VALARM",
      "END:VEVENT",
    ];
  };
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Zikirmatik//TR",
      "CALSCALE:GREGORIAN",
      ...ev("sabah", "Sabah zikri", S.rAm, "Zikirmatik: günlük hedefine başla"),
      ...ev("aksam", "Akşam zikri", S.rPm, "Zikirmatik: günlük hedefini tamamla"),
      "END:VCALENDAR",
    ].join("\r\n") + "\r\n"
  );
}
export function remindSheet() {
  sheet("Takvim hatırlatması", (a) => {
    const row = (lab, key) => {
      const r = mk("div", "row"),
        i = mk("input");
      i.type = "time";
      i.value = S[key];
      i.setAttribute("aria-label", lab);
      i.onchange = () => {
        if (TIME_RE.test(i.value)) {
          S[key] = i.value;
          save();
        }
      };
      r.style.cssText = "gap:10px;align-items:center";
      r.append(mk("span", "", lab), i);
      return r;
    };
    a.append(grp(row("Sabah zikri", "rAm"), row("Akşam zikri", "rPm")));
    const d = mk("button", "full", "Takvim dosyasını indir (.ics)");
    d.onclick = () => downloadText("zikirmatik-hatirlatma.ics", icsText(), "text/calendar");
    const c = mk("button", "full", "Metni kopyala");
    c.onclick = async () => {
      try {
        await navigator.clipboard.writeText(icsText());
        toast("Kopyalandı");
      } catch (e) {
        toast("Kopyalama engellendi");
      }
    };
    a.append(
      d,
      c,
      mk(
        "p",
        "foot",
        "iPhone’da dosyayı açınca Takvim “Tümünü Ekle” der. Dosya inmezse metni kopyalayıp “.ics” uzantılı kaydedin. Her gün aynı saatte alarm çalar.",
      ),
    );
  });
}
