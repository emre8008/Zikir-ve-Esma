import { $, S, save } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { grp, lnk, secT } from "../../ui/controls.js";
import { applyGlass, applyTheme } from "../../ui/theme.js";
import { goTab } from "../../app/navigation.js";
import { openCat } from "../library/library.js";
import { ibadetSifirla } from "../worship/worship.ts";
import { HADIS_VAR, hadisSifirla } from "../hadith/hadith.ts";
import { openSub, themeSheet, THN } from "../settings/settings.js";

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

/** Büyük, simgeli kareler: her bölüme tek dokunuş */
const kare = (im: string, ad: string, ac: () => void): HTMLElement => {
  const b = mk("button", "mkare"),
    i = mk("span", "mim", im);
  i.setAttribute("aria-hidden", "true");
  b.append(i, mk("span", "", ad));
  b.onclick = ac;
  return b;
};
const kareler = (...L: HTMLElement[]): HTMLElement => {
  const g = mk("div", "mizgara");
  g.append(...L);
  return g;
};
export function renderMore(): void {
  const h = $("more") as HTMLElement;
  h.innerHTML = "";
  const geri = "Menü",
    git = (k: string) => () => openCat(k);
  h.append(
    mk("h1", "lg", "Menü"),
    secT("İbadet"),
    kareler(
      kare("🕌", "Namaz ve kıble", () => goTab("prayer")),
      kare("🌙", "Dini günler", git("gunler")),
      kare("🤲", "İbadet takibi", () => {
        ibadetSifirla();
        openCat("ibadet");
      }),
      kare("🌿", "Şifa âyetleri", git("sifa")),
      kare("🛡️", "Korunma duaları", git("k:kor")),
      kare("⭐", "Favoriler", git("fav")),
      ...(HADIS_VAR
        ? [
            kare("📜", "Hadisler", () => {
              hadisSifirla();
              openCat("hadis");
            }),
          ]
        : []),
    ),
    secT("Gönül ve yazılar"),
    kareler(
      kare("🌹", "Gönül Sözleri", git("d:gonul")),
      kare("📔", "Günlüğüm", git("d:gunluk")),
      kare("🗓️", "Haftalık değerlendirme", git("d:hafta")),
    ),
    secT("Gelişimim"),
    kareler(
      kare("📊", "İstatistikler", () => goTab("stats")),
      kare("🏅", "Başarımlar", () => openSub("ach", geri)),
      kare("⏰", "Hatırlatma", () => openSub("remind", geri)),
    ),
    secT("Görünüm"),
    temaSecici(),
    grp(
      lnk("Modlar", "Tema, yazı ve ses tek dokunuşla", () => openSub("modes", geri)),
      lnk("Tema", (THN as Record<string, string>)[S.theme], themeSheet),
    ),
    secT("Uygulama"),
    grp(
      lnk("Ayarlar", "Ses, yazı, sayaç, yedek", () => goTab("set")),
      lnk("Nasıl kullanılır?", "Kısa ipuçları", () => openSub("tips", geri)),
      lnk("Hakkında ve kaynaklar", "Sürüm ve kaynak", () => openSub("about", geri)),
    ),
  );
}
