import { sesDeposu } from "./ses-deposu.ts";

/* Ney kaldırıldı (b12). Önceden seçilmiş kişisel dosya telefonda kalmış olabilir; "bütün verileri sil" onu da siler. */
export const neyDosyaSil = (): Promise<unknown> => sesDeposu("kalp_ney").sil("ney");
