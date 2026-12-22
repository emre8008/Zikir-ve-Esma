# Zikirmatik
Zikir, dua ve ibadet takibi için çevrimdışı çalışan web uygulaması (PWA).

```
npm install
npm run dev        # geliştirme
npm run typecheck  # tip denetimi
npm test           # derler ve tarayıcı testlerini çalıştırır (Playwright + Chromium gerekir)
npm run build      # yayınlanacak dosyalar: dist/
```
Yayına kök klasör değil `dist/` konur. Proje durumu: [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md)

## Yayınlama
Sıra önemlidir: `main`'e birleştirilen kök klasör, derlenmeden doğrudan yayınlanırsa çalışmaz.

1. PROJECT_TODO.md içindeki "YAYINDAN ÖNCE" maddeleri bitmiş olmalı.
2. GitHub > Settings > Pages > Source: **GitHub Actions** seçilir. O andaki site, yeni yayın yapılana kadar açık kalır.
3. Geliştirme dalı `main`'e birleştirilir.
4. Actions > **Yayınla** > Run workflow; onay kutusuna `YAYINLA` yazılır.

Site adresi değişmemeli: kullanıcıların kayıtları tarayıcıda o adrese bağlıdır.
