import { S } from "../core/state.js";
import { CATV, TAB } from "../ui/dom.js";
import { ac } from "../ui/feedback.js";

/* Arka planda hafif ney sesi. Kayıt değildir: ezgi ve ses uygulamada üretilir (telifsiz, çevrimdışı).
   Bir kez hesaplanıp döngüyle çalınır; pil için her nota canlı üretilmez. */
const HIZ = 24000;
/** Uşşak dizisi, dügâhtan yukarı koma olarak (1 oktav = 53 koma); -1 yegâh yönündeki rast perdesi */
const KOMA: Record<number, number> = { [-1]: -9, 0: 0, 1: 7, 2: 13, 3: 22, 4: 31, 5: 35, 6: 44, 7: 53 };
const DUGAH = 293.66;
const frekans = (p: number): number => DUGAH * 2 ** (KOMA[p] / 53);
/** Cümleler: [perde, süre (sn)]; cümle aralarında nefes payı vardır */
export const EZGI: [number, number][][] = [
  [[0, 2.6], [1, 0.7], [2, 1.0], [1, 0.8], [0, 3.2]],
  [[2, 0.8], [3, 2.8], [2, 0.7], [1, 0.9], [2, 0.6], [1, 0.8], [0, 3.0]],
  [[3, 0.7], [4, 3.0], [3, 0.6], [5, 0.6], [4, 1.4], [3, 2.6]],
  [[4, 0.8], [5, 1.0], [4, 0.7], [3, 1.0], [2, 0.8], [3, 2.8]],
  [[4, 0.6], [6, 0.8], [7, 3.2], [6, 0.7], [5, 0.7], [4, 2.8]],
  [[5, 0.7], [4, 0.7], [3, 1.2], [2, 0.7], [1, 1.0], [2, 2.4]],
  [[3, 0.7], [2, 0.7], [1, 1.2], [0, 0.8], [-1, 1.2], [0, 4.2]],
]; // prettier-ignore
const NEFES = 1.7;
export const SURE = 2 + EZGI.reduce((a, c) => a + NEFES + c.reduce((b, n) => b + n[1], 0), 0) + 4;

export async function neyUret(): Promise<AudioBuffer> {
  const c = new OfflineAudioContext(1, Math.ceil(SURE * HIZ), HIZ),
    cikis = c.createGain(),
    yanki = c.createConvolver(),
    islak = c.createGain(),
    yb = c.createBuffer(1, HIZ * 2.6, HIZ),
    yd = yb.getChannelData(0),
    gurultu = c.createBuffer(1, HIZ * 3, HIZ),
    gd = gurultu.getChannelData(0);
  // Aynı sesi her seferinde üretsin diye sabit tohumlu rastgelelik
  let t0 = 7;
  const rast = () => ((t0 = (t0 * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let i = 0; i < yd.length; i++) yd[i] = rast() * (1 - i / yd.length) ** 3;
  for (let i = 0; i < gd.length; i++) gd[i] = rast();
  yanki.buffer = yb;
  islak.gain.value = 0.5;
  cikis.connect(c.destination);
  cikis.connect(yanki).connect(islak).connect(c.destination);

  // Dem: ezginin altında bir oktav aşağıdan, çok kısık
  const dem = c.createOscillator(),
    dg = c.createGain();
  dem.frequency.value = DUGAH / 2;
  dg.gain.setValueAtTime(0, 0);
  dg.gain.linearRampToValueAtTime(0.035, 5);
  dg.gain.setValueAtTime(0.035, SURE - 8);
  dg.gain.linearRampToValueAtTime(0, SURE - 3);
  dem.connect(dg).connect(cikis);
  dem.start(0);

  let t = 2;
  for (const cumle of EZGI) {
    const boy = cumle.reduce((a, n) => a + n[1], 0),
      son = t + boy,
      zarf = c.createGain(),
      titre = c.createOscillator(),
      td = c.createGain(),
      nefes = c.createBufferSource(),
      suz = c.createBiquadFilter(),
      ng = c.createGain();
    zarf.connect(cikis);
    // Bir cümle tek nefestir: perdeler arasında ses kesilmez, kayarak geçer
    zarf.gain.setValueAtTime(0, t);
    zarf.gain.linearRampToValueAtTime(0.16, t + 0.35);
    let n0 = t;
    for (const [, d] of cumle) {
      zarf.gain.linearRampToValueAtTime(0.13, n0 + 0.05 + (n0 === t ? 0.35 : 0));
      zarf.gain.linearRampToValueAtTime(d > 2 ? 0.2 : 0.17, n0 + d * 0.6);
      n0 += d;
    }
    zarf.gain.linearRampToValueAtTime(0.0001, son + 0.3);
    // Titreşim uzun seslerin sonuna doğru belirir
    titre.frequency.value = 4.6;
    td.gain.setValueAtTime(1, t);
    let n1 = t;
    for (const [, d] of cumle) {
      if (d > 2) {
        td.gain.setValueAtTime(1, n1 + 0.8);
        td.gain.linearRampToValueAtTime(11, n1 + d * 0.75);
      }
      td.gain.linearRampToValueAtTime(1, n1 + d);
      n1 += d;
    }
    titre.connect(td);
    titre.start(t);
    titre.stop(son + 0.4);
    // Neyin rengi: temel sesin yanında güçlü ikinci ve üçüncü doğuşkan
    for (const [k, g] of [
      [1, 0.62],
      [2, 0.34],
      [3, 0.16],
      [4, 0.05],
      [5, 0.025],
    ]) {
      const o = c.createOscillator(),
        og = c.createGain();
      og.gain.value = g;
      let n2 = t;
      cumle.forEach(([p, d], i) => {
        const f = frekans(p) * k;
        if (!i) {
          o.frequency.setValueAtTime(f * 0.972, n2);
          o.frequency.exponentialRampToValueAtTime(f, n2 + 0.28);
        } else {
          o.frequency.setValueAtTime(frekans(cumle[i - 1][0]) * k, n2);
          o.frequency.exponentialRampToValueAtTime(f, n2 + 0.11);
        }
        n2 += d;
      });
      td.connect(o.detune);
      o.connect(og).connect(zarf);
      o.start(t);
      o.stop(son + 0.4);
    }
    // Üfleme hışırtısı, sesin perdesini izler
    nefes.buffer = gurultu;
    nefes.loop = true;
    suz.type = "bandpass";
    suz.Q.value = 2.2;
    let n3 = t;
    for (const [p, d] of cumle) {
      suz.frequency.setTargetAtTime(frekans(p) * 2.5, n3, 0.08);
      n3 += d;
    }
    ng.gain.setValueAtTime(0.75, t);
    ng.gain.linearRampToValueAtTime(0.26, t + 0.5);
    nefes.connect(suz).connect(ng).connect(zarf);
    nefes.start(t);
    nefes.stop(son + 0.4);
    t = son + NEFES;
  }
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
      yer = (a.currentTime - bas) % SURE;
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
    const b = await (tampon ??= neyUret());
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
    tampon = null; // Ses üretilemezse uygulama sessiz sürer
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
