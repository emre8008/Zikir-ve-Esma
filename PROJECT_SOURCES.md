# Kaynaklar
Son bakış: 2026-12-21. "Arama özeti" = asıl sayfa bu ortamdan açılamadı; uygulamaya girmeden önce sayfadan doğrulanmalı.

| Kaynak | Tür | Kullanım durumu | Doğrulama |
|---|---|---|---|
| [ahmedhulusi.org Kur'an](https://www.ahmedhulusi.org/tr/kuran) ve "Kur'ân-ı Kerîm Çözümü (Sûrelerin Nüzûl Sırasına Göre)" e-kitabı, 2020 | Kur'an okunuşu ve anlamı | Kitap: yalnızca hayır amacıyla, parasız dağıtmak isteyenlere aslına sadık kalmak ve kaynak belirtmek şartıyla "baskı, çoğaltma, yayınlama ve tercüme" izni | Doğrudan (telif sayfası, 2026-12-21) |
| [ahmedhulusi.org telif notu ve SSS](https://www.ahmedhulusi.org/tr/sikca-sorulan-sorular) | Dua ve Zikir, diğer kitaplar | Yazar ve kaynak adresi belirtilerek indirilebilir, çoğaltılabilir, paylaşılabilir; yazılı izinsiz satılamaz | Doğrudan (2026-12-21) |
| [Tanzil](https://tanzil.net/docs) | Arapça Kur'an metni | CC BY 3.0; değiştirilmeden, kaynak ve bağlantıyla | Arama özeti |
| [Diyanet AwqatSalah](https://awqatsalah.diyanet.gov.tr/index.html) | Vakit API | Hesapla giriş; servis+parametre başına 10 erişim (ilk 15 gün 100), yıllık aralık: konum başına ayda 10. Önbellek/yeniden dağıtım şartı bulunamadı | Arama özeti; kaynaklar arası çelişki var |
| [adhan](https://github.com/batoulapps/adhan-js) 4.4.6 | Vakit/kıble hesabı | MIT. Türkiye yöntemi kendi belgesinde "yaklaşık" | Doğrudan |
| [quran-meta](https://github.com/quran-center/quran-meta) 7.1.0 | Cüz/sure bilgisi | MIT; içerik doğruluğu denetlenmedi | Lisans npm'den |
| [fawazahmed0 hadith-api](https://github.com/fawazahmed0/hadith-api) | Hadis | Depo "kamu malı" diyor; bu, çevirilerin hak sahibinin izni anlamına gelmez | Yalnızca lisans dosyası |
| [HadeethEnc](https://hadeethenc.com/tr/home) Türkçe v1.71.0 (2026-09-20), 2150 hadis | Hadis metni | Yeniden yayınlanabilir: içerik değiştirilemez/eklenemez/çıkarılamaz; kaynak (HadeethEnc.com) ve sürüm yazılır; hatalar siteye bildirilir; son sürüme güncellenir; uygunsuz reklam olmaz. Seçme yapmanın "çıkarma" sayılıp sayılmadığı yazmıyor | Doğrudan (ana sayfa, 2026-12-21) |
| Diyanet Hadislerle İslam | Hadis | Kullanım izni/API bulunamadı; Diyanet'e sorulmalı | Bulunamadı |

Tanzil metin şartları, `@muslims-community/quran` 1.1.0 paketinin lisans notunda aktarıldığı biçimiyle: CC BY 3.0; metin değiştirilemez; kaynak ve tanzil.net bağlantısı gösterilir; telif notu metinle birlikte bulunur. İkinci elden bilgidir, resmî sayfadan doğrulanmadı.

## Uygulamadaki mevcut içerik
### Kur'an (`src/content/kuran.json`)
114 sûre, 6236 âyet: Latin harfli okunuş ve anlam. Arapça yazı YOK (site ve e-kitapta bulunamadı). `tools/kuran-hazirla.cjs` ile üretildi. Denetimler: âyet sayıları Kûfe sayımıyla aynı; site ile e-kitap 6171 âyette harf harf aynı, 65'inde küçük fark var; âyet numaraları quran-json okunuşuyla karşılaştırıldı (tek işaret 82:18, 82:17 ile neredeyse aynı metin olduğu için). Kalan küçük dizgi farkları siteye göre bırakıldı. Bu denetim, okunuşun kelime kelime doğruluğunu kanıtlamaz.
### Dua ve zikir
251 madde, "Ahmed Hulûsi, Dua ve Zikir" kaynaklı olarak işaretli. Madde bazında kitap sayfası yok, Arapça metin yok.
Karşılaştırma (2026-12-21, `dua-ve-zikir.epub` ve site bölümleri; noktalama, büyük/küçük harf ve şapka farkı sayılmadan): okunuş/metin 245/251, anlam 235/251 aynı. a1, a6, a7, a11 kitaptaki yazıma çevrildi (kitapta olmayan "Âmin" Fâtiha'dan çıktı). Küçük harf farkı: s6, i4. Kalanlar uygulamanın kendi özet ya da başlık satırları (t7, y1, z19, z21) ve notlarında "kelime karşılığıdır" denen anlamlar. Önerilen 91 sayının dayanağı kitapta bulundu. Notların cümleleri tek tek karşılaştırılmadı; yalnızca içlerindeki 84 sayı tarandı.
Madde kayıtları: `src/content/sources.json`. Âyet numaraları 2026-12-21'de [quran-json](https://www.npmjs.com/package/quran-json) 3.1.2 (CC BY 4.0) okunuş verisiyle karşılaştırıldı: 77 aralık uyuştu. Bu, ünsüz benzerliğine dayalı otomatik bir denetimdir; harekeleri ve anlamı doğrulamaz. Veri uygulamaya eklenmedi.
### Rivayetler
2026-12-21: 36 maddenin rivayeti Kütüb-i Sitte ve Muvatta'nın Arapça metninde (fawazahmed0/hadith-api, yalnızca denetim için; metin uygulamaya eklenmedi) ayırt edici ifadeyle arandı, bulunan hadisler kitabın anlatımıyla okunarak karşılaştırıldı. Denetim: `tools/hadis-denetimi.cjs`. Numaralar bu veri kümesinin sıralamasıdır; Müslim'de Abdülbâkî numarası. Basılı nüshayla karşılaştırılmadı. "Zayıf sayan âlimler vardır" notları aynı kümedeki değerlendirmelere (Elbânî, Ahmed Şâkir, Zübeyr Ali Zey vb.) dayanır.
Mişkât, Dârimî ve Riyâzü's-Sâlihîn (AhmedBaset/hadith-json) ek olarak tarandı; Ahmed b. Hanbel'in Müsned'i o kümede eksik. Taberânî, Hâkim ve Beyhakî'nin eserlerine bakılamadı.
### Hadisler (`src/content/hadis.json`)
HadeethEnc Türkçe 1.71.0 içinden, metni değiştirilmeden 98 sahih hadis; açıklama ve faydalar alınmadı. Seçki Türkçe metin Arapçasıyla okunarak yapıldı. Üretim: `tools/hadis-hazirla.cjs`. Numara, hadisin Arapça sözündeki bütün üçlü kelime dizileri o numaradaki metinde geçiyorsa yazılır; Müslim'de Abdülbâkî numarası. Basılı nüshayla karşılaştırılmadı. Seçki yapmanın şartlara uygunluğu siteye sorulmadan yayınlanmamalı.
### HadeethEnc incelemesi (2026-12-21)
Türkçe CSV'de eser adı ve sıhhat derecesi var, hadis numarası yok. Sitede bakılan 40 hadisin 21'inde numara vardı; karşılaştırılabilen 20'sinden 17'si Arapça metinle uyuştu, bu yüzden site numarası denetimsiz alınmamalı. Arapça metin eşleştirmesiyle (üçlü kelime, en az %80) 1536 hadise Kütüb-i Sitte/Muvatta'da aday bulundu; aday numaralar tek tek doğrulanmadı.
## Kayıt alanları (yeni içerik)
kaynak adı, bağlantı, alındığı tarih, tür, telif/kullanım durumu, doğrulayan
