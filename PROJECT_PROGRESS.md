# İlerleme (son güncelleme: 2026-12-21)
## Tamamlanan aşamalar
- Aşama 1: inceleme, rapor, mimari.
- Aşama 2: modüler yapı, menü, ana sayfa (kullanıcı onayladı; yerel commit `24f9cf1`).
- Aşama 3: kayıt sistemi ve istatistikler (kullanıcı onayladı).
## Devam eden aşama
Aşama 4: dua ve zikir kütüphanesi. Sınır: yazılı izin gelene kadar yeni metin eklenmez; mevcut 251 maddeye kaynak alanları eklenir, doğrulanmayanlar işaretlenir.
## Son yapılan işlemler
- Saatli zikir geçmişi: bugünün kayıtları `S.ses` içinde, eski günler IndexedDB'de (`src/core/history.ts`).
- Serbest sayaç `serbest` koduyla hedefe, seriye ve istatistiklere girer. Önceki birikmiş sayısı tarihsiz olduğu için geçmişe eklenmedi.
- Dün, bu yıl, hedef oranı; gün/hafta/ay grafiği; bütün günlerin listesi ve saat saat gün ayrıntısı.
- Yedek dosyası seçerek geri yükleme, yüklemeden önce özet; yedek arşivi de içerir (biçim 3, eski yedekler açılır).
- Günlük program: klasör, seçilen haftanın günlerinde ana sayfada görünür (`folders[].p`).
## Değiştirilen dosyalar
Yeni: `src/core/history.ts`, `src/modules/stats/{summary,charts,day-detail}.ts`, `src/modules/zikir/daily-plan.ts`. Silinen: `src/modules/stats/charts.js` (TypeScript'e taşındı).
Değişen: `counts.js`, `state.js`, `schema.js`, `data.js`, `settings.js`, `reader.js`, `free-counter.js`, `progress.js`, `home.js`, `library.js`, `custom.js`, `pwa.js`, `feedback.js`, `styles.css`, testler, belgeler.
## Çözülmemiş hatalar ve engeller
- YAYIN ENGELİ: site artık derleme ister. GitHub Pages kök klasörü yayınlıyorsa bu dal `main`e birleştirildiğinde site AÇILMAZ. Önce Pages'in `dist/` yayınlaması sağlanmalı (GitHub Actions). Ayar buradan okunamadı.
- GitHub push 403: Claude GitHub App erişimi yok. Bütün commit'ler yalnızca yerelde.
- Çalışma ortamının ağı ahmedhulusi.org, diyanet.gov.tr ve tanzil.net'i engelliyor.
- Safari/iPhone ve gerçek Android'de test yapılmadı.
- Saatli kayıtlar 4.1.0-a2 öncesi günler için yoktur; ekranda böyle yazılır.
- Hicri tarih ana sayfada yok; takvim yöntemi Aşama 9'da belirlenecek.
## Son başarılı testler
2026-12-21: 26/26 (Chromium), tip denetimi temiz.
## Bir sonraki somut işlem
Aşama 4: kaynak alanlarını ekleme.
## Kullanıcıdan beklenen onaylar
GitHub erişimi; K3.
