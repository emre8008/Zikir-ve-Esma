# Mimari
> 5.0.0 için güncel belge: [ARCHITECTURE.md](ARCHITECTURE.md). Bu dosya 4.x kaydı olarak duruyor.

## Bugün
Vite + ES modülleri. `src/app` (açılış, menü, geri tuşu), `src/core` (durum, doğrulama, birleştirme), `src/ui`, `src/modules`, `src/services`, `src/content/library.json` (251 madde). Açılış sırası `src/app/main.js` içindedir ve önemlidir.
Alt menüde düğmesi olmayan ekranlar `src/ui/dom.js` > `PARENT` ile sekmesine bağlanır. `src/sw.js` derlemede dosya listesi ve sürümle doldurulur.
`npm test` ayrı bir derleme (`dist-test`) yapar; modül adlarını testlere yalnızca bu derleme açar.
Durum tek `S` nesnesi; localStorage: `zm2`, `zm2_mirror`, `zm2_prev`, `zm2_bak`. Günlük ayrıntı ~180 gün.
Geçmiş: `src/core/history.ts`. Bugünün saatli kayıtları `S.ses`; eski günler IndexedDB `zikirmatik` (`kayitlar`, `gunler`). Veri, yazma kesinleşmeden durum nesnesinden silinmez; veritabanı açılamazsa durumda kalır.
İbadet takibi: `src/core/worship.ts` (veri), `src/modules/worship/worship.ts` (ekran). `S.ib`: gün → harfler; harfler değiştirilmemeli.
Hicrî takvim: `src/services/hijri.ts`; ekran `src/modules/calendar/days.ts`.
Takvim dosyası: `src/services/prayer-ics.ts`; seçimler `S.vHat`, `S.vOnce`.
Vakit: `src/services/times.ts` (hesap, saat dilimi), `src/services/place.ts` (yer). Yer `zm2_yer` anahtarındadır; `S` içinde değildir, yedeğe ve hesap eşitlemesine girmez.
## Hedef (onaylandı)
- TypeScript + Vite; arayüz çatısı yok, mevcut DOM yardımcıları kademeli taşınır.
- Ayarlar localStorage'da; büyüyen kayıtlar IndexedDB'de. `zm2` okunup taşınır, eski kayıt silinmez.
- Dini içerik koddan ayrı, sürümlü JSON; her kayıtta kaynak alanları. Şema testte doğrulanır.
- Vakit verisi sağlayıcı arayüzü arkasında: Diyanet / hesaplama. API anahtarı yalnızca sunucu tarafında.
- Kur'an metni parça parça yüklenir ve çevrimdışı saklanır.
- Mağaza uygulaması seçilirse aynı kod Capacitor ile paketlenir.

UYARI: Tarayıcı verisi alan adına bağlıdır. Site adresi değişirse veya mağaza uygulamasına geçilirse eski veri kendiliğinden gelmez; yedek/geri yükleme gerekir.
## Klasör yapısı (tahmini)
```
index.html  public/(manifest, simgeler)
src/
  app/        başlangıç, menü, geri tuşu
  core/       depolama, veri taşıma, tarih, olaylar
  ui/         tasarım belirteçleri, ortak bileşenler
  modules/    home zikir library quran hadith prayer qibla calendar tracking stats settings
  services/   konum, vakit, bildirim, paylaşım
  sw.ts
content/      dualar, kuran, hadis, dini-gunler (+ kaynak bilgisi)
server/       yalnızca Diyanet/push seçilirse
tests/        birim, içerik, tarayıcı
```
