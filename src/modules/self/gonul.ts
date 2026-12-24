import { S, save } from "../../core/state.js";
import { defter, ekle } from "../../core/journal.ts";
import { gununSozu, simdikiSoz, yeniSoz } from "../../core/soz-sirasi.ts";
import { mk } from "../../ui/dom.js";
import { acilir, foot, grp, lnk, secT } from "../../ui/controls.js";
import { okuDugmesi } from "../../ui/sesli-oku.ts";
import { toast } from "../../ui/feedback.js";
import { refresh } from "../../app/navigation.js";
import { nz, openCat } from "../library/library.js";
import { ATFEDILEN, DURUM, GONUL, KATEGORI, sozBul } from "../../content/sozler/sozler.ts";
import type { Soz } from "../../content/sozler/sozler.ts";
import { yaziFormu } from "./form.ts";
import { gecmis } from "./entries.ts";

const fav = () => S.szFav as Record<string, number>,
  favoriler = (): Soz[] =>
    Object.keys(fav())
      .map(sozBul)
      .filter((x): x is Soz => !!x),
  notlar = () => defter().filter((y) => y.tur === "dusun" && !!y.k?.startsWith("gonul:"));
export const sozMetni = (x: Soz): string =>
  `${x.t}\n\n— ${x.kim}\nKaynak: ${x.eser}${x.d === "e" ? "" : ` (${DURUM[x.d][0].toLocaleLowerCase("tr")})`}`;

function kopyala(t: string): void {
  const olmadi = () => toast("Kopyalanamadı");
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("Kopyalandı"), olmadi);
  else olmadi();
}
function paylas(t: string): void {
  if (navigator.share) navigator.share({ text: t }).catch(() => {});
  else kopyala(t);
}
function dugme(ad: string, f: () => void): HTMLElement {
  const b = mk("button", "ano", ad);
  b.onclick = f;
  return b;
}
function yildiz(x: Soz): HTMLElement {
  const b = mk("button", "ano dfav"),
    ciz = () => {
      const v = !!fav()[x.id];
      b.textContent = v ? "★" : "☆";
      b.setAttribute("aria-pressed", String(v));
    };
  b.setAttribute("aria-label", "Favori söz");
  b.onclick = () => {
    if (fav()[x.id]) delete fav()[x.id];
    else fav()[x.id] = 1;
    save();
    ciz();
  };
  ciz();
  return b;
}

/* --- Söz ekranı --- */
let sira: string[] = [],
  yer = 0,
  liste = false;
function sozAc(x: Soz, L: Soz[]): void {
  sira = L.map((y) => y.id);
  yer = Math.max(0, sira.indexOf(x.id));
  liste = true;
  openCat("d:soz1");
}
/** Bu sözden başlar; sonraki sözler karışık gelir ve geri dönülebilir */
function karisikAc(x: Soz): void {
  sira = [x.id];
  yer = 0;
  liste = false;
  openCat("d:soz1");
}
function git(yon: number): void {
  if (yon > 0 && yer === sira.length - 1 && !liste) sira.push(yeniSoz().id);
  yer += yon;
  refresh();
  (document.getElementById("catb") as HTMLElement).scrollTop = 0;
}
const parca = (ad: string, t: string): HTMLElement[] => [mk("div", "sec", ad), mk("p", "dpar", t)];

