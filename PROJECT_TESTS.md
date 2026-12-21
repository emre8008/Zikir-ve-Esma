# Testler
Çalıştırma: `npm test` (Playwright + Chromium gerekir)
| Soru | Durum |
|---|---|
| Sayaç doğru sayıyor mu? | Geçti |
| Kapanınca veri korunuyor mu? | Geçti (yenileme) |
| Gün değişince istatistik yenileniyor mu? | Geçti |
| Yedek al/geri yükle, bozuk kayıt kurtarma | Geçti |
| Çevrimdışı açılış | Geçti |
| Saatli geçmiş, arşiv, veritabanı yokken çalışma | Geçti |
| Serbest sayaç, hafta/ay/yıl toplamları, günlük program | Geçti |
| Dosyadan geri yükleme (bozuk dosya dahil) | Geçti |
| İki sekme, geri tuşu, süreç günü | Geçti |
| 390 px genişlikte ana sekmelerde taşma | Yok (Chromium) |
| Erişilebilirlik | Kısmi: anahtar/kaydırıcı adları. Tam denetim yapılmadı |
| iPhone/Safari, gerçek Android | YAPILMADI |
| Vakit, kıble, Kur'an, hadis, bildirim | Modül henüz yok |

Son koşu: 2026-12-21, Chromium, 26/26. Menü, ana sayfa, tema, panel odağı ve eski kayıt açılışı dahil.
Görsel kontrol: 390 px (3 tema) ve 320 px + çok büyük yazı.
