# Testler
> 5.0.0 için güncel belge: [TEST_REPORT.md](TEST_REPORT.md). Bu dosya 4.x kaydı olarak duruyor.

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
| Her maddede kaynak kaydı; hadis numarası ya da neden bulunmadığı görünür | Geçti |
| `axe-core` (WCAG 2.2 A/AA), 21 ekran, 3 tema | 1 uyarı: sayaç halkasında parçalı metin; okunan ad doğru |
| Yazı karşıtlığı, 10 tema (Namaz ekranı ve sekmeler) | En düşük 4,5 |
| Açılış: 4 kat yavaş işlemci, 1,6 Mbit ağ | İlk çizim ~1,5 sn, 205 KB |
| `npm audit`; güvenlik ilkesi testte ihlal üretmiyor | Geçti |
| Geçiş: `main`deki 4.0.0-a2 → 4.1.0, aynı adres, veri ve çevrimdışı açılış | Kayıpsız |
| WebKit (Safari motoru, GitHub Actions; `TARAYICI=webkit npm test`) | 54/54. Gerçek iPhone'un yerini tutmaz: takvim dosyası, pusula, titreşim ve ana ekran kurulumu denenmedi |
| Yedek: tüm alanları dolu kayıt ve arşiv boş uygulamaya kayıpsız döner | Geçti |
| İbadet takibi, hesap kaydına gitmediği, Ana Sayfa kartları, dar ekran | Geçti |
| Dini günler: 2027 listesi, gece adları, tahminî yıl, takvim dosyası, dar ekran | Geçti |
| Takvim dosyası: içerik, RFC 5545 satırları, `icalendar` 120 kaydı hatasız okudu | Geçti (telefonda denenmedi) |
| Vakit hesabı: 7 il, 375 gün, resmî takvimle fark en çok 2 dk | Geçti |
| Namaz ekranı: yer seçimi, konum izni, pusula, dar ekran | Geçti (pusula benzetimle) |
| Hadisler ekranı: veri, arama, konu, favori, yedek, dar ekran | Geçti |
| `tools/hadis-denetimi.cjs`: 41 numara Arapça metinle uyuşuyor; bozuk numarayı yakalıyor | Geçti |
| Âyet numaraları (`tools/ayet-denetimi.cjs`) | 77/77 uyuştu |
| Vakit ve konu bölümleri maddelerin notuyla uyumlu | Geçti |
| Kur'an: 114/6236, boş âyet yok, arama, kaldığın yer, hatim, yedek, çevrimdışı, 320 px taşma | Geçti |
| İki sekme, geri tuşu, süreç günü | Geçti |
| 390 px genişlikte ana sekmelerde taşma | Yok (Chromium) |
| Erişilebilirlik | Kısmi: anahtar/kaydırıcı adları. Tam denetim yapılmadı |
| iPhone/Safari, gerçek Android | YAPILMADI |
| Vakit, kıble, hadis, bildirim | Modül henüz yok |

Son koşu: 2026-12-21, Chromium, 34/34. Menü, ana sayfa, tema, panel odağı ve eski kayıt açılışı dahil.
Görsel kontrol: 390 px (3 tema) ve 320 px + çok büyük yazı.

## 4.1.0-b7 (2026-12-22)
- 60 test (yeni: ayar açıklamaları kesilmez; ilk kullanımda şehir adımı; vazgeçilen şehir penceresinden sonra konum düğmesi). Konum düğmesi testi düzeltmesiz kodda kalıyor.
- Alt menü yazı kontrastı on görünümde ölçüldü: en düşük 6,0:1 (beyaz ve siyah kart üstünde).
- 4.0.0-a2'den geçişte sayılar, favoriler, notlar ve ayarlar aynı; çevrimdışı açılıyor.

## 4.1.0-b8 (2026-12-22)
- 64 test (yeni: okuma defteri, yer imleri, hızlı erişim, bunların 320 px ve büyük yazıda taşması). Yeni alanlar yedek testine ve hesaba gitmeme testine eklendi.
- Eski sürümden geçiş kayıpsız.