/** Sesli okumaya girmez */
function kaynakNotu(L: HTMLElement[]): HTMLElement {
  const d = acilir("Kaynak hakkında", L);
  d.dataset.okuma = "yok";
  return d;
}
export function renderSoz(h: HTMLElement): string | null {
  const x = sozBul(sira[yer]);
  if (!x) return null;
  const k = mk("article", "card gkart gsoz"),
    govde = () => document.getElementById("catb") as HTMLElement,
    alt = mk("div", "halt"),
    nav = mk("div", "ibnav"),
    once = dugme("‹ Önceki", () => git(-1)) as HTMLButtonElement,
    sonra = dugme("Sonraki ›", () => git(1)) as HTMLButtonElement;
  once.disabled = !yer;
  sonra.disabled = liste && yer >= sira.length - 1;
  nav.append(once, mk("span", "rsub", liste ? `${yer + 1} / ${sira.length}` : ""), sonra);
  alt.append(
    yildiz(x),
    okuDugmesi(govde),
    dugme("Paylaş", () => paylas(sozMetni(x))),
    dugme("Kopyala", () => kopyala(sozMetni(x))),
  );
  k.append(mk("p", "gmetin serif", x.t), mk("p", "gkim", x.kim), mk("p", "gkay", `${x.eser} · ${DURUM[x.d][0]}`), alt);
  h.append(
    k,
    nav,
    ...parca("Bugün kendine sor", x.sor),
    ...parca("Bugünün tefekkürü", x.dus),
    ...parca("Bugünün adımı", x.adim),
    yaziFormu({
      anahtar: "gonul:" + x.id,
      alanlar: [{ q: "Kendi düşüncen" }],
      kaydet: ([t]) => {
        if (!ekle({ tur: "dusun", k: "gonul:" + x.id, b: x.sor, t })) return false;
        refresh();
        toast("Kaydedildi");
        return true;
      },
    }).el,
  );
  gecmis(
    h,
    "Bu söze yazdıkların",
    notlar().filter((y) => y.k === "gonul:" + x.id),
  );
  h.append(
    kaynakNotu([mk("p", "dpar", DURUM[x.d][1] + (x.ceviri ? " Türkçesi uygulamanın kendi çevirisidir." : ""))]),
    ...(x.d === "d"
      ? []
      : [
          grp(
            ...[x.kim, KATEGORI[x.konu]].map((ad, i) =>
              lnk(ad, i ? "Bu konudaki sözler" : "Bu kişinin sözleri", () => listeAc(i ? "" : x.kim, i ? x.konu : "")),
            ),
          ),
        ]),
  );
  return "Gönül Sözleri";
}

/* --- Ana Sayfa kartı --- */
export function gonulKarti(): HTMLElement {
  const x = simdikiSoz(1_800_000),
    d = mk("article", "card gkart gsoz"),
    alt = mk("div", "halt");
  alt.append(
    dugme("Sözü aç", () => karisikAc(x)),
    dugme("Yeni söz", () => {
      yeniSoz();
      refresh();
    }),
    okuDugmesi(() => d),
    yildiz(x),
  );
  d.append(mk("div", "sec", "Gönül Sözleri"), mk("p", "gmetin serif", x.t), mk("p", "gkim", x.kim), alt);
  return d;
}

/* --- Bölümün ilk ekranı --- */
export function renderGonul(h: HTMLElement): string {
  const g = gununSozu(),
    d = mk("article", "card gkart gsoz"),
    alt = mk("div", "halt"),
    yeni = mk("button", "btn", "Yeni bir söz"),
    c = mk("div", "chips2 ibcip");
  alt.append(
    dugme("Günün sözünü aç", () => karisikAc(g)),
    okuDugmesi(() => d),
    yildiz(g),
  );
  d.append(mk("div", "sec", "Günün sözü"), mk("p", "gmetin serif", g.t), mk("p", "gkim", g.kim), alt);
  yeni.onclick = () => karisikAc(yeniSoz());
  Object.entries(KATEGORI).forEach(([k, ad]) =>
    c.append(Object.assign(mk("button", "", ad), { onclick: () => listeAc("", k) })),
  );
  h.append(
    mk("h1", "lg", "Gönül Sözleri"),
    mk("p", "cap", "Bir an dur; kendini, hayatını ve Rabbini düşün."),
    d,
    yeni,
    secT("Sözler"),
    grp(
      lnk("Söz ara", `${GONUL.length} söz; kişiye ve konuya göre`, () => listeAc()),
      lnk("Favori sözlerim", favoriler().length + " söz", () => openCat("d:sozfav")),
      lnk("Sözlere yazdıklarım", notlar().length + " yazı", () => openCat("d:soznot")),
    ),
    secT("Konular"),
    c,
    secT("Ayrı tutulanlar"),
    grp(
      lnk("Doğrulanamayan sözler", "Yaygın, ama sahibi belgelenemeyen " + ATFEDILEN.length + " söz", () =>
        openCat("d:sozatif"),
      ),
    ),
    foot(
      "Her sözün yanında kaynağı yazar. “Eserden”: eserin metninde bulundu. “Rivayet”: bir eserde ona nispet ediliyor.",
    ),
  );
  return "Gönül Sözleri";
}

/* --- Listeler --- */
const satir = (x: Soz, L: Soz[]): HTMLElement => lnk(x.t, x.kim, () => sozAc(x, L));
let suzKim = "",
  suzKonu = "",
  ara = "",
  cok = 40;
