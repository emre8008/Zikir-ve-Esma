import { $ } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { grp, lnk, secT } from "../../ui/controls.js";
import { openCat } from "../library/library.js";

/** Aşama 5'e kadar: eksikliği açıkça söyler, eldeki içeriğe götürür. */
export function renderQuran(): void {
  const h = $("quran") as HTMLElement;
  h.innerHTML = "";
  h.append(
    mk("h1", "lg", "Kur’an"),
    mk(
      "div",
      "card bilgi",
      "Kur’an okuma bölümü henüz hazır değil. Metinler, kaynağı ve kullanım izni doğrulandıktan sonra eklenecek.",
    ),
    secT("Şimdi kullanabileceklerin"),
    grp(
      lnk("📖 Âyetler ve sûreler", "Kitaptaki okuma önerileri", () => openCat("a")),
      lnk("🤲 Kur’ân’dan dualar", "Okunuş ve anlam", () => openCat("d")),
    ),
  );
}
