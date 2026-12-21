# Kaynaklar
Son bakış: 2026-12-21. "Arama özeti" = asıl sayfa bu ortamdan açılamadı; uygulamaya girmeden önce sayfadan doğrulanmalı.

| Kaynak | Tür | Kullanım durumu | Doğrulama |
|---|---|---|---|
| [ahmedhulusi.org SSS](https://www.ahmedhulusi.org/tr/sikca-sorulan-sorular) | Dua, zikir, Kur'an Çözümü | Kaynak gösterip aslına sadık paylaşıma izin var görünüyor; satış ifadeleri çelişkili; Kur'an Çözümü telif kapsamında, satılamaz deniyor | Arama özeti; yazılı izin önerilir |
| [Tanzil](https://tanzil.net/docs) | Arapça Kur'an metni | CC BY 3.0; değiştirilmeden, kaynak ve bağlantıyla | Arama özeti |
| [Diyanet AwqatSalah](https://awqatsalah.diyanet.gov.tr/index.html) | Vakit API | Hesapla giriş; servis+parametre başına 10 erişim (ilk 15 gün 100), yıllık aralık: konum başına ayda 10. Önbellek/yeniden dağıtım şartı bulunamadı | Arama özeti; kaynaklar arası çelişki var |
| [adhan](https://github.com/batoulapps/adhan-js) 4.4.6 | Vakit/kıble hesabı | MIT. Türkiye yöntemi kendi belgesinde "yaklaşık" | Doğrudan |
| [quran-meta](https://github.com/quran-center/quran-meta) 7.1.0 | Cüz/sure bilgisi | MIT; içerik doğruluğu denetlenmedi | Lisans npm'den |
| [fawazahmed0 hadith-api](https://github.com/fawazahmed0/hadith-api) | Hadis | Depo "kamu malı" diyor; bu, çevirilerin hak sahibinin izni anlamına gelmez | Yalnızca lisans dosyası |
| Diyanet Hadislerle İslam | Hadis | Kullanım izni/API bulunamadı; Diyanet'e sorulmalı | Bulunamadı |

## Uygulamadaki mevcut içerik
251 madde, "Ahmed Hulûsi, Dua ve Zikir" kaynaklı olarak işaretli. Madde bazında kitap sayfası yok, Arapça metin yok; metinler kitapla karşılaştırılmadı.
Madde kayıtları: `src/content/sources.json`. Âyet numaraları 2026-12-21'de [quran-json](https://www.npmjs.com/package/quran-json) 3.1.2 (CC BY 4.0) okunuş verisiyle karşılaştırıldı: 77 aralık uyuştu. Bu, ünsüz benzerliğine dayalı otomatik bir denetimdir; harekeleri ve anlamı doğrulamaz. Veri uygulamaya eklenmedi.
## Kayıt alanları (yeni içerik)
kaynak adı, bağlantı, alındığı tarih, tür, telif/kullanım durumu, doğrulayan
