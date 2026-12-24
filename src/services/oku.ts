import { S } from "../core/state.js";
import { kaydediyor, sesDuraklat, sesDurumu, zikirSesiCaliyor } from "./zikir-sesi.ts";

/* Sesli okuma: telefonun kendi Türkçe sesi. Yalnızca cihazda çalıştığını bildiren sesler kullanılır;
   metni internete gönderen sesler seçilmez. */
export interface Parca {
  el: HTMLElement;
  t: string;
}
/** Okunacakları yeniden toplar; ekran yeniden çizilince okuma yerini bulmak için */
export type Topla = () => Parca[];
/** 1× doğal hızdan biraz ağırdır: sözler daha anlaşılır olur */
const AGIR = 0.9;
export const HIZLAR = ["0.8", "1", "1.2", "1.5"];

const motor = (): SpeechSynthesis | null => ("speechSynthesis" in window ? window.speechSynthesis : null);
/** iPhone ve bazı Androidler ses kalitesini adında yazar */
const kalite = (v: SpeechSynthesisVoice): number => {
  const t = v.name + " " + v.voiceURI;
  return /premium|neural|siri/i.test(t)
    ? 3
    : /enhanced|geliştirilmiş/i.test(t)
      ? 2
      : /compact|eloquence/i.test(t)
        ? 0
        : 1;
};
/** Cihazdaki Türkçe sesler; kaliteli olanlar önce */
export const turkceSesler = (): SpeechSynthesisVoice[] =>
  (motor()?.getVoices() || [])
    .filter((v) => /^tr([-_]|$)/i.test(v.lang) && v.localService)
    .sort((a, b) => kalite(b) - kalite(a) || +b.default - +a.default);
/** Yedekte ve ayarda saklanan ses kimliği */
export const sesKimligi = (v: SpeechSynthesisVoice): string => v.voiceURI.slice(0, 80);

let topla: Topla = () => [],
  L: Parca[] = [],
  i = 0,
  B: string[] = [],
  j = 0,
  is = 0,
  calan = false,
  deneme = false,
  baslayamadi = 0,
  u: SpeechSynthesisUtterance | null = null,
  kilit: WakeLockSentinel | null = null,
  hata: (t: string) => void = () => {};
const D: (() => void)[] = [];
export const okuDurumu = (f: () => void): void => void D.push(f);
export const okuHatasi = (f: (t: string) => void): void => void (hata = f);
/** Okuma açık mı (duraklatılmış da olabilir) */
export const okumaAcik = (): boolean => L.length > 0;
export const okuyor = (): boolean => calan || deneme;
export const secilenSes = (): SpeechSynthesisVoice | undefined => {
  const V = turkceSesler();
  return V.find((v) => sesKimligi(v) === S.okSes) || V[0];
};
export const okunanParca = (): { p?: Parca; i: number; n: number } => ({ p: L[i], i, n: L.length });
const degisti = (): void => D.forEach((f) => f());

/** Uzun metni cümle sınırlarından böler: uzun parçalar bazı tarayıcılarda yarıda kesilir */
export function bol(t: string, sinir = 180): string[] {
  const O: string[] = [];
  let k = "";
  for (let c of t.match(/[^.!?…;:]+[.!?…;:]*["”’)»]*\s*|[.!?…;:]+\s*/g) || []) {
    if (k && (k + c).length > sinir) {
      O.push(k);
      k = "";
    }
    while (c.length > sinir) {
      const y = Math.max(c.lastIndexOf(", ", sinir) + 1, 0) || c.lastIndexOf(" ", sinir);
      if (y <= 0) break;
      O.push(c.slice(0, y));
      c = c.slice(y).trimStart();
    }
    k += c;
  }
  O.push(k);
  return O.map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x));
}

