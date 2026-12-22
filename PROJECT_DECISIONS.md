# Kararlar
## Bekleyen
- K4 Hadis kaynağı: HadeethEnc (kullanıcı onayı, 2026-12-21). Yalnızca hadis metni alınır, açıklamalar alınmaz; Ahmed Hulûsi içeriğinden ayrı tutulur.
- K5 Diyanet API başvurusunu kim yapacak? Onay gelene kadar "yaklaşık hesap" etiketiyle adhan (kullanıcı onayı, 2026-12-21).
- K6 Bildirim yolu: şimdilik takvim dosyası (kullanıcı onayı, 2026-12-21). Sunucu yok, bildirim izni istenmez. Mağaza uygulaması (Capacitor) kararı yayın aşamasında.
## Alınan
- 2026-12-21 K3: kullanıcı metnin ahmedhulusi.org'dan alınmasını istedi. "Kur'ân-ı Kerîm Çözümü" e-kitabının telif sayfası yayınlamaya izin veriyor; şartlar: parasız ve karşılıksız, aslına tümüyle sadık, kaynak belirtilerek. SONUÇ: bu metin uygulamada kaldıkça uygulama ücretli olamaz, metin değiştirilemez.
- 2026-12-21 Teknik: Kur'an metninde site esas; sitede eksik ya da kod kalıntılı 7 âyet (2:34, 3:155, 5:76, 7:75, 11:73, 22:24, 65:12) bütün hâlinde kitaptan. Âyet içinde iki sürüm karıştırılmaz. Besmele satırı kitaptaki gibi (Tevbe'de yok).
- 2026-12-21 Teknik: hatim yalnızca kullanıcının işaretiyle ilerler; kaydırmak "okundu" saymaz, yalnızca kalınan yeri saklar.
- 2026-12-21 K1: TypeScript + Vite, çatısız. Eski kod JavaScript modülü olarak kalır, dokunuldukça taşınır.
- 2026-12-21 K2: Alt menü Ana Sayfa, Zikir, Kur'an, Namaz, Daha Fazla.
- 2026-12-21 Kullanıcı: onaysız commit/push yok; aşamalar tek tek onaylanır; proje sıfırdan yazılmaz.
- 2026-12-21 K7 (kullanıcı): serbest sayaç istatistik, seri ve günlük hedefe dahil. Uygulama: −1 istatistikten de düşer; sayacı sıfırlamak geçmişi silmez.
- 2026-12-21 Teknik: 5 dakikadan kısa aralıklı dokunuşlar tek geçmiş satırıdır. Bugünün kaydı localStorage'da kalır (ani kapanmada kaybolmasın), gün dönünce IndexedDB'ye taşınır.
- 2026-12-21 Teknik: hedef oranı şu anki hedefe göre, ilk kayıttan itibaren en çok son 30 gün için hesaplanır; geçmişteki hedefler saklanmadığı ekranda belirtilir.
- 2026-12-21 Aşama 4 sınırı (kullanıcı): Ahmed Hulûsi metinleri için yazılı izin gelene kadar yeni metin eklenmez; mevcut maddelere kaynak alanı eklenir, doğrulanmayanlar işaretlenir.
- 2026-12-21 Teknik: bir madde vakit bölümüne ancak notunda o vakit geçiyorsa girer; dayanağı olmayan bölüm (şifa) açılmaz.
- 2026-12-22 Kullanıcı: "Devam et bana sormadan". Aşamalar ve geliştirme dalına commit/push için onay sorulmaz. `main`'e birleştirme ve yayın için onay kuralı sürer.
- 2026-12-22 Teknik: ibadet işaretleri (`S.ib`) hesap eşitlemesinden çıkarılır; takip "kaçırılan" ya da seri hesaplamaz.
- 2026-12-22 Teknik: içerik güvenlik ilkesi derlemede eklenir (`vite.config.js`). Uygulama başka bir ortama gömülecekse (ör. Claude içindeki hesap kaydı) ilke yeniden değerlendirilmeli.
- 2026-12-22 Kullanıcı: yayın hadissiz sürecek. Kod ve veri depoda duruyor, yayın çıktısına girmiyor; hadis testleri ayrı `test-hadis` derlemesinde çalışır.
- 2026-12-22 Ders: Pages kaynağı "Deploy from a branch" iken `main`e birleştirme siteyi derlenmemiş dosyalarla yayınladı ve site ~10 dakika açılmadı. Kaynak artık GitHub Actions; yayın yalnızca Yayınla akışıyla yapılır.
- 2026-12-22 Teknik: Şifa ekranı kütüphane maddesi değil, Kur'an metninden âyet listesidir. Ölçüt: okunuşunda "şifa/yeşfî" geçen âyetlerin tamamı + 21:83-84. Okuma sayısı ve hastalık adı yazılmaz.
- 2026-12-22 Kullanıcı: kişiye özel giriş ve yönetici paneli istiyor. Seçimleri: internet hesabı (Supabase), herkes kayıt olabilir, panelde kişilerin zikir sayıları (yalnızca onay verenlerin).
- 2026-12-22 Teknik: iki ayrı onay var (hesapta saklama, sayıları yöneticiyle paylaşma); geri alınınca veri silinir. Yönetici kayıt içeriğini göremez. İbadet işaretleri (`ib`) hesaba gönderilmez. Kurallar istemcide değil veritabanında uygulanır.
- 2026-12-22 Kullanıcı: hesaplar ve yönetici paneli için "Şimdilik dursun para harcamayalım". Kullanıcı yeniden istemeden devam edilmez; ücretli hizmet açılmaz.
- 2026-12-22 Kullanıcı üç geliştirme seçti: akıllı hızlı erişim, Kur'an kişisel okuma defteri, çoklu yer imi. Teknik: kısayol sırası saat ve açılış sayılarından cihazda hesaplanır (`S.hizN`); notlar (`S.kNot`) hesaba gönderilmez, sûrede "Benim notum" başlığıyla kitap metninden ayrılır, paylaşılan âyet metnine girmez.
