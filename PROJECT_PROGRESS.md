# İlerleme (son güncelleme: 2026-12-21)
## Tamamlanan aşamalar
- Aşama 1: inceleme, rapor, mimari (kullanıcı "Devam edelim" dedi).
## Devam eden aşama
Aşama 2: kod tamam, testler geçiyor; kullanıcı onayı bekliyor.
## Son yapılan işlemler
- Tek dosyalık kod Vite ile derlenen modüllere ayrıldı; yeni modüller TypeScript. Eski `zm2` kaydı aynen kullanılıyor.
- 5 sekmeli menü, sade ana sayfa, Açık/Koyu/Oto seçimi, panel odak yönetimi, maskable simge.
- Grafikler İstatistik'e, mod düğmeleri Daha Fazla > Modlarım'a taşındı. Kur'an ve Namaz sekmeleri hazır olmadığını açıkça söylüyor.
- Kararsız test düzeltildi; 5 yeni test eklendi.
## Değiştirilen dosyalar
`index.html`, `src/**`, `public/**` (simgeler, manifest), `tests/regresyon.test.cjs`, `vite.config.js`, `tsconfig.json`, `package.json`, `.gitignore`, `README.md`, belgeler.
## Çözülmemiş hatalar ve engeller
- YAYIN ENGELİ: site artık derleme ister. GitHub Pages kök klasörü yayınlıyorsa bu dal `main`e birleştirildiğinde site AÇILMAZ. Önce Pages'in `dist/` yayınlaması sağlanmalı (GitHub Actions). Ayar buradan okunamadı.
- GitHub push 403: Claude GitHub App erişimi yok.
- Çalışma ortamının ağı ahmedhulusi.org, diyanet.gov.tr ve tanzil.net'i engelliyor.
- Safari/iPhone ve gerçek Android'de test yapılmadı.
- Eski modüller hâlâ JavaScript; dokunuldukça TypeScript'e geçecek.
- Hicri tarih ana sayfada yok; takvim yöntemi Aşama 9'da belirlenecek.
## Son başarılı testler
2026-12-21: 18/18 (Chromium), tip denetimi temiz.
## Bir sonraki somut işlem
Onay gelince Aşama 3: tarih/saatli zikir kayıtları için IndexedDB ve yedeği dosyadan yükleme.
## Kullanıcıdan beklenen onaylar
Değişikliklerin feature dalına commit/push'u; Aşama 2 kabulü; Aşama 3'e geçiş; K7 (serbest sayaç).
