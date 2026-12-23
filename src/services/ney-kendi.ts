/* Kişinin kendi ney kaydı: yalnızca bu cihazda, ayrı bir veritabanında durur; yedeğe girmez, hiçbir yere gönderilmez. */
export interface NeyDosya {
  ad: string;
  tur: string;
  veri: ArrayBuffer;
}
export const NEY_EN_BUYUK = 60 * 1024 * 1024;

async function depo<T>(mod: IDBTransactionMode, is: (d: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((tamam, hata) => {
    const r = indexedDB.open("kalp_ney", 1);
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
export const neyDosyaOku = (): Promise<NeyDosya | undefined> =>
  depo("readonly", (d) => d.get("ney") as IDBRequest<NeyDosya | undefined>);
export const neyDosyaSil = (): Promise<unknown> => depo("readwrite", (d) => d.delete("ney"));

/** Dosyayı önce dener; çalınamıyorsa saklamaz */
export async function neyDosyaYaz(f: File): Promise<void> {
  if (f.size > NEY_EN_BUYUK) throw new Error("buyuk");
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
  const veri = await f.arrayBuffer();
  await depo("readwrite", (d) => d.put({ ad: f.name.slice(0, 120), tur: f.type, veri } satisfies NeyDosya, "ney"));
}
