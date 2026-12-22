import { day } from "../../core/state.js";
import { geriEkle, guncelle, sil } from "../../core/journal.ts";
import type { Tur, Yazi } from "../../core/journal.ts";
import { mk } from "../../ui/dom.js";
import { toast, toastUndo } from "../../ui/feedback.js";
import { refresh } from "../../app/navigation.js";
import { openCat } from "../library/library.js";
import { YER_YOK } from "./form.ts";

/** Yazı türleri: simge, ad, yazarken görünen soru, ipucu */
export const TUR: Record<Tur, [string, string, string, string?]> = {
  soru: ["❓", "Günün sorusu", ""],
  konu: ["🪞", "Konu değerlendirmesi", ""],
  dusun: ["💡", "Düşünce notu", ""],
  gunluk: ["✍️", "Günlük düşünce", "Bugün aklında ne var?"],
  degerlendirme: ["🌙", "Günlük değerlendirme", "Bugüne kısa bir bakış"],
  hedef: ["🎯", "Hedef", "Hayatında neyi istiyorsun?", "Ne, ne zaman, nerede? Küçük ve net olsun."],
  aliskanlik: [
    "🔁",
    "Değiştirmek istediğim alışkanlık",
    "Hangi alışkanlığını değiştirmek istiyorsun?",
    "Onu ne başlatıyor? Yerine ne koyabilirsin?",
  ],
  basari: ["🏅", "Başarı", "Neyi başardın?", "Küçük de olsa emek verdiğin bir şey"],
  ders: [
    "🧩",
    "Hatamdan çıkardığım ders",
    "Ne oldu ve ne öğrendin?",
    "Ne oldu, payım neydi, bir dahaki sefer ne yapacağım?",
  ],
  sukur: ["🌾", "Şükür listesi", "Bugün neye şükrediyorsun?", "Her satıra bir şey yazabilirsin"],
  soz: ["🤝", "Kendime sözüm", "Kendine hangi sözü veriyorsun?", "Tutabileceğin kadar küçük olsun"],
  mektup: ["✉️", "Gelecekteki bana mektup", "Gelecekteki kendine ne söylemek istersin?"],
  hafta: ["🗓️", "Haftalık değerlendirme", ""],
  ay: ["📅", "Aylık değerlendirme", ""],
};
/** Günlükten doğrudan yazılabilenler */
export const SERBEST: Tur[] = [
  "gunluk",
  "degerlendirme",
  "sukur",
  "basari",
  "ders",
  "hedef",
  "aliskanlik",
  "soz",
  "mektup",
];
/** İşaretlenip bitirilebilenler */
const BITER: Tur[] = ["hedef", "aliskanlik", "soz"];

export const gunYaz = (g: string, yil = true): string =>
  new Date(g + "T12:00:00").toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
    ...(yil && g.slice(0, 4) !== day().slice(0, 4) ? { year: "numeric" } : {}),
  });
export const kapali = (y: Yazi): boolean => y.tur === "mektup" && !!y.ac && y.ac > day();
export const yaziMetni = (y: Yazi): string =>
  [y.t || "", ...(y.c || []).map((x) => x.q + "\n" + x.a)].filter(Boolean).join("\n\n");

export function silGeriAl(id: string): void {
  const y = sil(id);
  if (!y) return toast("Silinemedi");
  refresh();
  toastUndo("Yazı silindi", () => {
    if (!geriEkle(y)) toast(YER_YOK);
    refresh();
  });
}

const acilan = new Set<string>();
/** `gun`: kartta tarih de yazılsın */
export function yaziKarti(y: Yazi, gun = false): HTMLElement {
  const d = mk("article", "card gkart yazi"),
    [im, ad] = TUR[y.tur],
    alt = mk("div", "halt"),
    saat = new Date(y.ts).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  const dg = (t: string, fn: () => void) => {
    const b = mk("button", "ano", t);
    b.setAttribute("aria-label", `${t}: ${ad}, ${gunYaz(y.g)}`);
    b.onclick = fn;
    alt.append(b);
  };
  d.dataset.id = y.id;
  d.append(
    mk(
      "p",
      "rsub",
      `${im} ${ad} · ${gun ? gunYaz(y.g) : saat}${y.gt ? " · düzenlendi" : ""}${y.bt ? " · ✓ tamamlandı" : ""}`,
    ),
  );
  if (y.b) d.append(mk("b", "dbas", y.b));
  if (kapali(y) && !acilan.has(y.id)) {
    d.append(mk("p", "", `🔒 ${gunYaz(y.ac as string)} günü açılacak.`));
    dg("Şimdi oku", () => {
      acilan.add(y.id);
      refresh();
    });
    dg("Sil", () => silGeriAl(y.id));
    d.append(alt);
    return d;
  }
  if (y.t) d.append(mk("p", "defnot", y.t));
  (y.c || []).forEach((x) => d.append(mk("p", "dq", x.q), mk("p", "defnot", x.a)));
  if (BITER.includes(y.tur))
    dg(y.bt ? "Sürüyor" : "Tamamlandı", () => {
      if (!guncelle(y.id, { bt: y.bt ? undefined : Date.now() })) toast(YER_YOK);
      refresh();
    });
  dg("Düzenle", () => openCat("d:duz:" + y.id));
  dg("Sil", () => silGeriAl(y.id));
  d.append(alt);
  return d;
}
/** Bir konuya ya da soruya bağlı eski yazılar; uzunsa ilk beşi */
export function gecmis(h: HTMLElement, baslik: string, L: Yazi[], hepsi = false): void {
  if (!L.length) return;
  h.append(
    mk("div", "sec", `${baslik} (${L.length})`),
    ...L.slice(0, hepsi ? L.length : 5).map((y) => yaziKarti(y, true)),
  );
  if (!hepsi && L.length > 5) {
    const b = mk("button", "full", "Hepsini göster");
    b.onclick = () => b.replaceWith(...L.slice(5).map((y) => yaziKarti(y, true)));
    h.append(b);
  }
}