function listeAc(kim = "", konu = ""): void {
  suzKim = kim;
  suzKonu = konu;
  ara = "";
  cok = 40;
  openCat("d:sozara");
}
function secim(ad: string, L: [string, string][], v: string, f: (v: string) => void): HTMLElement {
  const s = mk("select", "defara") as HTMLSelectElement;
  s.setAttribute("aria-label", ad);
  L.forEach(([k, t]) => {
    const o = mk("option", "", t) as HTMLOptionElement;
    o.value = k;
    s.append(o);
  });
  s.value = v;
  s.onchange = () => f(s.value);
  return s;
}
const say = (f: (x: Soz) => boolean) => ` (${GONUL.filter(f).length})`;
export function renderSozAra(h: HTMLElement): string {
  const kutu = mk("input", "defara") as HTMLInputElement,
    sec = mk("div", "gsec"),
    govde = mk("div"),
    kisiler = [...new Set(GONUL.map((x) => x.kim))].sort((a, b) => a.localeCompare(b, "tr"));
  kutu.type = "search";
  kutu.placeholder = "Söz, kişi ya da konu ara";
  kutu.setAttribute("aria-label", "Söz ara");
  kutu.value = ara;
  const ciz = () => {
    const q = nz(ara.trim()),
      L = GONUL.filter(
        (x) =>
          (!suzKim || x.kim === suzKim) &&
          (!suzKonu || x.konu === suzKonu) &&
          (!q || nz(`${x.t} ${x.kim} ${x.eser} ${KATEGORI[x.konu]}`).includes(q)),
      );
    govde.innerHTML = "";
    if (!L.length) {
      govde.append(mk("div", "empty", "Bu aramaya uyan söz yok."));
      return;
    }
    govde.append(mk("p", "cap", L.length + " söz"), grp(...L.slice(0, cok).map((x) => satir(x, L))));
    if (L.length > cok) {
      const b = mk("button", "full", "Daha fazla göster");
      b.onclick = () => {
        cok += 40;
        ciz();
      };
      govde.append(b);
    }
  };
  const degis = () => {
    cok = 40;
    ciz();
  };
  kutu.oninput = () => {
    ara = kutu.value;
    degis();
  };
  sec.append(
    secim(
      "Kişi",
      [["", "Bütün kişiler"], ...kisiler.map((k): [string, string] => [k, k + say((x) => x.kim === k)])],
      suzKim,
      (v) => {
        suzKim = v;
        degis();
      },
    ),
    secim(
      "Konu",
      [
        ["", "Bütün konular"],
        ...Object.entries(KATEGORI).map(([k, ad]): [string, string] => [k, ad + say((x) => x.konu === k)]),
      ],
      suzKonu,
      (v) => {
        suzKonu = v;
        degis();
      },
    ),
  );
  ciz();
  h.append(
    mk("h1", "lg", "Söz ara"),
    kutu,
    sec,
    govde,
    foot(
      "Vefa Sultan, Şems-i Tebrizi, Hacı Bektaş-ı Veli, Aziz Mahmud Hüdâyî, Ahmet Yesevî ve Sadreddin Konevî için eserinden doğrulanmış söz henüz eklenemedi.",
    ),
  );
  return "Söz ara";
}
export function renderSozFav(h: HTMLElement): string {
  const L = favoriler();
  h.append(mk("h1", "lg", "Favori sözlerim"));
  h.append(
    L.length
      ? grp(...L.map((x) => satir(x, L)))
      : mk("div", "empty", "Bir sözün yanındaki ☆ düğmesine dokunursan burada görünür."),
  );
  return "Favoriler";
}
export function renderSozNot(h: HTMLElement): string {
  const N = notlar(),
    L = [...new Set(N.map((y) => (y.k as string).slice(6)).reverse())].map(sozBul).filter((x): x is Soz => !!x);
  h.append(mk("h1", "lg", "Sözlere yazdıklarım"));
  if (N.length) h.append(grp(...L.map((x) => satir(x, L))), foot("Yazıların Günlüğüm’de de durur ve yedeğe girer."));
  else h.append(mk("div", "empty", "Bir sözü açıp altına düşünceni yazarsan burada görünür."));
  return "Yazdıklarım";
}
export function renderSozAtif(h: HTMLElement): string {
  h.append(
    mk("h1", "lg", "Doğrulanamayan sözler"),
    mk(
      "p",
      "dpar",
      "Bu sözler çok bilinir; ancak adı geçen kişiye ait olduğunu gösteren bir kaynak bulamadık. Açılışta ve günün sözünde gösterilmezler.",
    ),
    grp(...ATFEDILEN.map((x) => satir(x, ATFEDILEN))),
    foot("Şems-i Tebrizi’nin “kırk kuralı” diye paylaşılan sözler çağdaş bir romana aittir; bu yüzden eklenmedi."),
  );
  return "Doğrulanamayan";
}
