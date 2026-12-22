# İlerleme (son güncelleme: 2026-12-21)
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
