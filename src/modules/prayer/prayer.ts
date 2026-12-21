import { $ } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { grp, lnk, secT } from "../../ui/controls.js";
import { openCat } from "../library/library.js";
import { openSub } from "../settings/settings.js";

/** Aşama 7'ye kadar: vakit ya da yön uydurmaz, eldeki içeriğe götürür. */
export function renderPrayer(): void {
  const h = $("prayer") as HTMLElement;
  h.innerHTML = "";
  h.append(
    mk("h1", "lg", "Namaz"),
    mk(
      "div",
      "card bilgi",
      "Namaz vakitleri ve kıble henüz hazır değil. Güvenilir vakit kaynağı bağlandığında burada görünecek.",
    ),
    secT("Şimdi kullanabileceklerin"),
    grp(
      lnk("🕌 Namaz sûre ve duaları", "Okunuş ve anlam", () => openCat("m")),
      lnk("⏰ Takvim hatırlatması", "Sabah ve akşam zikri için", () => openSub("remind", "Namaz")),
    ),
  );
}