async function uyanik(ac: boolean): Promise<void> {
  if (!ac) {
    void kilit?.release().catch(() => {});
    kilit = null;
  } else if (!kilit && navigator.wakeLock && !document.hidden) {
    const k = await navigator.wakeLock.request("screen").catch(() => null);
    if (!k) return;
    if (!calan || kilit) return void k.release().catch(() => {});
    kilit = k;
    k.addEventListener("release", () => kilit === k && (kilit = null));
  }
}
function sus(): void {
  is++;
  deneme = false;
  clearTimeout(baslayamadi);
  u = null;
  motor()?.cancel();
}
function cumle(t: string): SpeechSynthesisUtterance | null {
  const v = secilenSes();
  if (!v) return null;
  const x = new SpeechSynthesisUtterance(t);
  x.voice = v;
  x.lang = v.lang.replace("_", "-");
  x.rate = (+S.okHiz || 1) * AGIR;
  x.pitch = +S.okTon || 1;
  x.volume = 1;
  return x;
}
/** Ayarlarda seçilen sesi, tonu ve hızı kısa bir cümleyle dinletir */
export function sesDene(): void {
  if (kaydediyor()) return;
  okuKapat();
  sesDuraklat();
  sus();
  const x = cumle("Bir an dur. Kendini, hayatını ve Rabbini düşün."),
    n = is;
  if (!x) return;
  const bitti = (): void => {
    if (n !== is) return;
    deneme = false;
    degisti();
  };
  x.onend = x.onerror = bitti;
  u = x;
  deneme = true;
  motor()?.speak(x);
  degisti();
}
function soyle(): void {
  sus();
  const m = motor(),
    n = is;
  if (!m || !B[j]) return ilerle();
  const x = cumle(B[j]);
  if (!x) return durdurHata();
  x.onstart = () => n === is && clearTimeout(baslayamadi);
  x.onend = () => {
    if (n !== is) return;
    j++;
    if (j < B.length) soyle();
    else ilerle();
  };
  x.onerror = () => n === is && durdurHata();
  u = x; // başvuru tutulmazsa bazı tarayıcılar bitiş olayını göndermez
  baslayamadi = window.setTimeout(() => n === is && !document.hidden && durdurHata(), 8000);
  m.speak(u);
}
const durdurHata = (): void => {
  okuKapat();
  hata("Sesli okuma başlatılamadı");
};
function git(k: number): void {
  i = k;
  j = 0;
  B = bol(L[i].t);
  if (calan) soyle();
  degisti();
}
function ilerle(): void {
  if (i + 1 < L.length) git(i + 1);
  else okuKapat();
}
export function okuKapat(): void {
  if (!L.length) return;
  L = [];
  B = [];
  calan = false;
  sus();
  void uyanik(false);
  degisti();
}
export function okuDuraklat(): void {
  if (!calan) return;
  calan = false;
  // Duraklatma her telefonda çalışmadığı için susturulur, aynı cümleden sürdürülür
  sus();
  void uyanik(false);
  degisti();
}
export function okuSurdur(): void {
  if (!L.length || calan) return;
  calan = true;
  sesDuraklat();
  soyle();
  void uyanik(true);
  degisti();
}
export const okuAtla = (y: number): void => {
  const k = i + y;
  if (k >= 0 && k < L.length) git(k);
};
/** Hız ya da ses değişince aynı cümleden sürer */
export const okuYenile = (): void => {
  if (calan) soyle();
  degisti();
};
async function sesleriBekle(): Promise<void> {
  const m = motor();
  if (!m || m.getVoices().length) return;
  await new Promise<void>((r) => {
    const t = setTimeout(r, 2000);
    m.addEventListener("voiceschanged", () => (clearTimeout(t), r()), { once: true });
  });
}
/** Okumayı başlatır. Cihazda Türkçe ses yoksa false döner. */
export async function okuBaslat(f: Topla, bas = 0): Promise<boolean> {
  okuKapat();
  const n = is;
  if (!turkceSesler().length) await sesleriBekle();
  if (!turkceSesler().length) return false;
  if (n !== is) return true;
  const Y = f();
  if (!Y.length) return true;
  topla = f;
  L = Y;
  calan = true;
  sesDuraklat();
  git(Math.min(bas, L.length - 1));
  void uyanik(true);
  return true;
}
/** Ekran değişti: metin hâlâ duruyorsa yerini bulur, yoksa susar */
function ekranDegisti(): void {
  const p = L[i];
  if (!p) return;
  const gorunur = (e: HTMLElement): boolean => {
    const k = e.closest(".page, .tab");
    return e.isConnected && (!k || k.classList.contains("on"));
  };
  if (gorunur(p.el)) return;
  const Y = topla(),
    k = Y[i]?.t === p.t ? i : Y.findIndex((x) => x.t === p.t);
  if (k < 0 || !gorunur(Y[k].el)) return okuKapat();
  L = Y;
  i = k;
  degisti();
}
export function initOku(): void {
  motor()?.getVoices(); // ses listesi ilk dokunuşa kadar hazır olsun
  let g: MutationObserver | null = null;
  okuDurumu(() => {
    if (!L.length) {
      g?.disconnect();
      g = null;
    } else if (!g) {
      g = new MutationObserver(ekranDegisti);
      g.observe(document.getElementById("app") as HTMLElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
    }
  });
  // Kişinin kendi kaydı çalınca ya da kayıt başlayınca okuma susar
  sesDurumu(() => {
    if (kaydediyor()) {
      okuKapat();
      if (deneme) sus();
    } else if (zikirSesiCaliyor()) okuDuraklat();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !calan) return;
    void uyanik(true);
    if (!motor()?.speaking) soyle();
  });
  addEventListener("pagehide", () => {
    okuKapat();
    if (deneme) sus();
  });
}
