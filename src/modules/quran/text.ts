import adres from "../../content/kuran.json?url";

/** [okunuş, anlam]. Anlamda "|" yazarın parantez içi açıklamalarını ayırır; "\n" sonrası yazarın notudur. */
export type Ayet = [string, string];
export interface Sure {
  no: number;
  ad: string;
  /** Kitaptaki nüzûl sırası */
  nuzul: number;
  /** Sûre başındaki satırlar (besmele; Tevbe’de yok) */
  bas: string[];
  ayet: Ayet[];
}
export const TOPLAM = 6236;
export const ESER = "Ahmed Hulûsi, “Kur’ân-ı Kerîm Çözümü”";
export const ADRES = "https://www.ahmedhulusi.org/tr/kuran";

/** Metin yüklenene kadar boştur. */
export let SURELER: Sure[] = [];
let bekleyen: Promise<void> | null = null;
/** Metni bir kez yükler; eksik ya da bozuk dosyayı kabul etmez. */
export function kuranYukle(): Promise<void> {
  bekleyen ??= fetch(adres)
    .then((r) => {
      if (!r.ok) throw new Error("kuran " + r.status);
      return r.json();
    })
    .then((d: { sureler: Sure[] }) => {
      if (d.sureler.length !== 114 || d.sureler.reduce((a, s) => a + s.ayet.length, 0) !== TOPLAM)
        throw new Error("kuran eksik");
      SURELER = d.sureler;
    })
    .catch((e) => {
      bekleyen = null;
      throw e;
    });
  return bekleyen;
}
export const sure = (n: number): Sure => SURELER[n - 1];
export const duzAnlam = (a: Ayet): string => a[1].replaceAll("|", "");
export const ayetMetni = (s: number, a: number): string =>
  sure(s).ayet[a - 1][0] +
  "\n\n" +
  duzAnlam(sure(s).ayet[a - 1]) +
  `\n\n— ${sure(s).ad} Sûresi ${s}:${a}\n${ESER} · ahmedhulusi.org`;
