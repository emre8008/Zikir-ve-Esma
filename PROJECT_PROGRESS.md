# İlerleme (son güncelleme: 2026-12-23)
## AŞAMA 3: ürün seviyesi (kullanıcı isteği, 2026-12-23)
Durum (5.0.0-b7): 3.1-3.5 ve 3.7 bitti, yalnızca yerelde commit edildi. Kalan 3.6 (sesli Kur'an) kullanıcı kararı ve doğrulanmış kayıt bekliyor. Push açık onay ister. Aşağıdaki tablo ve ölçümler analiz anına (b6) aittir.
b7 ölçümleri: 98/98 test; axe 9 ekran, 9 tema 0 bulgu; ikinci açılış sunucu 4 sn gecikse de 0,1-0,2 sn; yayındaki b4'ten geçiş kayıpsız. WebKit ve gerçek telefon denenmedi.

| Alan | Tamamlandı | Kısmen | Eksik | Desteklenmiyor |
|---|---|---|---|---|
| Kur'an | kaldığı yer, okuma hedefi, çevrimdışı metin | hatim planı (bitiş tarihi yok), okunuş/anlam geçişi ("Aa" içinde; Arapça yok) | sesli dinleme, âyet tekrarı | |
| Namaz ve kıble | konum, vakitler (yaklaşık hesap), kıble, dini günler | bildirim (telefon takvimiyle) | pusula kalibrasyonu yönergesi | sunucusuz vakit bildirimi |
| Kişiselleştirme | zikir programı, günlük hedef, tercihler | kişisel ana ekran (yalnızca aç/kapat) | ekran sıralaması | |
| Ses | | oynatma denetimi (yalnızca ney), dosya boyutu, arka planda çalma (iPhone'da denenmeli) | sesli zikir, sesli Kur'an, tekrar dinleme | |
| Çoklu cihaz | yedek ve geri yükleme, gizlilik | çakışma önleme (sekmeler ve yedek birleştirme) | hesap, eşitleme (beklemede; `sunucu/kurulum.sql` hazır) | |
| Widget | uygulama içi hızlı erişim, günlük özet, sıradaki namaz | simgeye basılı tutma kısayolu (Android'de mümkün, yok) | | ana ekran widget'ı |
| Kalite | güvenlik, erişilebilirlik, veri bütünlüğü, hata yönetimi, otomatik test | performans, açılış hızı, mobil uyum (gerçek telefon denenmedi) | | |

Ölçümler (b6, Chromium, 2026-12-23): 88/88 test; tip denetimi temiz; `npm audit` 0. İlk açılış (4 kat yavaş işlemci, 1,6 Mbit, 150 ms): ilk çizim 1,9 sn, 267 KB.
Bulgu: `sw.js` önce ağı beklediği için ikinci açılış sunucu gecikmesi kadar uzuyor (0 / 1 / 4 sn gecikmede 0,1 / 1,1 / 4,1 sn).
Bulgu: açılış sayfası seçeneklerinde Kur'an yok; `reminder-ics.ts` içindeki "Kalp › Zikir › Kur'an" notu yeni menüye uymuyor.

Sıra:
- [x] 3.1 Açılış: önce telefondaki kopya, güncelleme arkada
- [x] 3.2 Kur'an: hatim bitiş tarihi ve günlük pay; okunuş/anlam düğmesi sayfanın üstünde; açılış sayfasında Kur'an
- [x] 3.3 Ana Sayfa sıralaması
- [x] 3.4 Pusula: doğruluk uyarısı ve kalibrasyon yönergesi
- [x] 3.5 Sesli zikir: kişinin kendi ses kaydı ya da dosyası, tekrar sayısı, denetimler (cihazda kalır)
- [ ] 3.6 Sesli Kur'an ve âyet tekrarı: önce kayıt kaynağı ve okuyan kişi doğrulanmalı, kullanıcı kararı gerekir
- [x] 3.7 Android simge kısayolları
- Beklemede: hesap ve eşitleme (kullanıcı: "Şimdilik dursun para harcamayalım"), widget (mağaza uygulaması gerekir)

Ses kaynağı araştırması: QuranicAudio yalnızca kişisel kullanıma izin veriyor; alquran.cloud ses haklarının sahiplerinde olduğunu yazıyor. Aday: Wikimedia Commons'ta Aaqib Azeez'in "kendi eseri" dediği CC0 Bakara kaydı (arama özetinden; tüm sûreler ve hak sahipliği doğrulanmadı). Internet Archive'daki "kamu malı" etiketleri yükleyenin beyanı, tek başına yeterli değil.

## KALP 5.0.0 — dal: `feature/kalp-5.0.0`
| # | Aşama | Durum |
|---|---|---|
| 1-3 | İnceleme, özellik ve veri çıkarımı, riskler | bitti |
| 4 | Tasarım ve kalp kimliği | bitti |
| 5 | Ana sayfa ve menü | bitti |
| 6 | Kendini Tanı (26 konu) | bitti |
| 7 | Günün sorusu, düşünce yazıları, günlük, değerlendirmeler | bitti |
| 8 | Zikir seansları | bitti |
| 9 | Kur'an, namaz, kıble denetimi | testler geçiyor; Arapça metin yok (lisanslı kaynak gerekir) |
| 10 | Hatırlatmalar ve istatistik | bitti (hatırlatma telefon takvimiyle) |
| 11 | Veri güvenliği ve PWA | bitti |
| 12 | Testler | bilgisayarda bitti; gerçek telefonda yapılmadı |
| 13 | Belgeler | bitti |
| + | 5.0.0-b3: gerçek ney, sade ekranlar, tasavvufî modlar | bitti, yayında |
| + | 5.0.0-b4: Gönül Sözleri | bitti, yayında |
| + | 5.0.0-b5: 26 yeni söz | bitti, yayında değil |
| + | 5.0.0-b6: kitap gibi Kur'an, yeni menü, renkli okunuş, temalar, modlar, kendi ney kaydı, 170 söz | bitti, yayında değil |
| 14 | Yayın | 5.0.0-b4 yayında; kullanıcı telefonda kayıtlarının durduğunu bildirdi |

Yayında olan: 5.0.0-b4 (2026-12-23, kullanıcı onayıyla).
## Kaldığımız yer
b3 ve b4 (Gönül Sözleri) 2026-12-23'te kullanıcı onayıyla `main`e birleştirildi. b4 yayında ve canlı sitede denendi. b5 ve b6 yalnızca yerelde commit edildi; push kullanıcı onayı bekler. Sıradaki: push ve birleştirme onayı, GitHub testleri, yayın, kullanıcının telefonda denemesi (özellikle kendi ney dosyasını seçme) ve bulunan sorunların düzeltilmesi; sonra 5.0.0 son sürümü (yine onayla).
## "DEVAM ET" yazılınca
Bu dosyayı oku → `git status` ve dalı denetle → PROJECT_TODO.md > KALP → işi sürdür.
## Değişmeyen kurallar
`main`e birleştirme, yayın, veri silme ve ücretli hizmet ayrı onay ister. Kaynağı doğrulanmayan söz, âyet, hadis eklenmez.

---
# 4.x kaydı
## Tamamlanan aşamalar
- Aşama 1: inceleme, rapor, mimari.
- Aşama 2: modüler yapı, menü, ana sayfa (kullanıcı onayladı; yerel commit `24f9cf1`).
- Aşama 3: kayıt sistemi ve istatistikler (kullanıcı onayladı; yerel commit `c02adc6`).
- Aşama 4: kaynak kayıtları ve bölümler (kullanıcı onayladı; `e45e8fb`, `2e05dff`). Dış kaynak bekleyen maddeler TODO'da.
## Devam eden aşama
Aşama 5 (Kur'an): okunuş ve anlamla çalışır durumda (kullanıcı 2026-12-21'de onayladı). Arapça metin ve cüz görünümü yok.
## Son yapılan işlemler
- Metin ahmedhulusi.org'dan alındı, e-kitapla karşılaştırıldı (`tools/kuran-hazirla.cjs` → `src/content/kuran.json`).
- `src/modules/quran/`: `text.ts` (yükleme), `quran.ts` (liste, arama, hatim), `reader.ts` (okuma), `progress.ts` (ilerleme).
- Yeni kayıt alanları: kFav, kSon, kIl, kHat, kBit, kGun, kHed, kSira, kGor, kGece (`schema.js` ayıklar ve birleştirir).
## Çözülmemiş hatalar ve engeller
- YAYIN ENGELİ: site artık derleme ister. GitHub Pages kök klasörü yayınlıyorsa bu dal `main`e birleştirildiğinde site AÇILMAZ. Önce Pages'in `dist/` yayınlaması sağlanmalı (GitHub Actions). Ayar buradan okunamadı.
- GitHub push 403: Claude GitHub App erişimi yok. Bütün commit'ler yalnızca yerelde.
- Ağ: ahmedhulusi.org ve hadeethenc.com açık (kullanıcı izin verdi); tanzil.net kapalı (kullanıcı 2026-12-21'de reddetti, yeniden sorma).
- npm'deki Arapça metin kopyalarının karşılaştırılması ve quran-meta'nın çalıştırılması izin denetiminde engellendi; dolanılmadı.
- Safari/iPhone ve gerçek Android'de test yapılmadı.
- Saatli kayıtlar 4.1.0-a2 öncesi günler için yoktur; ekranda böyle yazılır.
- Hicri tarih ana sayfada yok; takvim yöntemi Aşama 9'da belirlenecek.
## Son başarılı testler
2026-12-21: 57/57 (Chromium ve WebKit), tip denetimi temiz.
## Bir sonraki somut işlem
251 madde kitapla karşılaştırıldı (sonuç SOURCES'ta), x8 ve 4 okunuş düzeltildi. Aşama 6, 1. adım (36 rivayetin kaynağı) bitti ve commit edildi (1301de4). 2. adımda HadeethEnc bulundu ve incelendi; 3. adımda Hadisler ekranı (98 hadis) yapıldı ve commit edildi. Yayından önce HadeethEnc'ten seçki izni sorulmalı. Aşama 7 (vakit, yer, kıble) yapıldı ve commit edildi. Aşama 8 (vakitler için takvim dosyası) yapıldı ve commit edildi; gerçek telefonda deneme bekleniyor. Aşama 9 (hicrî tarih, dini günler) yapıldı ve commit edildi. Aşama 10 (ibadet takibi, ayarlar, yedek) yapıldı. Aşama 11 (güvenlik, performans, erişilebilirlik) yapıldı. Aşama 12 hazırlığı bitti (4.1.0-b6 2026-12-22'de yayınlandı, hadis bölümü kapalı; 4.1.0-b7 (ilk kullanım ve okunurluk) ve 4.1.0-b8 (hızlı erişim, okuma defteri, yer imleri) geliştirme dalında, yayın onayı bekliyor. Aşama 13 (hesaplar) kullanıcının isteğiyle beklemede; sunucu kuralları hazır, uygulamaya bağlı değil, dal GitHub'da). Kalan: kullanıcıya bağlı işler (HadeethEnc izni, telefon denemeleri) ve yayın onayı.
## Kullanıcıdan beklenen onaylar
Arapça metin dosyası; GitHub erişimi.
