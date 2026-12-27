# İlerleme (son güncelleme: 2026-12-24)
## AŞAMA 3: ürün seviyesi (kullanıcı isteği, 2026-12-23)
Durum (5.0.0-b8, 2026-12-23): 3.1-3.5, 3.7 ve âyet tekrarı bitti; 5.0.0-b9 yayında (2026-12-23) ve canlı sitede denendi; GitHub'da Chromium ve WebKit 103/103. Kullanıcı "DEVAM" deyince sıradaki ilk bitmemiş adımdan sürdür. Testler geçerse push, `main` birleştirmesi ve yayın için sorulmaz (kullanıcı, 2026-12-23).

| Alan | Tamamlandı | Kısmen | Eksik | Desteklenmiyor |
|---|---|---|---|---|
| Kur'an | âyet tekrarı, kaldığı yer, hatim planı, okuma hedefi, çevrimdışı metin | sesli dinleme (yalnızca kişinin kendi dosyası), okunuş/anlam geçişi (Arapça yok) | hazır kıraat, Arapça metin (izinli kaynak gerekir) | |
| Namaz ve kıble | konum, vakitler (yaklaşık hesap), kıble, pusula uyarısı, dini günler | bildirim (telefon takvimiyle) | | sunucusuz vakit bildirimi |
| Kişiselleştirme | ana ekran, sıralama, programlar, hedefler, tercihler | | | |
| Ses | sesli zikir, tekrar, denetimler | sesli Kur'an; arka planda çalma (telefonda denenmeli); dosya boyutu (60 MB sınırı var, sıkıştırma yok) | | |
| Çoklu cihaz | yedek, gizlilik | çakışma önleme (sekmeler ve yedek birleştirme) | hesap, eşitleme (kullanıcı kararıyla beklemede) | |
| Hızlı erişim | uygulama içi kısayollar, günlük özet, sıradaki namaz, Android simge kısayolu | | | ana ekran widget'ı |
| Kalite | güvenlik, erişilebilirlik, veri bütünlüğü, hata yönetimi, otomatik test, ikinci açılış hızı | ilk açılış (yavaş ağda ~2 sn), mobil uyum (gerçek telefon ve WebKit denenmedi) | | |

Ölçümler (b8, Chromium): 101/101 test; axe yeni ekranlarda 9 temada 0 bulgu; ikinci açılış (b7) sunucu 4 sn gecikse de 0,1-0,2 sn; yayındaki b4'ten geçiş kayıpsız.

Sıra:
- [x] 3.1 Açılış: önce telefondaki kopya, güncelleme arkada
- [x] 3.2 Kur'an: hatim bitiş tarihi ve günlük pay; okunuş/anlam düğmesi sayfanın üstünde; açılış sayfasında Kur'an
- [x] 3.3 Ana Sayfa sıralaması
- [x] 3.4 Pusula: doğruluk uyarısı ve kalibrasyon yönergesi
- [x] 3.5 Sesli zikir: kişinin kendi ses kaydı ya da dosyası, tekrar sayısı, denetimler (cihazda kalır)
- [x] 3.6a Âyet tekrarı ve sûreye kendi ses dosyası
- [ ] 3.6b Hazır kıraat: önce kayıt kaynağı ve okuyan kişi doğrulanmalı, kullanıcı kararı gerekir
- [x] 3.7 Android simge kısayolları
- [ ] 3.8 GitHub'da WebKit testleri ve yayın bitti; kullanıcı telefonda kayıtlarının durduğunu bildirdi (2026-12-24); ses kaydı, kilitli ekranda ses ve pusula sonucu bekleniyor
- [x] 3.9 İlk açılış (b9): dosyalar inerken kalp görünür (yavaş ağda ~1. sn; önceden ~1,9 sn boş ekran). Uygulamanın hazır olma süresi değişmedi (~2 sn). Dua ve söz metinleri (260 KB'ın ~113 KB'ı) ana sayfada hemen gerektiği için ayrılmadı
- [x] 3.10 Sesli okuma b10–b11 ile eklendi, kullanıcı isteğiyle b12 ile kaldırıldı
- [x] 3.11 Sessiz zikir modu (b13, kullanıcı isteği 2026-12-24): karanlık ekran, her yere dokunarak sayma, hiç ses yok; titreşim ayara göre (33'te çift, hedefte üçlü). Yayında; canlıda açılış, sayma, −1 ve çıkış denendi. Gerçek telefonda titreşim ve parlaklık denenmedi b14 (2026-12-26): kullanıcı telefonda yazıların okunmadığını bildirdi; okunur griler (≥4,5:1), karşıtlık testi; kullanıcı onayıyla yayınlandı, canlıda görüldü.
- [x] 3.12 Kullanım kolaylığı (b16, kullanıcı isteği 2026-12-26 "Arayüzü kullanımı geliştir"): canlı site 500 px genişlikte gözden geçirildi, 4 öneri sunuldu; kullanıcı "Testleri yap" deyince önerilen ilk üçü yapıldı: soldan kaydırarak geri, okuma araçlarında adlar, Tekrar hoş geldin kartı. Önerilip yapılmayan: Zikir sekmesindeki kitap bölümlerini sade listeye çevirmek. Testler 390x844 ve 375x667 (Chromium ve WebKit 109/109). Kullanıcı onayıyla 2026-12-27 yayınlandı, canlıda okuma düğmelerinin adları ve yeni kart görüldü; soldan kaydırma gerçek telefonda denenmedi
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

Yayında olan: 5.0.0-b16 (2026-12-27).
## Kaldığımız yer
b13 yayında. Kalan: gerçek telefonda deneme (ses kaydı, kilitli ekranda ses, pusula), izinli kıraat ve Arapça metin. Ayrıntı: dosyanın başındaki Aşama 3.
## "DEVAM ET" yazılınca
Bu dosyayı oku → `git status` ve dalı denetle → PROJECT_TODO.md > KALP → işi sürdür.
## Değişmeyen kurallar
Veri silme ve ücretli hizmet ayrı onay ister. Testleri geçen sürüm sorulmadan yayınlanır. Kaynağı doğrulanmayan söz, âyet, hadis eklenmez.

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
