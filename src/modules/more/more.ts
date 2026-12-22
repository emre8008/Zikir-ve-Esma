import { $, S, save } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { act, grp, lnk, secT } from "../../ui/controls.js";
import { applyGlass, applyTheme } from "../../ui/theme.js";
import { goTab } from "../../app/navigation.js";
import { I } from "../../content/library.js";
import { openCat } from "../library/library.js";
import { ibadetSifirla } from "../worship/worship.ts";
import { bugunHicri } from "../calendar/days.ts";
import { HADISLER, HADIS_VAR, hadisSifirla } from "../hadith/hadith.ts";
import { openSub, themeSheet, THN } from "../settings/settings.js";
import { yaziSayilari } from "../self/journal.ts";
import { ACH } from "../zikir/progress.js";

const TEMALAR: [string, string][] = [
  ["light", "Açık"],
  ["dark", "Koyu"],
  ["auto", "Oto"],
];

/** Açık / Koyu / Oto (sistem ayarı) seçimi; diğer temalar "Renkli" altında. */
function temaSecici(): HTMLElement {
  const secenek = [...TEMALAR, ["renkli", "Renkli"] as [string, string]];
  const sira = TEMALAR.findIndex(([k]) => k === S.theme);
  const secili = sira < 0 ? secenek.length - 1 : sira;
  const seg = mk("div", "seg");
  seg.setAttribute("role", "group");
  seg.setAttribute("aria-label", "Tema");
  seg.style.setProperty("--n", String(secenek.length));
  seg.style.setProperty("--i", String(secili));
  secenek.forEach(([k, ad], i) => {
    const b = mk("button", i === secili ? "on" : "", ad);
    b.setAttribute("aria-pressed", String(i === secili));
    b.onclick = () => {
      if (k === "renkli") return themeSheet();
      S.theme = k;
      save();
      applyTheme();
      applyGlass();
      renderMore();
    };
    seg.append(b);
  });
  return seg;
}

export function renderMore(): void {
  const h = $("more") as HTMLElement;
  h.innerHTML = "";
  const favori = I.filter((x: { id: string }) => (S.fav as Record<string, number>)[x.id]).length;
  const geri = "Profil";
  h.append(
    mk("h1", "lg", "Profil"),
    secT("Görünüm"),
    temaSecici(),
    secT("Yazılarım"),
    grp(
      lnk("📔 Günlüğüm", yaziSayilari().top + " yazı", () => openCat("d:gunluk")),
      lnk("🗓️ Haftalık ve aylık değerlendirme", "Geçmiş değerlendirmelerin", () => openCat("d:hafta")),
    ),
    secT("Kur’an ve namaz"),
    grp(
      lnk("📖 Kur’an", "Oku, ara, hatim", () => goTab("quran")),
      lnk("🕌 Namaz vakitleri ve kıble", "Vakitler, takvim", () => goTab("prayer")),
    ),
    secT("Dua ve zikirler"),
    grp(
      lnk("📚 Dua ve zikir kütüphanesi", I.length + " zikir, dua ve âyet", () => goTab("lib")),
      lnk("⭐ Favoriler ve klasörler", favori + " favori", () => openCat("fav")),
      lnk("🛡️ Korunma duaları", "Kitaptaki özel bölüm", () => openCat("k:kor")),
      lnk("🌿 Şifa âyetleri", "Kur’an’dan, okunuş ve anlamıyla", () => openCat("sifa")),
    ),
    ...(HADIS_VAR
      ? [
          secT("Hadis"),
          grp(
            lnk("📜 Hadisler", HADISLER.length + " sahih hadis, arama ve favoriler", () => {
              hadisSifirla();
              openCat("hadis");
            }),
          ),
        ]
      : []),
    secT("Takvim"),
    grp(lnk("🌙 Dini günler", bugunHicri() || "Kandiller, Ramazan ve bayramlar", () => openCat("gunler"))),
    secT("Takip"),
    grp(
      lnk("🤲 İbadet takibi", S.ibAc ? "Bugün ve özet" : "İsteğe bağlı", () => {
        ibadetSifirla();
        openCat("ibadet");
      }),
      lnk("📊 İstatistikler", "Günlük, haftalık ve toplam", () => goTab("stats")),
      lnk("🏅 Başarımlar", Object.keys(S.ach).length + " / " + ACH.length, () => openSub("ach", geri)),
    ),
    secT("Uygulama"),
    grp(
      lnk("🎭 Modlarım", "Tema: " + (THN as Record<string, string>)[S.theme], () => openSub("modes", geri)),
      lnk("⏰ Hatırlatma", "Takvim ve bildirim", () => openSub("remind", geri)),
      lnk("⚙️ Ayarlar", "Ses, yazı, sayaç, yedek", () => goTab("set")),
      lnk("ℹ️ Hakkında ve kaynaklar", "Sürüm ve kaynak", () => openSub("about", geri)),
    ),
    act("Nasıl kullanılır?", () => openSub("tips", geri)),
  );
}
