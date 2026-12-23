/* Gönül Sözleri arşivi. Veri: tools/sozler/*.txt → node tools/sozler/uret.mjs → sozler.json */
import VERI from "./sozler.json";

/** e: eserin metninde bulundu · r: sonradan yazılan bir eserde ona nispet ediliyor · d: doğrulanamadı */
export type Durum = "e" | "r" | "d";
export interface Soz {
  id: string;
  t: string;
  kim: string;
  eser: string;
  konu: string;
  d: Durum;
  /** Türkçesi uygulamanın kendi çevirisi */
  ceviri: boolean;
  sor: string;
  dus: string;
  adim: string;
}
export const KATEGORI: Record<string, string> = {
  sevgi: "Allah sevgisi",
  ask: "İlahi aşk",
  sabir: "Sabır",
  sukur: "Şükür",
  tevekkul: "Tevekkül",
  vefa: "Vefa",
  merhamet: "Merhamet",
  nefis: "Nefis terbiyesi",
  temiz: "Gönül temizliği",
  tevazu: "Tevazu",
  ken: "Kendini tanımak",
  dunya: "Dünya hayatı",
  olum: "Ölüm ve ahiret",
  insan: "İnsan sevgisi",
  ilim: "İlim ve irfan",
  hakikat: "Hakikat arayışı",
  tefekkur: "Tefekkür",
  huzur: "Huzur ve sükûnet",
  kalp: "Kalp ve gönül",
};
export const DURUM: Record<Durum, [string, string]> = {
  e: ["Eserden", "Söz, adı geçen eserin metninde bulundu. Yazma nüshalar arasında küçük farklar olabilir."],
  r: [
    "Rivayet",
    "Söz, sonradan yazılan bu eserde ona nispet edilerek aktarılır; kendi kaleminden çıktığı kesin değildir.",
  ],
  d: ["Doğrulanamadı", "Söz bu adla yaygındır; ancak ona ait olduğunu gösteren bir kaynak bulunamadı."],
};
const KAYNAK = VERI.kaynaklar as { kim: string; eser: string; d: Durum; c?: number }[];
const HEPSI: Soz[] = (VERI.sozler as [string, number, string, string, string, string, string][]).map(
  ([id, k, konu, t, sor, dus, adim]) => ({
    id,
    t,
    konu,
    sor,
    dus,
    adim,
    kim: KAYNAK[k].kim,
    eser: KAYNAK[k].eser,
    d: KAYNAK[k].d,
    ceviri: !!KAYNAK[k].c,
  }),
);
/** Açılışta, günün sözünde ve aramada yalnızca bunlar kullanılır */
export const GONUL: Soz[] = HEPSI.filter((x) => x.d !== "d");
export const ATFEDILEN: Soz[] = HEPSI.filter((x) => x.d === "d");
export const sozBul = (id: string): Soz | undefined => HEPSI.find((x) => x.id === id);
