import { sesDeposu } from "./ses-deposu.ts";
import type { SesDosya } from "./ses-deposu.ts";

/* Kişinin kendi ney kaydı */
const D = sesDeposu("kalp_ney");
export const neyDosyaOku = (): Promise<SesDosya | undefined> => D.oku("ney");
export const neyDosyaSil = (): Promise<unknown> => D.sil("ney");
export const neyDosyaYaz = (f: File): Promise<void> => D.yaz("ney", f, f.name);
