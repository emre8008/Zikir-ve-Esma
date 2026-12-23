import { mk } from "./dom.js";
import { closeSheet, sheet } from "./sheet.js";

/** Bir listeyi yukarı/aşağı düğmeleriyle dizen pencere. Her değişiklik hemen yazılır. */
export function siraPenceresi(
  oku: () => { id: string; ad: string }[],
  yaz: (idler: string[]) => void,
  bitti: () => void,
  sifirla?: () => void,
): void {
  sheet("Sırayı değiştir", (a: HTMLElement) => {
    const g = mk("div", "group"),
      k = mk("button", "full", "Tamam");
    const ciz = (odak?: [number, number]) => {
      g.innerHTML = "";
      const L = oku();
      L.forEach((x, i) => {
        const r = mk("div", "row"),
          dg = (t: string, y: number, okunan: string) => {
            const b = mk("button", "ano", t) as HTMLButtonElement;
            b.setAttribute("aria-label", `${x.ad}, ${okunan}`);
            b.disabled = i + y < 0 || i + y >= L.length;
            b.onclick = () => {
              const s = L.map((z) => z.id);
              [s[i], s[i + y]] = [s[i + y], s[i]];
              yaz(s);
              ciz([i + y, y]);
            };
            return b;
          };
        const m = mk("div", "rm", `${i + 1}. ${x.ad}`);
        m.style.whiteSpace = "normal";
        r.append(m, dg("↑", -1, "yukarı"), dg("↓", 1, "aşağı"));
        g.append(r);
      });
      if (odak) {
        const [i, y] = odak,
          B = g.children[i].querySelectorAll("button"),
          b = B[y < 0 ? 0 : 1];
        (b.disabled ? B[y < 0 ? 1 : 0] : b).focus();
      }
    };
    ciz();
    k.onclick = () => {
      closeSheet();
      bitti();
    };
    a.append(g);
    if (sifirla) {
      const v = mk("button", "full", "İlk sıraya dön");
      v.onclick = () => {
        sifirla();
        ciz();
      };
      a.append(v);
    }
    a.append(k);
  });
}
