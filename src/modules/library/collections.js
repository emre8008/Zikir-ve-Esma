import { KONU, VAKIT } from "../../content/collections.ts";
import { $ } from "../../core/state.js";
import { get } from "../../core/counts.js";
import { mk } from "../../ui/dom.js";
import { itemRow } from "../../ui/item-list.js";
import { isDone, openCat } from "./library.js";

/* Özel bölüm: Korunma (kitaba göre) */
export const COLL = {
  kor: {
    name: "Korunma duaları",
    icon: "🛡️",
    color: "#0ea5e9",
    desc: "Kitapta korunma için öğretilen âyet ve dualar; kitaptaki yerlerine göre sıralandı.",
    foot: "Kitaptan hatırlatma: “Kul, şeytandan ancak Allâh’ı zikretmekle korunur.” Âyet’el Kürsî ve Felak-Nâs kitapta “pasif korunma formülleri” olarak anılır.",
    groups: [
      [
        "Kitabın girişinde yer alan korunma formülleri",
        [
          ["d8", "Cinlere karşı Kur’ân’da öğretilen korunma duası"],
          ["h17", "Cebrâil’in Mi’râc’ta öğrettiği; kâğıda yazılıp üzerinde taşınabilir"],
        ],
      ],
      [
        "Âyetler ve sûreler",
        [
          ["a2", "Sabahları 7 defa: altısı altı yöne üflenir, yedincisi yutulur"],
          ["a11", "Muavvizeteyn · günde 41 defa · pasif korunma formülü"],
          ["a3", "Bakara’nın son iki âyeti: gecenin âfetlerinden ve şeytanların şerrinden yeter"],
          ["a4", "Sıkıntı ve tehlikeli durumlarda · günde 1000"],
        ],
      ],
      [
        "Beş vakit namazdan sonra: kaza, belâ ve musîbetlerden muhafaza",
        [
          ["a1", "Fâtiha · Âyet’el Kürsî ile birlikte"],
          ["x2", "Âl-u İmrân 18"],
          ["x1", "Âl-u İmrân 26-27 (Mâlikel mülk)"],
        ],
      ],
      [
        "Dualar",
        [
          ["x5", "Belâlardan muhafaza · Hz. Âişe’den · sabah-akşam birer kere"],
          ["z6", "Gizli şirkin âfetlerinden korunma · beş vakit namazın ardından"],
          ["b6", "Nefsin şerrinden sığınma"],
          ["h12", "Onların şerrinden sana sığınırız"],
          ["h21", "Peygamber’in sığındığı şerlerden sana sığınırız"],
          ["x6", "Büyük belâ ve haksızlıkta: Büyük Hâcet Duası"],
        ],
      ],
      [
        "Düşmanından korunmak için",
        [
          ["x15", "19’lu formül · Tevbe 129"],
          ["x16", "19’lu formül · Âl-u İmrân 173"],
          ["x17", "19’lu formül · Enfâl 40"],
        ],
      ],
      ["Zikirle korunma", [["t4", "Sabah okuyan akşama kadar şeytandan korunur"]]],
    ],
  },
  ...VAKIT,
  ...KONU,
};
export function renderColl(k) {
  const C = COLL[k],
    h = $("catb");
  h.innerHTML = "";
  $("cnt2").textContent = C.name;
  const all = [...new Set(C.groups.flatMap((g) => g[1].map((r) => r[0])))].filter((id) => get(id)),
    dn = all.filter((id) => isDone(get(id))).length,
    bn = mk("div", "cban"),
    tx = mk("div");
  bn.style.setProperty("--c", C.color);
  tx.append(
    mk("div", "cbn", C.name),
    mk("div", "cbs", all.length + " madde" + (dn ? " · " + dn + " bugün tamam" : "")),
  );
  bn.append(mk("div", "cbi", C.icon), tx);
  h.append(bn, mk("p", "cap", C.desc));
  let n = 0;
  C.groups.forEach(([t, rows]) => {
    const L = rows.filter((r) => get(r[0]));
    if (!L.length) return;
    h.append(mk("div", "sec", t));
    const g = mk("div", "group gerekce");
    L.forEach(([id, why]) => g.append(itemRow(get(id), all, false, n++, why)));
    h.append(g);
  });
  h.append(mk("p", "foot", C.foot));
}
/** Kütüphanedeki bölüm kartı */
export function collCard(k) {
  const C = COLL[k],
    b = mk("button", "cc"),
    n = new Set(C.groups.flatMap((g) => g[1].map((r) => r[0]))).size;
  b.dataset.k = k;
  b.style.setProperty("--c", C.color);
  b.append(mk("div", "cci", C.icon), mk("div", "ccn", C.name), mk("div", "ccs", n + " madde"));
  b.onclick = () => openCat("k:" + k, b);
  return b;
}
