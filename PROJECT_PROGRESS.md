# İlerleme (son güncelleme: 2026-12-21)
## Tamamlanan aşamalar
- Aşama 1: inceleme, rapor, mimari.
- Aşama 2: modüler yapı, menü, ana sayfa (kullanıcı onayladı; yerel commit `24f9cf1`).
- Aşama 3: kayıt sistemi ve istatistikler (kullanıcı onayladı; yerel commit `c02adc6`).
## Devam eden aşama
Aşama 4: kaynak bölümü onaylandı; mevcut maddelerden kategoriler hazırlanıyor. Yeni metin eklenmedi (sınır: yazılı izin).
## Son yapılan işlemler
- `src/content/sources.json`: 251 maddenin her birine kaynak kaydı. 70 maddede âyet numarası, 36 maddede "rivayet doğrulanmadı", 13 maddede "anlam kitapta yok" işareti.
- Okuma ekranında "Kaynak" kutusu, paylaşılan metinde kaynak satırı, Hakkında'da kaynak durumu (`src/modules/library/source.ts`).
- `tools/ayet-denetimi.cjs`: âyet numaralarını quran-json 3.1.2 okunuş verisiyle karşılaştırır; 77 aralık, 0 uyuşmazlık.
## Değiştirilen dosyalar
Yeni: yukarıdaki üç dosya. Değişen: `reader.js`, `progress.js`, `settings.js`, `feedback.js`, `dom.js`, `styles.css`, testler, belgeler.
## Çözülmemiş hatalar ve engeller
- YAYIN ENGELİ: site artık derleme ister. GitHub Pages kök klasörü yayınlıyorsa bu dal `main`e birleştirildiğinde site AÇILMAZ. Önce Pages'in `dist/` yayınlaması sağlanmalı (GitHub Actions). Ayar buradan okunamadı.
- GitHub push 403: Claude GitHub App erişimi yok. Bütün commit'ler yalnızca yerelde.
- Çalışma ortamının ağı ahmedhulusi.org, diyanet.gov.tr ve tanzil.net'i engelliyor.
- Safari/iPhone ve gerçek Android'de test yapılmadı.
- Saatli kayıtlar 4.1.0-a2 öncesi günler için yoktur; ekranda böyle yazılır.
- Hicri tarih ana sayfada yok; takvim yöntemi Aşama 9'da belirlenecek.
## Son başarılı testler
2026-12-21: 27/27 (Chromium), tip denetimi temiz, âyet denetimi 77/77.
## Bir sonraki somut işlem
Onay gelince Aşama 4 commit'i. Sonra kategori ekranları (sabah, akşam, namaz sonrası, korunma, şifa vb.; yalnızca mevcut maddelerden) veya Aşama 5.
## Kullanıcıdan beklenen onaylar
Aşama 4 kaynak bölümünün kabulü ve commit'i; sıradaki iş seçimi; GitHub erişimi; K3.
