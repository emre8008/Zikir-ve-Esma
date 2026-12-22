# Kalp
Kişisel gelişim, kendini tanıma ve zikir uygulaması. Çevrimdışı çalışan web uygulamasıdır (PWA); üyelik, reklam ve takip yoktur.
“Kendini tanı. Kendini sorgula. Anla. Değiş. Geliş.” (Eski adı: Zikirmatik.)

- **Kendini Tanı:** 26 konu, günün sorusu, günlük, haftalık ve aylık değerlendirme
- **Düşün:** düşünce yazıları ve kaynağı belli sözler
- **Zikir:** 251 madde, sayaç, zikir seansları, 19/40/80 günlük süreçler, Kur'an, namaz vakitleri ve kıble

Belgeler: [durum](PROJECT_PROGRESS.md) · [mimari](ARCHITECTURE.md) · [testler](TEST_REPORT.md) · [kaynaklar](PROJECT_SOURCES.md) · [değişiklikler](CHANGELOG.md)

```
npm install
npm run dev        # geliştirme
npm run typecheck  # tip ve eksik ad denetimi
npm test           # derler ve tarayıcı testlerini çalıştırır (Playwright + Chromium gerekir)
npm run build      # yayınlanacak dosyalar: dist/
```
Yayına kök klasör değil `dist/` konur. Proje durumu: [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md)

## İnternetsiz çalışmayanlar
İlk açılış ve yeni sürümü alma internet ister. Kaynak bağlantıları, paylaşma ve takvim dosyasını başka uygulamaya aktarma telefonun o uygulamalarına bağlıdır. Kalan her şey çevrimdışı çalışır.

## Yayınlama
Sıra önemlidir: `main`'e birleştirilen kök klasör, derlenmeden doğrudan yayınlanırsa çalışmaz.

1. PROJECT_TODO.md içindeki "YAYINDAN ÖNCE" maddeleri bitmiş olmalı.
2. GitHub > Settings > Pages > Source: **GitHub Actions** seçilir. O andaki site, yeni yayın yapılana kadar açık kalır.
3. Geliştirme dalı `main`'e birleştirilir.
4. Actions > **Yayınla** > Run workflow; onay kutusuna `YAYINLA` yazılır.

Site adresi değişmemeli: kullanıcıların kayıtları tarayıcıda o adrese bağlıdır.
