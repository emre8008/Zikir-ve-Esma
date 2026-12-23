/* Kişinin kendi ses dosyaları: yalnızca bu cihazda, ayrı veritabanlarında durur; yedeğe girmez, hiçbir yere gönderilmez. */
export interface SesDosya {
  ad: string;
  tur: string;
  veri: ArrayBuffer;
}
export const SES_EN_BUYUK = 60 * 1024 * 1024;

async function depo<T>(vt: string, mod: IDBTransactionMode, is: (d: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((tamam, hata) => {
    const r = indexedDB.open(vt, 1);
    r.onupgradeneeded = () => r.result.createObjectStore("dosya");
    r.onsuccess = () => tamam(r.result);
    r.onerror = () => hata(r.error);
  });
  try {
    return await new Promise<T>((tamam, hata) => {
      const t = db.transaction("dosya", mod),
        r = is(t.objectStore("dosya"));
      t.oncomplete = () => tamam(r.result);
      t.onerror = t.onabort = () => hata(t.error);
    });
  } finally {
    db.close();
  }
}
/** Dosyayı önce dener; çalınamıyorsa hata verir */
async function dene(f: Blob): Promise<void> {
  if (f.size > SES_EN_BUYUK) throw new Error("buyuk");
  const u = URL.createObjectURL(f);
  try {
    await new Promise<void>((tamam, hata) => {
      const e = new Audio(),
        z = setTimeout(() => hata(new Error("ses")), 15000);
      e.preload = "metadata";
      e.onloadedmetadata = () => (clearTimeout(z), e.duration > 0 ? tamam() : hata(new Error("ses")));
      e.onerror = () => (clearTimeout(z), hata(new Error("ses")));
      e.src = u;
    });
  } finally {
    URL.revokeObjectURL(u);
  }
}
/** `vt`: veritabanı adı */
export const sesDeposu = (vt: string) => ({
  oku: (k: string): Promise<SesDosya | undefined> =>
    depo(vt, "readonly", (d) => d.get(k) as IDBRequest<SesDosya | undefined>),
  sil: (k: string): Promise<unknown> => depo(vt, "readwrite", (d) => d.delete(k)),
  hepsiniSil: (): Promise<unknown> => depo(vt, "readwrite", (d) => d.clear()),
  say: (): Promise<number> => depo(vt, "readonly", (d) => d.count()),
  /** Denenmiş bir kaydı geri koyar */
  koy: (k: string, d: SesDosya): Promise<unknown> => depo(vt, "readwrite", (o) => o.put(d, k)),
  async yaz(k: string, f: Blob, ad: string): Promise<void> {
    await dene(f);
    const veri = await f.arrayBuffer();
    await depo(vt, "readwrite", (d) => d.put({ ad: ad.slice(0, 120), tur: f.type, veri } satisfies SesDosya, k));
  },
});
/** Ses olarak açılamayan ya da saklanamayan dosya için kişiye gösterilecek cümle */
export const sesHatasi = (e: unknown): string => {
  const m = (e as Error)?.message,
    ad = (e as Error)?.name;
  return m === "buyuk"
    ? "Dosya 60 MB’tan büyük"
    : m === "ses"
      ? "Bu dosya ses olarak açılamadı"
      : ad === "QuotaExceededError"
        ? "Telefonda yeterli yer yok"
        : "Ses saklanamadı";
};
