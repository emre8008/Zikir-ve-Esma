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
`gunun-ayeti.json`: bu dosyadan harfi harfine alınan 37 âyet. Seçim bu projenindir, kitabın değil; metnin aynılığını test denetler.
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

### Vakitler, yerler ve kıble (2026-12-21)
- Hesap: `adhan` 4.4.6 (MIT), `Turkey` yöntemi; Diyanet yönteminin yaklaşığı.
- Karşılaştırma: namazvakitleri.diyanet.gov.tr, 7 il (İstanbul, Ankara, İzmir, Antalya, Diyarbakır, Erzurum, Trabzon), 22.12.2026–31.12.2027, 15.750 vakit: en büyük fark 2 dakika. Takvim verisi uygulamaya konmadı; testte 12 günlük örnek var. Araç: `tools/vakit-denetimi.mjs`. İlçeler ve yurt dışı karşılaştırılmadı.
- Yer koordinatları: GeoNames (CC BY 4.0), npm `cities.json` 1.1.67; `tools/yer-hazirla.cjs`. 39 ilçede, adı eşleşen yerleşim olmadığı için ilçedeki yerleşimlerin ortancası kullanıldı.
- Kıble: `adhan` (gerçek kuzey). Diyanet sayfasındaki açı pusula (manyetik) açısıdır; WMM2025 sapmasıyla (npm `geomagnetism` 0.2.0, yalnızca katsayı hesabında) fark 4 ilde en çok 1,6°. Canlı pusula sapmaya göre düzeltilir (yalnızca Türkiye).

### Hicrî takvim ve dini günler (2026-12-22)
- Tarayıcının yerleşik Ümmü'l-Kurâ takvimi (`Intl`, `islamic-umalqura`). Diyanet vakit sayfasındaki hicrî tarihlerle 22.12.2026–31.12.2027 arası 375 günün hepsi aynı.
- Diyanet'in dini günler sayfası otomatik erişimi reddetti (403), doğrudan okunamadı. 2027 tarihleri, Diyanet'i kaynak gösteren haber ve takvim sitelerinin arama sonuçlarındaki tarihlerle karşılaştırıldı; aynı çıktı. Sayfaların kendisi açılamadı.
- Kandiller, akşamı kandil olan günle yazılır. 2027 sonrası ekranda "tahminî" yazar. Bazı siteler Mevlid 2027 için 12 Ağustos akşamını yazıyor; hicrî hesap ve kaynakların çoğu 13 Ağustos akşamını veriyor.

### Kendini Tanı ve Düşün (2026-12-22)
- Konu ve düşünce yazıları, 104 soru ve 25 düşünce uygulama için yazıldı; ekranda "Uygulamanın kendi metni" yazar.
- Bilimsel iddialar `src/content/kisisel/kaynaklar.ts` içindeki 10 yayına dayanır: Lally 2010, Sirois ve Pychyl 2013, Bushman 2002, Lieberman 2007, Eyal 2018, Gollwitzer ve Sheeran 2006, Breines ve Chen 2012, Emmons ve McCullough 2003, Baumeister ve Leary 1995, Buehler 1994. Makalelerin tamamı değil, özetleri ve arama sonuçlarındaki bölümleri görüldü. Buehler'in sayıları yalnızca ikincil kaynakta görüldüğü için metin genel tutuldu.
- 11 söz `dusunceler.ts` > `SOZLER`: Yunus Emre (2), Platon Savunma 38a, Hacı Bayram-ı Velî, Epiktetos 5, Mesnevî 3:1259 (hikâye özeti), Laozi 33, Marcus Aurelius 6.6, Seneca (2), Gazâlî Kimyâ-yı Saâdet. Yerleri arama sonuçlarındaki metinlerle doğrulandı; kitap sitelerinin çoğu bu ortamdan açılamadı. Çeviriler uygulamaya aittir (telifli çeviri kopyalanmadı).
- EKLENMEDİ: "İncinsen de incitme" (Hacı Bektaş; Makâlât'ta yeri gösterilemedi) ve "Ya olduğun gibi görün" (Mevlânâ; eserlerinde yeri doğrulanamadı).
- Konulardaki 16 âyet bağlantısı uygulamadaki Kur'an metninden okunarak konuyla karşılaştırıldı.
- Ney kaydı: Freesound 115614 "Segah-Ney.wav" (xserra), CC BY 4.0; sayfadaki lisans bağlantısı 2026-12-23'te denetlendi.

## Gönül Sözleri (`src/content/sozler`, ham hâli `tools/sozler`)
| Metin | Nereden | Söz | İşaret |
|---|---|---|---|
| Attâr, Tezkiretü'l-Evliyâ (27 kişi) | [Ganjoor](https://ganjoor.net) | 169 | Rivayet |
| Ensârî Münâcâtnâme ve Mevâiz, Bâbâ Tâhir | Ganjoor | 51 | Rivayet |
| Mesnevî, Dîvân-ı Kebîr, Gazâlî Kimyâ-yı Saâdet, Sâdî Gülistân 8, Şebüsterî Gülşen-i Râz | Ganjoor | 122 | Eserden |
| Yunus Emre, Eşrefoğlu Rûmî, İbrahim Hakkı Tefvîznâme | [Vikikaynak](https://tr.wikisource.org) | 133 | Eserden |
| Halid-i Bağdâdî, Dîvân | Ganjoor | 12 | Eserden |
| Geylânî'ye nispet edilen Farsça Dîvân ("Muhyî" mahlaslı) | Ganjoor | 10 | Rivayet |
| Niyâzî-i Mısrî, tek ilâhî (sayfa bir güfte sitesini kaynak gösterir) | Vikikaynak | 4 | Eserden |
| Yunus "İlim ilim bilmektir", Hacı Bayram-ı Velî | `dusunceler.ts` için daha önce doğrulananlar | 2 | Eserden |

- 501 sözün asıl metin parçası kaynak metinde harf harf arandı (`tools/sozler/denetle.py`): 501 bulundu, 0 eksik. b6'da eklenen Türkçe dizelerin sırası da kaynakla karşılaştırıldı. Bu denetim parçanın varlığını gösterir; çevirinin doğruluğunu göstermez.
- Farsçadan Türkçeye çeviriler bu projede yapıldı, uzman denetiminden geçmedi. Soru, tefekkür ve adım metinleri de uygulama için yazıldı.
- Vikikaynak metinleri eleştirel baskı değildir; nüsha farkları olabilir. Tefvîznâme sayfasında "kaynaksız" uyarısı var.
- Doğrulanamayan 11 söz: "Gel, gel, ne olursan ol", "Hamdım, piştim, yandım" Ganjoor'daki Mesnevî ve Dîvân aramasında, "Yaradılanı hoş gör" incelenen Yunus şiirlerinde bulunamadı; ötekiler için kaynak bulunamadı. Bu, sözün ona ait olmadığını kanıtlamaz.
