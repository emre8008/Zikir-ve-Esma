import D from "./library.json";
// Kitap verisi: bölümler (CATS), bölüm notları (NOTE) ve 251 zikir/dua/âyet (D).
// D satırı: [bölüm, kod, okunuş, anlam, kitaptaki sayı (0 = serbest), not]
export const CATS = {
  b: "Başlangıç",
  n: "Esmâ zikirleri",
  t: "Tespih",
  s: "Salâvat",
  i: "İstiğfar",
  m: "Namaz sûre ve duaları",
  a: "Âyetler ve sûreler",
  d: "Kur’ân’dan dualar",
  h: "Hâcet ve dua",
  e: "Esmâ ül Hüsnâ",
};
export const NOTE = {
  b: "Kitaptaki başlangıç listesi. Sabah uyanınca başlayıp gece uyumadan önce bitirilir; abdestli ya da abdestsiz, her yerde yapılabilir. Vakit yoksa sayıyı azaltabilirsiniz (sonuç biraz geç gelir). Kitap, aşağıdaki sayıdan sonraki bölümde “sıkıntılı, içine kapanık” yapıdakiler için İnşirâh Sûresi (100), Rabbişrahliy sadriy ve yessirliy emriy (300), Elem neşrah leke sadrek (300) ve BÂSIT (1800) önerir.",
  n: "Başlangıçta ilk birkaç isimle başlanabilir; saymak zorsa MÜRİYD, NÛR, KUDDÛS saymadan da zikredilebilir. Başına “Yâ” veya “El” getirmek gerekmez. Kitap, belirtilen sayıların üstüne çıkılmamasını ister. 3 ay sonra gelişme görenler için ikinci grup eklenmiştir. Kırk yaşın üzerindekiler MÜRİYD’i birkaç ay 4500 çekip sonra 3600’e inebilir.",
  t: "Rasûlullâh’ın öğrettiği tespihler. Kitap, özel tespihler için “hiç değilse günde yüzer defa” der. Sayısı belirtilmemiş olanlar serbest sayımdır.",
  s: "Kitap “hiç olmazsa günde yüz defa” okumayı önerir. Duadan önce hamd, sonra salâvat, sonra dua edilmesi tavsiye edilir. Kitaptaki iki uzun salâvat (“Şeceretil aslin…” ve “Bahri envârike…”) bu listeye alınmadı.",
  i: "Kitaba göre istiğfarın anlamını bilerek ve hissederek yapmak önemlidir. Namazlarda selâmdan önce okunması da önerilir.",
  a: "Kitaptaki âyet ve sûre önerileri. Sûre ve âyet metninin tamamı yerine, metni verilenlerde okunuş, verilmeyenlerde sûre adı yazıldı; bu satırlar günlük okuma sayacı olarak kullanılabilir.",
  d: "Kitabın “Kur’ân-ı Kerîm’den Örnek Dualar” bölümü ve bazı özel âyetler. Sayısı yazılmayan dualar serbest sayımdır.",
  h: "Dertte olanlar için kitaptaki dua ve âyetler. Hâcet namazı, istihare namazı, Büyük Hâcet Duası ve belâlardan muhafaza dualarının tam metni kitabın ilgili bölümlerindedir.",
  m: "Kitabın “Bazı Namaz Sûreleri ve Dualar” bölümü. Namazda okunan sûre ve dualar; sayı belirtilmemiştir.",
  e: "Kitaptaki Esmâ ül Hüsnâ bölümü. Kitaba göre isimler “Yâ” veya “El” getirilmeden zikredilir; belirli sayılar için Başlangıç ve Esmâ zikirleri sekmesine bakın. Burada isimler serbest sayımdır.",
};
/** @type {{c:string,id:string,t:string,m:string,n:number,note:string,ar:string}[]} */
export const I = /** @type {any[]} */ (D).map((r) => ({
  c: r[0],
  id: r[1],
  t: r[2],
  m: r[3],
  n: r[4],
  note: r[5],
  ar: r[6] || "",
}));
export const META = {
  b: ["🌅", "#f59e0b"],
  n: ["✨", "#8b5cf6"],
  t: ["📿", "#0d9488"],
  s: ["🌙", "#6366f1"],
  i: ["🍃", "#22c55e"],
  m: ["🕌", "#0284c7"],
  a: ["📖", "#e11d48"],
  d: ["🤲", "#f97316"],
  h: ["🕯️", "#a16207"],
  e: ["☀️", "#eab308"],
};
export const ORDER = ["u", "b", "n", "t", "s", "i", "m", "a", "d", "h", "e"];

CATS.u = "Benim zikirlerim";
META.u = ["✍️", "#14b8a6"];
NOTE.u = "Kendi eklediğin zikirler. Metni, anlamı ve hedefi sen belirlersin; düzenleyebilir ve silebilirsin.";
