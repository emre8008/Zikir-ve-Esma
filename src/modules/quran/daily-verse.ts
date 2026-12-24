import SECKI from "../../content/gunun-ayeti.json";
import { mk } from "../../ui/dom.js";
import { okuDugmesi } from "../../ui/sesli-oku.ts";
import { anlam, sureAc } from "./reader.ts";
import { ESER } from "./text.ts";

type Kayit = [sure: number, ayet: number, ad: string, okunus: string, anlam: string];
export const GUN_AYETLERI = SECKI as Kayit[];
export function gununAyeti(d: Date): Kayit {
  return GUN_AYETLERI[
    Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % GUN_AYETLERI.length
  ];
}
export function gununAyetiKarti(): HTMLElement {
  const [s, a, ad, okunus, metin] = gununAyeti(new Date()),
    d = mk("article", "card gkart gayet"),
    b = mk("button", "ano", "Sûrede aç");
  b.onclick = () => sureAc(s, a);
  const alt = mk("div", "halt");
  alt.append(
    b,
    okuDugmesi(() => d),
  );
  d.append(
    mk("div", "sec", "Günün âyeti"),
    mk("p", "kok", okunus),
    anlam(metin),
    mk("p", "rsub", `${ad} ${s}:${a} · ${ESER}`),
    alt,
  );
  return d;
}
