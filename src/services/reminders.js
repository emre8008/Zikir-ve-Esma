import { ICONURI, S, save } from "../core/state.js";
import { mk } from "../ui/dom.js";
import { toast } from "../ui/feedback.js";
import { closeSheet, sheet } from "../ui/sheet.js";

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
