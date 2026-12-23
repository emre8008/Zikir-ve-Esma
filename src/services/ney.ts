import { S } from "../core/state.js";
import { CATV, TAB } from "../ui/dom.js";
import { ac } from "../ui/feedback.js";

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

let tampon: Promise<AudioBuffer> | null = null,
  calan: { k: AudioBufferSourceNode; g: GainNode; bas: number } | null = null,
  yer = 0,
  dokunuldu = false,
  is = 0;
export const neyCaliyor = (): boolean => !!calan;
const seviye = (): number => (S.neyV / 100) ** 1.4 * 0.9;
/** Kur'an okunurken susar; uygulama arka plandayken de çalmaz */
const uygun = (): boolean =>
  S.ney && dokunuldu && !document.hidden && TAB !== "quran" && !/^(q:|sifa$)/.test(String(CATV));

export async function neyGuncelle(): Promise<void> {
  if (!uygun()) {
    is++;
    if (calan) {
      const { k, g, bas } = calan,
        a = k.context;
      calan = null;
      yer = (a.currentTime - bas) % sure;
      g.gain.cancelScheduledValues(a.currentTime);
      g.gain.setTargetAtTime(0, a.currentTime, 0.25);
      k.stop(a.currentTime + 1.2);
    }
    return;
  }
  const a = ac() as AudioContext | null;
  if (!a || typeof OfflineAudioContext === "undefined") return;
  if (calan) {
    calan.g.gain.setTargetAtTime(seviye(), a.currentTime, 0.15);
    return;
  }
  const n = ++is;
  try {
    const b = await (tampon ??= neyHazirla());
    sure = b.duration;
    if (n !== is || calan || !uygun()) return;
    const k = a.createBufferSource(),
      g = a.createGain();
    k.buffer = b;
    k.loop = true;
    g.gain.setValueAtTime(0, a.currentTime);
    g.gain.setTargetAtTime(seviye(), a.currentTime, 0.9);
    k.connect(g).connect(a.destination);
    k.start(0, yer);
    calan = { k, g, bas: a.currentTime - yer };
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
  document.addEventListener("visibilitychange", () => void neyGuncelle());
}
