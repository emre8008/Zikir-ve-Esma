import { $ } from "../../core/state.js";
import { mk } from "../../ui/dom.js";
import { act, foot, grp } from "../../ui/controls.js";
import { closeSheet, sheet } from "../../ui/sheet.js";
import { HADISLER, hadisGoster, paylasMetin } from "../hadith/hadith.ts";
import { downloadText } from "../stats/data.js";
import {
  DOGRULANAN_YIL,
  diniGunTakvimi,
  diniGunler,
  geceMetni,
  gunBasi,
  hicri,
  hicriMetin,
  kalanGun,
} from "../../services/hijri.ts";
import type { DiniGun } from "../../services/hijri.ts";

const tarih = (d: Date, o: Intl.DateTimeFormatOptions): string =>
  d.toLocaleDateString("tr-TR", { timeZone: "UTC", ...o });
const kalanMetni = (x: DiniGun, bugun: Date): string => {
  const n = kalanGun(x, bugun);
  return n > 1 ? n + " gün" : n ? "Yarın" : x.gece ? "Bu gece" : "Bugün";
};
function ayrinti(x: DiniGun, yil = false): string {
  const y: Intl.DateTimeFormatOptions = yil ? { year: "numeric" } : {};
  const ilk = tarih(x.bas, { day: "numeric", month: "long", weekday: "long", ...y });
  if (x.gece) return `${ilk} · ${geceMetni(x.bas)}`;
  if (x.sure === 1) return ilk;
  const son = new Date(x.bas.getTime() + (x.sure - 1) * 86400000);
  return `${ilk} – ${tarih(son, { day: "numeric", month: "long", weekday: "long", ...y })}`;
}
/** Bugünün hicrî tarihi; tarayıcı desteklemiyorsa boş */
export function bugunHicri(): string {
  const h = hicri(gunBasi(new Date()));
  return h ? hicriMetin(h) : "";
}
/** Önümüzdeki bir hafta içindeki ilk dini gün */
export function yaklasanGun(): { ad: string; ne: string } | null {
  const b = gunBasi(new Date()),
    x = diniGunler(b, 8)[0];
  return x ? { ad: x.ad, ne: kalanMetni(x, b) + " · " + ayrinti(x) } : null;
}
export const gunMetni = (x: DiniGun): string =>
  `${x.ad}${x.tahmini ? " (tahminî)" : ""}\n${ayrinti(x, true)}\n${x.hicri}`;
/** Metninde o günün geçtiği hadis; bağ kurulamayan günlerde gösterilmez */
const HADIS: Record<string, string> = { "Ramazan’ın başlangıcı": "3591" };
function gunSheet(x: DiniGun): void {
  sheet(x.ad, (a: HTMLElement) => {
    const k = mk("button", "full", "Kapat"),
      ilgili = HADISLER.find((h) => h.id === HADIS[x.ad]);
    k.onclick = closeSheet;
    a.append(
      mk("p", "cap", `${ayrinti(x)} · ${x.hicri}`),
      grp(
        act("Paylaş", () => {
          closeSheet();
          paylasMetin(gunMetni(x));
        }),
        ...(ilgili
          ? [
              act("İlgili hadis", () => {
                closeSheet();
                hadisGoster(ilgili);
              }),
            ]
          : []),
      ),
      k,
    );
  });
}
export function renderGunler(): void {
  const h = $("catb") as HTMLElement,
    b = gunBasi(new Date()),
    L = diniGunler(b);
  h.innerHTML = "";
  ($("cnt2") as HTMLElement).textContent = "Dini günler";
  h.append(mk("h1", "lg", "Dini günler"));
  if (!L.length) {
    h.append(mk("div", "card bilgi", "Bu tarayıcı hicrî takvimi desteklemiyor. Tarayıcını güncelleyip yeniden dene."));
    return;
  }
  h.append(mk("p", "cap", `Bugün ${bugunHicri()}`));
  let yil = 0,
    g: HTMLElement | null = null;
  L.forEach((x) => {
    const y = x.bas.getUTCFullYear();
    if (y !== yil || !g) {
      yil = y;
      g = mk("div", "group");
      h.append(mk("div", "sec", y > DOGRULANAN_YIL ? y + " · tahminî" : String(y)), g as HTMLElement);
    }
    const r = mk("button", "row dgun"),
      m = mk("div", "rm");
    m.append(mk("div", "", x.ad), mk("div", "rsub", ayrinti(x)), mk("div", "rsub", x.hicri));
    r.append(m, mk("b", "", kalanMetni(x, b)));
    r.onclick = () => gunSheet(x);
    (g as HTMLElement).append(r);
  });
  h.append(
    foot(
      `Türkiye takvimine göredir. ${DOGRULANAN_YIL} sonuna kadarki günler yayımlanmış listelerle karşılaştırıldı; sonrası hesaptır ve bir gün değişebilir. ` +
        "Hicrî gün akşam ezanıyla başlar; burada gündüzün tarihi yazar.",
    ),
    grp(
      act("Bu günleri takvime ekle", () =>
        downloadText("dini-gunler.ics", diniGunTakvimi(L, new Date()), "text/calendar"),
      ),
    ),
    foot("İnen dosyayı açınca günler takvimine eklenir ve o gün sabah 9’da hatırlatır."),
  );
}
