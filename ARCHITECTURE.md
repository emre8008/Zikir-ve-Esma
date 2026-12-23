# Mimari (5.0.0)
Vite + ES modülleri; arayüz çatısı yok. Eski kod JavaScript, yeni kod TypeScript. Sunucu yok: bütün veri tarayıcıda. 4.x ayrıntıları: [PROJECT_ARCHITECTURE.md](PROJECT_ARCHITECTURE.md).

## Klasörler
- `src/app` açılış, menü, geri tuşu, PWA. Açılış sırası `main.js` içindedir ve önemlidir.
- `src/core` durum (`state.js`), doğrulama ve birleştirme (`schema.js`), zikir geçmişi (`history.ts`), günlük (`journal.ts`)
- `src/modules/self` Kendini Tanı, Düşün, günlük ve değerlendirmeler
- `src/modules/self/gonul.ts` Gönül Sözleri ekranları; `src/core/soz-sirasi.ts` hangi sözün geleceği; `src/content/sozler` arşiv (`tools/sozler/*.txt` dosyalarından `uret.mjs` üretir, elle düzeltilmez)
- `src/modules/zikir/session.ts` zikir seansları (klasörler sıralı seans olarak kullanılır)
- `src/modules` diğer ekranlar; `src/services` vakit, hicrî takvim, takvim dosyaları
- `src/content/kisisel` konu, yazı, soru ve söz metinleri; bilimsel kaynaklar `kaynaklar.ts`

## Ekranlar
Menü `src/ui/dom.js` > `TABS`; menüde düğmesi olmayanlar `PARENT` ile bir sekmeye bağlanır (Sayaç → Zikir; Düşün → Kendim; Namaz, İstatistik, Ayarlar → Menü).
Kişisel sayfalar `openCat("d:...")` ile açılır: `konu:<id>`, `yazi:<id>`, `dusun:<id>`, `soru`, `soz`, `gunluk`, `yaz:<tür>`, `duz:<id>`, `oku:<id>`, `hafta`, `ay`; Gönül Sözleri: `gonul`, `soz1`, `sozara`, `sozfav`, `soznot`, `sozatif`.

## Kayıtlar (tarayıcı deposu)
| Anahtar | İçerik | Yedekte |
|---|---|---|
| `zm2` (+ `_mirror`, `_prev`, `_bak`) | sayılar, ayarlar, favoriler, programlar | evet |
| `zm2_defter` (+ `_yedek`) | günlük yazıları; bozulursa ikinci kopyadan döner, bozuk hâli `_bozuk` anahtarında saklanır | evet (`defter`) |
| `zm2_taslak` | kaydedilmemiş yazı | hayır |
| `zm2_gonul` | son gösterilen 30 söz | hayır |
| `zm2_yer` | namaz yeri | hayır |
| IndexedDB `zikirmatik` | eski günlerin zikir ayrıntısı | evet |

Anahtar adları, IndexedDB adı ve yedekteki `app: "zikirmatik"` eski kayıtlar açılsın diye değiştirilmedi. Günlük `S` nesnesinde değildir; hesap eşitlemesine giremez.
Yazma başarısızsa (yer yok) metin ekranda ve taslakta kalır, kullanıcıya söylenir. Yedek yüklerken önce yazılar yazılır; sığmazsa hiçbir şey değişmez.

## Derlemeler
`dist` yayın; `dist-test` testler için adları dışa açar; `dist-test-hadis` hadis bölümü açık. Test derlemesi eksik içe aktarmayı gizler; bunu `tools/ad-kontrol.mjs` ve yayın derlemesini gezen test yakalar.
Simgeler: `node tools/simge-hazirla.cjs` (`public/icon.svg`'den üretir).

UYARI: Tarayıcı verisi site adresine bağlıdır; adres değişirse kayıtlar gelmez.
