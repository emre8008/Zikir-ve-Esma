import { mk } from "../../ui/dom.js";
import { act, foot, grp } from "../../ui/controls.js";
import { toast, toastUndo } from "../../ui/feedback.js";
import { sesHatasi } from "../../services/ses-deposu.ts";
import {
  calanZikir,
  KAYIT_SINIRI,
  kaydediyor,
  kayitBasla,
  kayitBitir,
  kayitSuresi,
  kayitVar,
  sesCal,
  sesDinle,
  sesDuraklat,
  sesGit,
  sesKapat,
  sesAralik,
  sesTekrar,
  TEKRARLAR,
  zikirSesi,
  zikirSesiCaliyor,
  ZSES,
} from "../../services/zikir-sesi.ts";

/* Zikir ekranındaki "Sesli zikir" bölümü: kişinin kendi kaydı ya da telefonundan seçtiği dosya */
let acik = false,
  sayac = 0;
const sureMi = (id: string): boolean => id.startsWith("q:");
const dk = (s: number): string => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

/** Ekrandan çıkınca ya da başka zikre geçince: ses durur, süren kayıt saklanır */
export function sesliBirak(yeni = ""): void {
  if (calanZikir() && calanZikir() !== yeni) sesKapat();
  if (kaydediyor() && kaydediyor() !== yeni) void kayitTamam();
}
/** Sûreden çıkınca ya da başka sûreye geçince; zikir ekranının sesine dokunmaz */
export function sesliBirakKuran(yeni = ""): void {
  if (sureMi(calanZikir()) || sureMi(kaydediyor())) sesliBirak(yeni);
}
async function kayitTamam(): Promise<void> {
  clearInterval(sayac);
  try {
    await kayitBitir();
    toast("Ses kaydın saklandı");
  } catch (e) {
    toast(sesHatasi(e));
  }
}
export function sesliBolum(id: string, ad: string): HTMLElement {
  const d = mk("details", "more sesli"),
    g = mk("div");
  d.append(mk("summary", "", sureMi(id) ? "Sesli dinle" : "Sesli zikir"), g);
  (d as HTMLDetailsElement).open = acik || kaydediyor() === id || calanZikir() === id;
  d.addEventListener("toggle", () => {
    acik = (d as HTMLDetailsElement).open;
    if (acik) void ciz(id, ad, g);
  });
  if ((d as HTMLDetailsElement).open) void ciz(id, ad, g);
  return d;
}
async function ciz(id: string, ad: string, g: HTMLElement): Promise<void> {
  clearInterval(sayac);
  const yine = (): Promise<void> => ciz(id, ad, g);
  if (kaydediyor() === id) {
    const s = mk("p", "sesk"),
      b = mk("button", "full", "■ Kaydı bitir");
    const yaz = (): void => {
      s.textContent = "● Kaydediliyor " + dk(kayitSuresi());
      if (kayitSuresi() * 1000 >= KAYIT_SINIRI) b.click();
    };
    yaz();
    sayac = window.setInterval(yaz, 500);
    b.onclick = async () => {
      b.onclick = null;
      await kayitTamam();
      await yine();
    };
    g.replaceChildren(s, b);
    return;
  }
  let var_ = false;
  try {
    var_ = !!(await ZSES.oku(id));
  } catch {
    return g.replaceChildren(foot("Bu tarayıcıda ses saklanamıyor."));
  }
  const i = mk("input") as HTMLInputElement;
  i.type = "file";
  i.accept = "audio/*,.mp3,.m4a,.wav,.aac";
  i.hidden = true;
  i.setAttribute("aria-label", sureMi(id) ? "Sûre sesi dosyası" : "Zikir sesi dosyası");
  i.onchange = async () => {
    const f = i.files?.[0];
    if (!f) return;
    try {
      await ZSES.yaz(id, f, f.name);
      sesKapat();
      toast("Ses eklendi");
    } catch (e) {
      toast(sesHatasi(e));
    }
    await yine();
  };
  const L: HTMLElement[] = [];
  if (kayitVar())
    L.push(
      act(var_ ? "Yeniden kaydet" : "Kendi sesimle kaydet", async () => {
        try {
          await kayitBasla(id);
        } catch (e) {
          toast((e as Error).name === "NotAllowedError" ? "Mikrofon izni verilmedi" : "Mikrofon açılamadı");
        }
        await yine();
      }),
    );
  L.push(act(var_ ? "Başka bir dosya seç" : "Telefonumdan ses seç", () => i.click()));
  if (var_)
    L.push(
      act("Sesi sil", async () => {
        const eski = await ZSES.oku(id);
        sesKapat();
        await ZSES.sil(id);
        await yine();
        toastUndo("Ses silindi", async () => {
          if (eski) await ZSES.koy(id, eski);
          await yine();
        });
      }),
    );
  g.replaceChildren(
    i,
    ...(var_ ? [oynatici(id, ad)] : []),
    grp(...L),
    foot(
      (sureMi(id)
        ? "Uygulamada hazır kıraat yoktur; telefonundaki bir dosyayı ya da kendi sesini kullanabilirsin. "
        : "") +
        "Ses yalnızca bu telefonda durur; yedeğe girmez, hiçbir yere gönderilmez." +
        (sureMi(id) ? "" : " Dinlemek zikir sayını artırmaz.") +
        (kayitVar() ? " Mikrofon yalnızca kayıt sırasında açılır." : ""),
    ),
  );
}
function oynatici(id: string, ad: string): HTMLElement {
  const k = mk("div", "seso"),
    b = mk("button", "btn"),
    c = mk("input") as HTMLInputElement,
    t = mk("span", "rsub"),
    s = mk("div", "gunsec khed");
  c.type = "range";
  c.min = "0";
  c.step = "0.1";
  c.setAttribute("aria-label", "Sesin neresinde");
  c.oninput = () => sesGit(+c.value);
  const yaz = (): void => {
    const benim = calanZikir() === id,
      z = zikirSesi(),
      cal = benim && zikirSesiCaliyor(),
      uzun = benim && Number.isFinite(z.sure) && z.sure > 0;
    b.textContent = cal ? "❚❚ Duraklat" : "▶ Dinle";
    c.disabled = !uzun;
    c.max = String(uzun ? z.sure : 1);
    c.value = String(uzun ? z.sn : 0);
    c.setAttribute("aria-valuetext", dk(benim ? z.sn : 0));
    t.textContent = benim
      ? dk(z.sn) + (uzun ? " / " + dk(z.sure) : "") + (z.tekrar > 1 ? ` · ${z.tur}/${z.tekrar}` : "")
      : "";
  };
  b.onclick = () => {
    if (calanZikir() === id && zikirSesiCaliyor()) return sesDuraklat();
    sesCal(id, ad).catch((e: Error) => {
      if (e.name !== "AbortError") toast("Ses çalınamadı");
    });
  };
  TEKRARLAR.forEach((n) => {
    const x = mk("button", "", n ? n + "×" : "∞");
    x.setAttribute("aria-label", n ? n + " kez çal" : "Durdurana kadar çal");
    const on = (): void => {
      const v = zikirSesi().tekrar === n;
      x.classList.toggle("on", v);
      x.setAttribute("aria-pressed", String(v));
    };
    on();
    x.onclick = () => {
      sesTekrar(n);
      s.dispatchEvent(new Event("sec"));
      yaz();
    };
    s.addEventListener("sec", on);
    s.append(x);
  });
  const ar = mk("div");
  let bas = -1;
  const arCiz = (): void => {
    const benim = calanZikir() === id,
      { aralik: x } = zikirSesi();
    if (x && benim)
      return ar.replaceChildren(
        grp(
          act(`Bölüm: ${dk(x.b)} – ${dk(x.s)} · tamamını çal`, () => {
            sesAralik(null);
            arCiz();
          }),
        ),
      );
    ar.replaceChildren(
      grp(
        act(bas < 0 ? "Bölüm tekrarı: başlangıcı işaretle" : `Başlangıç ${dk(bas)} · bitişi işaretle`, () => {
          if (calanZikir() !== id) return toast("Önce sesi başlat");
          const t = zikirSesi().sn;
          if (bas < 0) bas = t;
          else if (t - bas < 1) return toast("Bitiş, başlangıçtan sonra olmalı");
          else {
            sesAralik({ b: bas, s: t });
            bas = -1;
          }
          arCiz();
        }),
      ),
    );
  };
  arCiz();
  sesDinle(() => k.isConnected && yaz());
  yaz();
  const r = mk("div", "sesr");
  r.append(b, c, t);
  k.append(r, s, ar);
  return k;
}
