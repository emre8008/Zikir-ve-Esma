# İlerleme (son güncelleme: 2026-12-21)
## Tamamlanan aşamalar
- Aşama 1: inceleme, rapor, mimari.
- Aşama 2: modüler yapı, menü, ana sayfa (kullanıcı onayladı; yerel commit `24f9cf1`).
- Aşama 3: kayıt sistemi ve istatistikler (kullanıcı onayladı; yerel commit `c02adc6`).
## Devam eden aşama
Aşama 4: kaynak bölümü onaylandı (yerel commit `e45e8fb`). Vakit ve konu bölümleri onaylandı. Kalanı dış kaynak bekliyor.
Aşama 5 (Kur'an) başladı. Sınır: anlam metni yok; Arapça metin ancak lisansı ve 6236 âyeti doğrulanınca eklenir.
## Son yapılan işlemler
- `src/content/collections.ts`: Sabah, Akşam ve gece, Namaz sonrası, Günlük, Cuma, Huzur ve sıkıntı, Peygamber duaları. Yalnızca mevcut maddeler gruplandı; gerekçeler maddelerin kendi notundan.
- Şifa bölümü AÇILMADI: hiçbir maddenin notunda dayanağı yok.
- Zikir ekranı: "Vakte göre", "Favoriler ve konular", "Kitabın bölümleri".
## Değiştirilen dosyalar
Yeni: `src/content/collections.ts`. Değişen: `collections.js`, `library.js`, `settings.js`, `feedback.js`, `dom.js`, `styles.css`, testler, belgeler.
## Çözülmemiş hatalar ve engeller
- YAYIN ENGELİ: site artık derleme ister. GitHub Pages kök klasörü yayınlıyorsa bu dal `main`e birleştirildiğinde site AÇILMAZ. Önce Pages'in `dist/` yayınlaması sağlanmalı (GitHub Actions). Ayar buradan okunamadı.
- GitHub push 403: Claude GitHub App erişimi yok. Bütün commit'ler yalnızca yerelde.
- Çalışma ortamının ağı ahmedhulusi.org, diyanet.gov.tr ve tanzil.net'i engelliyor.
- Safari/iPhone ve gerçek Android'de test yapılmadı.
- Saatli kayıtlar 4.1.0-a2 öncesi günler için yoktur; ekranda böyle yazılır.
- Hicri tarih ana sayfada yok; takvim yöntemi Aşama 9'da belirlenecek.
## Son başarılı testler
2026-12-21: 28/28 (Chromium), tip denetimi temiz, âyet denetimi 77/77.
## Bir sonraki somut işlem
Onay gelince bölümlerin commit'i, sonra Aşama 5 (Kur'an). Aşama 4'ün kalanı (kitapla karşılaştırma, hadis kaynakları, Arapça yazılış) dış kaynağa bağlı.
## Kullanıcıdan beklenen onaylar
Vakit ve konu bölümlerinin kabulü ve commit'i; Aşama 5'e geçiş; GitHub erişimi; K3.
