import { S } from "../core/state.js";
import { CATV, TAB } from "../ui/dom.js";
import { SESSIZ, ac } from "../ui/feedback.js";
import { okuDurumu, okuyor } from "./oku.ts";
import { kaydediyor, sesDurumu, zikirSesiCaliyor } from "./zikir-sesi.ts";
import { neyDosyaOku } from "./ney-kendi.ts";

/* Arka planda hafif ney. Gerçek icra: "Segah-Ney.wav", Freesound 115614, xserra, CC BY 4.0 (public/lisanslar.txt).
   Kayıt dosyası değişmez; çalarken ses düzeyi, dip uğultusu ve yankı ayarlanır. */
const HIZ = 32000,
  ARA = 6; // İki çalış arasındaki sessizlik (sn)
let sure = 70;
export async function neyHazirla(): Promise<AudioBuffer> {
  const y = await fetch("ney.mp3");
  if (!y.ok) throw new Error("ney " + y.status);
  const ham = await new OfflineAudioContext(1, 1, HIZ).decodeAudioData(await y.arrayBuffer()),
    c = new OfflineAudioContext(1, Math.ceil((ham.duration + ARA) * HIZ), HIZ),
    k = c.createBufferSource(),
    alt = c.createBiquadFilter(),
    g = c.createGain(),
    yanki = c.createConvolver(),
    islak = c.createGain(),
    yb = c.createBuffer(1, HIZ * 2.4, HIZ),
    d = yb.getChannelData(0),
    son = ham.duration;
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  yanki.buffer = yb;
  islak.gain.value = 0.35;
  alt.type = "highpass";
  alt.frequency.value = 160;
  g.gain.setValueAtTime(0, 0);
  g.gain.linearRampToValueAtTime(2.2, 1.2);
  g.gain.setValueAtTime(2.2, son - 2.5);
  g.gain.linearRampToValueAtTime(0, son - 0.1);
  k.buffer = ham;
  k.connect(alt).connect(g);
  g.connect(c.destination);
  g.connect(yanki).connect(islak).connect(c.destination);
  k.start();
  return c.startRendering();
}

interface Calan {
  g: GainNode;
  dur: () => void;
}
let tampon: Promise<AudioBuffer> | null = null,
  kendi: Promise<{ e: HTMLAudioElement; k: AudioNode } | null> | null = null,
  calan: Calan | null = null,
  yer = 0,
  dokunuldu = false,
  is = 0;
export const neyCaliyor = (): boolean => !!calan;
const seviye = (): number => (S.neyV / 100) ** 1.4 * 0.9;
/** Kur'an okunurken ve sessiz zikir modunda susar; uygulama arka plandayken de çalmaz */
const uygun = (): boolean =>
  S.ney &&
  !SESSIZ &&
  !zikirSesiCaliyor() &&
  !kaydediyor() &&
  !okuyor() &&
  dokunuldu &&
  !document.hidden &&
  TAB !== "quran" &&
  !/^(q:|sifa$)/.test(String(CATV));

/** Kişinin seçtiği kayıt. Uzun dosyalar belleğe açılmaz, akarak çalınır. */
async function kendiKaydi(a: AudioContext): Promise<{ e: HTMLAudioElement; k: AudioNode } | null> {
  const d = await neyDosyaOku().catch(() => undefined);
  if (!d) return null;
  const e = new Audio(URL.createObjectURL(new Blob([d.veri], { type: d.tur })));
  e.loop = true;
  return { e, k: a.createMediaElementSource(e) };
}
function sustur(): void {
  is++;
  if (!calan) return;
  const { g, dur } = calan,
    s = g.context.currentTime;
  calan = null;
  g.gain.cancelScheduledValues(s);
  g.gain.setTargetAtTime(0, s, 0.25);
  dur();
}
/** Kayıt değişince: çalanı bırak, yenisiyle başla */
export async function neyDegisti(): Promise<void> {
  const eski = kendi;
  sustur();
  kendi = null;
  const k = await eski;
  if (k) {
    k.e.pause();
    URL.revokeObjectURL(k.e.src);
  }
  await neyGuncelle();
}
export async function neyGuncelle(): Promise<void> {
  if (!uygun()) return sustur();
  const a = ac() as AudioContext | null;
  if (!a || typeof OfflineAudioContext === "undefined") return;
  if (calan) {
    calan.g.gain.setTargetAtTime(seviye(), a.currentTime, 0.15);
    return;
  }
  const n = ++is,
    vaz = (): boolean => n !== is || !!calan || !uygun(),
    ac2 = (): GainNode => {
      const g = a.createGain();
      g.gain.setValueAtTime(0, a.currentTime);
      g.gain.setTargetAtTime(seviye(), a.currentTime, 0.9);
      g.connect(a.destination);
      return g;
    };
  const m = await (kendi ??= kendiKaydi(a));
  if (vaz()) return;
  if (m)
    try {
      await m.e.play();
      if (vaz()) {
        if (!calan) m.e.pause();
        return;
      }
      const g = ac2();
      m.k.disconnect();
      m.k.connect(g);
      calan = {
        g,
        dur: () =>
          setTimeout(() => {
            if (!calan) m.e.pause();
          }, 1200),
      };
      return;
    } catch {
      if (vaz()) return; // Kendi kaydı çalınamadı: hazır kayda dönülür
    }
  try {
    const b = await (tampon ??= neyHazirla());
    sure = b.duration;
    if (vaz()) return;
    const k = a.createBufferSource(),
      bas = a.currentTime - yer,
      g = ac2();
    k.buffer = b;
    k.loop = true;
    k.connect(g);
    k.start(0, yer);
    calan = {
      g,
      dur: () => {
        yer = (a.currentTime - bas) % sure;
        k.stop(a.currentTime + 1.2);
      },
    };
  } catch {
    tampon = null; // Kayıt yüklenemezse uygulama sessiz sürer
  }
}
/** Tarayıcılar sesi ancak bir dokunuştan sonra çalmaya izin verir */
export function initNey(): void {
  const ilk = (): void => {
    dokunuldu = true;
    void neyGuncelle();
  };
  for (const o of ["click", "keydown"]) document.addEventListener(o, ilk, { once: true, capture: true });
  sesDurumu(() => void neyGuncelle());
  okuDurumu(() => void neyGuncelle());
  document.addEventListener("visibilitychange", () => void neyGuncelle());
}
