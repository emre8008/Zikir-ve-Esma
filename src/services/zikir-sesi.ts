import { sesDeposu } from "./ses-deposu.ts";

/* Bir zikrin ("b1") ya da sûrenin ("q:36") kişisel ses kaydını çalma ve kaydetme. Aynı anda tek ses çalar. */
export const ZSES = sesDeposu("kalp_ses");
/** Tekrar seçenekleri; 0 durdurulana kadar */
export const TEKRARLAR = [1, 3, 7, 33, 0];
export const KAYIT_SINIRI = 10 * 60 * 1000;

let e: HTMLAudioElement | null = null,
  kimin = "",
  tur = 0,
  tekrar = 1,
  aralik: { b: number; s: number } | null = null,
  is = 0,
  haber: () => void = () => {};
const D: (() => void)[] = [];
export const zikirSesiCaliyor = (): boolean => !!e && !e.paused;
export const calanZikir = (): string => kimin;
export const zikirSesi = () => ({ sn: e?.currentTime || 0, sure: e?.duration || 0, tur, tekrar, aralik });
/** Ekrandaki denetimler buradan haber alır */
export const sesDinle = (f: () => void): void => void (haber = f);
/** Ney, zikir sesi çalarken susar */
export const sesDurumu = (f: () => void): void => void D.push(f);
const durum = (): void => D.forEach((f) => f());
const degisti = (): void => {
  haber();
  durum();
};
export function sesTekrar(n: number): void {
  tekrar = n;
  if (e) e.loop = n === 0 && !aralik;
}
/** Yalnızca iki nokta arasını çalar; null tamamını */
export function sesAralik(x: { b: number; s: number } | null): void {
  aralik = x;
  tur = 1;
  sesTekrar(tekrar);
  if (e && x && (e.currentTime < x.b || e.currentTime > x.s)) e.currentTime = x.b;
  haber();
}
function turBitti(a: HTMLAudioElement): void {
  const bas = aralik?.b || 0;
  if (tekrar && tur >= tekrar) {
    tur = 1;
    a.pause();
    a.currentTime = bas;
    return degisti();
  }
  tur++;
  a.currentTime = bas;
  if (a.paused) a.play().catch(degisti);
}
export function sesKapat(): void {
  is++;
  if (e) {
    e.onended = e.onpause = e.onplay = e.ontimeupdate = e.onerror = null;
    e.pause();
    URL.revokeObjectURL(e.src);
    e = null;
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = null;
  }
  kimin = "";
  tur = 0;
  aralik = null;
  degisti();
}
export async function sesCal(id: string, ad: string): Promise<void> {
  if (e && kimin === id) return e.play();
  sesKapat();
  const n = is,
    d = await ZSES.oku(id);
  if (!d) throw new Error("yok");
  if (n !== is) return;
  const a = new Audio(URL.createObjectURL(new Blob([d.veri], { type: d.tur })));
  e = a;
  kimin = id;
  tur = 1;
  a.loop = tekrar === 0;
  a.onplay = a.onpause = degisti;
  a.ontimeupdate = () => {
    if (aralik && !a.paused && a.currentTime >= aralik.s) turBitti(a);
    haber();
  };
  a.onended = () => turBitti(a);
  if ("mediaSession" in navigator) {
    const m = navigator.mediaSession;
    m.metadata = new MediaMetadata({ title: ad.slice(0, 80), artist: "Kalp" });
    m.setActionHandler("play", () => void a.play().catch(degisti));
    m.setActionHandler("pause", () => a.pause());
  }
  await a.play();
}
export const sesDuraklat = (): void => e?.pause();
export function sesGit(sn: number): void {
  if (e && Number.isFinite(e.duration)) e.currentTime = Math.min(sn, e.duration);
}

/* Mikrofon: yalnızca düğmeye basınca istenir, kayıt bitince bırakılır */
let kayit: { r: MediaRecorder; id: string; bas: number; bitti: Promise<Blob> } | null = null;
export const kaydediyor = (): string => kayit?.id || "";
export const kayitSuresi = (): number => (kayit ? (Date.now() - kayit.bas) / 1000 : 0);
export const kayitVar = (): boolean =>
  typeof MediaRecorder !== "undefined" && typeof navigator.mediaDevices?.getUserMedia === "function";
export async function kayitBasla(id: string): Promise<void> {
  sesKapat();
  const a = await navigator.mediaDevices.getUserMedia({ audio: true });
  const P: Blob[] = [];
  try {
    const r = new MediaRecorder(a),
      bitti = new Promise<Blob>((tamam, hata) => {
        r.onstop = () => {
          a.getTracks().forEach((t) => t.stop());
          P.length ? tamam(new Blob(P, { type: r.mimeType || P[0].type })) : hata(new Error("ses"));
        };
      });
    bitti.catch(() => {});
    r.ondataavailable = (x) => x.data.size && P.push(x.data);
    r.start(1000);
    kayit = { r, id, bas: Date.now(), bitti };
    durum();
  } catch (x) {
    a.getTracks().forEach((t) => t.stop());
    throw x;
  }
}
/** Kaydı durdurur ve saklar. Eski kayıt ancak yenisi açılabiliyorsa değişir. */
export async function kayitBitir(): Promise<void> {
  if (!kayit) return;
  const { r, id, bitti } = kayit;
  kayit = null;
  durum();
  if (r.state !== "inactive") r.stop();
  await ZSES.yaz(id, await bitti, "Kendi sesim");
}
