# Ana Plan
Amaç: Mevcut Zikirmatik'i, kullanıcı verisini koruyarak doğru ve sade bir İslami yaşam uygulamasına dönüştürmek. Özellik sayısı değil, doğruluk önceliklidir.

## Kurallar
- Kullanıcının açık onayı olmadan commit, push, birleştirme veya yayın yapılmaz.
- Büyük değişiklik ve her yeni aşama ayrı onay ister. Aşama bitince rapor verilir ve beklenir.
- Mevcut kod ve `zm2` kullanıcı verisi korunur; proje sıfırdan yazılmaz.
- Kaynağı veya kullanım izni doğrulanmamış dini içerik eklenmez. Ayet, hadis, okunuş, anlam uydurulmaz.
- Çalışmayan özellik çalışıyor gibi gösterilmez.
- "DEVAM" yazılınca: PROGRESS -> TODO/DECISIONS -> kod durumu -> testler -> kalan iş.

## Aşamalar
| # | Aşama | Bitti sayılma ölçütü | Ön koşul |
|---|---|---|---|
| 1 | İnceleme, rapor, mimari | Rapor onaylandı | - |
| 2 | Modüler yapı, tasarım sistemi, ana sayfa, menü | Eski özellikler ve veriler aynen çalışıyor | K1, K2 |
| 3 | Zikirmatik, kayıt, istatistik | Tarih/saatli geçmiş; kayıp yok | - |
| 4 | Dua ve zikir kütüphanesi | Her maddenin kaynağı var | K3 |
| 5 | Kur'an | 114 sure / 6236 ayet otomatik doğrulandı | K3 |
| 6 | Hadis | Her hadiste eser ve numara var | K4 |
| 7 | Konum, vakit, kıble | Diyanet takvimiyle karşılaştırıldı | K5 |
| 8 | Bildirimler | Gerçek iPhone ve Android'de denendi | K6 |
| 9 | Dini takvim | Diyanet takvimiyle karşılaştırıldı | - |
| 10 | İbadet takibi, ayarlar, yedek | Yedek al/geri yükle kayıpsız | - |
| 11 | Güvenlik, performans, erişilebilirlik | Tüm testler geçiyor | - |
| 12 | Son kontrol ve dağıtım | Kullanıcı yayın onayı | - |

K1-K6 kararları: PROJECT_DECISIONS.md
