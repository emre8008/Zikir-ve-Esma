# Test Raporu — 5.0.0-b1 (2026-12-22)
Çalıştırma: `npm run typecheck`, `npm test`. Eski sürümlerin sonuçları: [PROJECT_TESTS.md](PROJECT_TESTS.md).

| Denetim | Sonuç |
|---|---|
| Tarayıcı testleri (Chromium, yerel; WebKit, GitHub) | 77/77 |
| 5.0.0-b2: ney ve yeni simge (Chromium, yerel) | 79/79; neyin kulağa nasıl geldiği dinlenerek denenmedi |
| 5.0.0-b3: gerçek ney, sade ekranlar, modlar (Chromium, yerel) | 80/80 |
| 5.0.0-b4: Gönül Sözleri (Chromium, yerel) | 83/83; axe 10 ekran, 3 tema: 0 bulgu; a2 ve b6'dan geçiş kayıpsız, internetsiz açılış geçti; 320 px taşma yok. GitHub'da Chromium ve WebKit geçti (d2fd997) |
| 5.0.0-b5: 26 yeni söz (Chromium, yerel) | 83/83 |
| 5.0.0-b6: kitap görünümü, menü, renkler, temalar, modlar, kendi ney kaydı, 170 söz (Chromium, yerel) | 88/88; axe 15 ekran, 9 tema: 0 bulgu; yayındaki b4'ten geçiş kayıpsız, internetsiz açılış geçti; 320 px'te taşma yok. Safari motoru (WebKit) ve gerçek iPhone denenmedi |
| 5.0.0-b7: hızlı açılış, hatim planı, Ana Sayfa sırası, pusula, sesli zikir, kısayollar (Chromium, yerel) | 98/98; axe 9 ekran, 9 tema: 0 bulgu; b4'ten geçiş kayıpsız; 320 px'te taşma yok. Mikrofon yapay sesle, pusula benzetimle denendi; WebKit ve gerçek telefon denenmedi |
| 5.0.0-b8: âyet tekrarı, sûreye kendi sesi (Chromium, yerel) | 101/101; axe yeni ekranlar, 9 tema: 0 bulgu; b4'ten geçiş kayıpsız; WebKit ve gerçek telefon denenmedi |
| 5.0.0-b8 GitHub (f7b1df9) | Chromium geçti; WebKit 92/93: o ortamda MediaRecorder görünmedi, kayıt düğmesi çıkmadı. Test, kaydedici yoksa benzetimle sınayacak biçimde düzeltildi; yerelde 102/102. Gerçek iPhone kaydı denenmedi |
| 5.0.0-b13: sessiz zikir modu (GitHub, claude/sessiz-zikir c3f16a7) | Chromium ve WebKit 112/112. Yeni test: her yere dokunma, klavye, −1, hedef, kilit, ses çıkmaması (osilatör sayımı), kutlama çizilmemesi, geri tuşu, ✕ ve odak, yenilemede sayı, 320 px. İlk denemede düğme açılış karesinde odak almıyordu, düzeltildi. Gerçek telefon titreşimi denenmedi |
| 5.0.0-b13: sessiz mod ile b12 kaldırmaları birleştirildi (yerel Chromium) | 103/103 |
| 5.0.0-b13 GitHub ve canlı site | Chromium ve WebKit geçti; canlıda kalp, ney ve sesli okuma yok, sessiz mod düğmesi var, çevrimdışı açılıyor, hata yok |
| 5.0.0-b12: sesli okuma, ney ve Ana Sayfa kalbi kaldırıldı (yerel Chromium) | 102/102 |
| 5.0.0-b11: tok ton, ses seçimi (benzetilmiş ses motoru, yerel Chromium) | 111/111 |
| 5.0.0-b11 GitHub ve canlı site | Chromium ve WebKit geçti; canlıda hız 0,9 ve ton 0,8 benzetilmiş sesle doğrulandı, hata yok |
| 5.0.0-b10: sesli okuma (benzetilmiş ses motoru; gerçek telefon sesi denenmedi) | 110/110 yerel Chromium |
| 5.0.0-b10 GitHub ve canlı site | Chromium ve WebKit geçti; canlı sitede düğme, okuma sırası ve çevrimdışı açılış benzetilmiş sesle denendi, hata yok |
| 5.0.0-b9: ilk açılış ekranı (Chromium, yerel) | 103/103 |
| 5.0.0-b9 GitHub ve canlı site | Chromium ve WebKit 103/103; canlı sitede menü, Kur'an, âyet tekrarı, kısayol, çevrimdışı açılış geçti, hata yok |
| 5.0.0-b3 WebKit (GitHub) | 78/80: ney hazırlığı 5 sn sınırını aştı (sınır ilk çalış için 20 sn yapıldı); sayma testinde düğmeye basma 15 sn'de olmadı, b4'te değişiklik yapılmadan geçti; nedeni kesinleşmedi |
| Tip ve eksik ad denetimi | temiz |
| `axe-core` WCAG 2.2 A/AA, 24 yeni ya da değişen ekran, 3 tema | 0 bulgu (geçişli zemindeki yazıyı ölçemez; o yüzden görüntülere de bakıldı) |
| 4.1.0-b6'dan (yayındaki) ve 4.0.0-a2'den geçiş | sayı, favori, not, klasör, yer, tema aynı |
| Geçişten sonra internetsiz açılış ve Kur'an | geçti |
| 320 px ekran, en büyük yazı, bütün konu/yazı/söz sayfaları | taşma yok |

## Yeni testlerin kapsadığı
Konu, yazı, soru ve söz bütünlüğü; günün sorusu; taslak ve yer yokken kaydetme; günlük türleri, arama, silme ve geri alma; mektubun gününde açılması; hafta/ay sınırları; yedek (yeni, eski, bozuk, yer yok); iki sekme; bozuk günlük kurtarma; zikir seansı; açılış ve ana sayfa ayarları; simgeler; yayın derlemesinin gezilmesi.

## Bulunup düzeltilenler
- Zikir ekranı yayın derlemesinde açılmıyordu (eksik içe aktarma); test derlemesi gizliyordu. Kalıcı denetim eklendi.
- Kur'an/Namaz'dan açılan sayfadayken menüde Zikir'e basınca sayfa kapanmıyordu.
- Zümrüt temada kalp ve seçili düğme zor seçiliyordu.

## Yapılmadı
Gerçek iPhone/Android: ana ekrana kurulum, yeni simge, titreşim, pusula, takvim dosyasının uyarı vermesi. Gerçek ekran okuyucu (VoiceOver, TalkBack).
