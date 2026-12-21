import K from "../../content/sources.json";
import { mk } from "../../ui/dom.js";

interface Madde {
  tur: string;
  ayet?: string[];
  uyarlama?: number;
  rivayet?: number;
  anlam?: string;
}
const maddeler = K.maddeler as Record<string, Madde>;
const sureler = K.sureler as Record<string, string>;
export const KITAP = K.kitap.yazar + ", “" + K.kitap.ad + "”";

export const kaynakOf = (id: string): Madde | undefined => maddeler[id];
/** "65:2-3" → "Talâk 65:2-3" */
export const ayetAdi = (r: string): string => sureler[r.split(":")[0]] + " " + r;
const ayetler = (m: Madde): string => (m.ayet || []).map(ayetAdi).join(", ");

/** Okuma ekranındaki kaynak kutusu; kullanıcının kendi zikirlerinde yoktur. */
export function kaynakKutusu(id: string): HTMLElement | null {
  const m = kaynakOf(id);
  if (!m) return null;
  const d = mk("details", "more kaynak"),
    satir = (b: string, t: string) => {
      const p = mk("p");
      p.append(mk("b", "", b + ": "), t);
      d.append(p);
    };
  d.append(mk("summary", "", "Kaynak · " + (m.ayet ? ayetler(m) : "Dua ve Zikir")));
  satir("Kitap", KITAP + ". Okunuş, anlam ve önerilen sayı kitapla karşılaştırıldı.");
  if (m.ayet)
    satir(
      m.uyarlama ? "İlgili âyet" : "Âyet",
      ayetler(m) +
        (m.uyarlama ? ". Metin âyetin birebir kendisi değildir." : ".") +
        " Numara, açık bir Kur’ân verisiyle karşılaştırıldı.",
    );
  if (m.anlam) satir("Anlam", "Tamamı ya da bir kısmı kitapta yok; kelime karşılığı olarak eklenmiş.");
  if (m.rivayet) satir("Rivayet ve fazilet", "Kitaptan aktarılmıştır; hadis eseri ve numarası henüz doğrulanmadı.");
  return d;
}
/** Paylaşılan metnin altına eklenecek kaynak satırı */
export const kaynakSatiri = (id: string): string => {
  const m = kaynakOf(id);
  return m ? KITAP + (m.ayet ? " · " + (m.uyarlama ? "ilgili âyet: " : "") + ayetler(m) : "") + "\n" : "";
};
/** Hakkında ekranı için özet */
export const kaynakOzeti = (): string => {
  const L = Object.values(maddeler),
    n = (f: (m: Madde) => unknown) => L.filter(f).length;
  return (
    `${n((m) => m.ayet)} maddede âyet numarası karşılaştırıldı. ` +
    `${L.length} madde kitapla karşılaştırıldı. ` +
    `${n((m) => m.rivayet)} maddedeki rivayet hadis kaynaklarıyla henüz karşılaştırılmadı.`
  );
};
