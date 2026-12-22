# Ana Plan
Amaç: Mevcut Zikirmatik'i, kullanıcı verisini koruyarak doğru ve sade bir İslami yaşam uygulamasına dönüştürmek. Özellik sayısı değil, doğruluk önceliklidir.

## Kurallar
- Kullanıcının açık onayı olmadan commit, push, birleştirme veya yayın yapılmaz.
- Büyük değişiklik ve her yeni aşama ayrı onay ister. Aşama bitince rapor verilir ve beklenir.
- Mevcut kod ve `zm2` kullanıcı verisi korunur; proje sıfırdan yazılmaz.
- Kaynağı veya kullanım izni doğrulanmamış dini içerik eklenmez. Ayet, hadis, okunuş, anlam uydurulmaz.
- Çalışmayan özellik çalışıyor gibi gösterilmez.
- "DEVAM" yazılınca: PROGRESS -> TODO/DECISIONS -> kod durumu -> testler -> kalan iş.

## Aşamalar
| # | Aşama | Bitti sayılma ölçütü | Ön koşul |
|---|---|---|---|
| 1 | İnceleme, rapor, mimari | Rapor onaylandı | - |
| 2 | Modüler yapı, tasarım sistemi, ana sayfa, menü | Eski özellikler ve veriler aynen çalışıyor | K1, K2 |
| 3 | Zikirmatik, kayıt, istatistik | Tarih/saatli geçmiş; kayıp yok | - |
| 4 | Dua ve zikir kütüphanesi | Her maddenin kaynağı var | K3 |
| 5 | Kur'an | 114 sure / 6236 ayet otomatik doğrulandı | K3 |
| 6 | Hadis | Her hadiste eser ve numara var | K4 |
| 7 | Konum, vakit, kıble | Diyanet takvimiyle karşılaştırıldı | K5 |
| 8 | Bildirimler | Gerçek iPhone ve Android'de denendi | K6 |
| 9 | Dini takvim | Diyanet takvimiyle karşılaştırıldı | - |
| 10 | İbadet takibi, ayarlar, yedek | Yedek al/geri yükle kayıpsız | - |
| 11 | Güvenlik, performans, erişilebilirlik | Tüm testler geçiyor | - |
| 12 | Son kontrol ve dağıtım | Kullanıcı yayın onayı | - |

K1-K6 kararları: PROJECT_DECISIONS.md

# KALP 5.0.0 talimatının özeti (kullanıcı, 2026-12-22)
Çelişen yerde bu bölüm geçerlidir. Amaç: insanın kendini tanımasına yardım. "Kendini tanı. Kendini sorgula. Anla. Değiş. Geliş."
- Üç bölüm: kendini tanıma ve gelişim; düşünme ve günlük sorgulama; zikir ve manevî takip (korunur).
- Görsel: kalp simgesi; zümrüt, koyu yeşil, altın, krem/beyaz. Kâbe görseli ve tarihî bir kişi marka merkezi olmaz. Açık ve koyu tema kalır.
- Açılış: kalp → besmele → günün düşüncesi/sorusu → ana sayfa; kısa, geçilebilir, kapatılabilir.
- Menü: Ana Sayfa, Kendini Tanı, Düşün, Zikir, Profil. Ana sayfa sade ve kişiselleştirilebilir.
- 26 konu; her gün farklı soru; 11 düşünce yazısı; günlük; haftalık/aylık değerlendirme. Yargılamayan dil, puan ve baskı yok.
- Sözler yalnızca doğrulanabilir kaynakla; uygulamanın metni tarihî kişiye atfedilmez; bilimsel iddia kaynak ister.
- Zikir (251 madde, seanslar, rutinler, 19/40/80 gün), Kur'an (114/6236), namaz, kıble, hicrî takvim ve dini günler korunur.
- Hatırlatmalar isteğe bağlı. Yedek JSON, sürümlü; eski yedekler açılır; notlar izinsiz gönderilmez.
- Teknik bilgisi olmayan kişi de rahat kullanmalı; büyük düğmeler, erişilebilirlik.
- Git: `feature/kalp-5.0.0`; `main`e doğrudan değişiklik, zorla gönderme ve onaysız veri silme yok. Denenmemiş özellik başarılı sayılmaz.
- Ücretli hizmet, zorunlu üyelik, reklam yok.
