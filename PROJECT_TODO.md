# Yapılacaklar
## KALP 5.0.0
- [x] Kimlik, menü, ana sayfa, Kendini Tanı, Düşün, günlük, değerlendirmeler, seanslar, yedek, testler, belgeler
- [ ] Gerçek telefonda deneme: kurulum, simge, yazma, yedek, takvim hatırlatması
- [x] Kullanıcı onayıyla `main`e birleştirme ve yayın (5.0.0-b2)
- [x] Gönül Sözleri (5.0.0-b6): 503 kaynaklı söz + 11 doğrulanamayan
- [ ] Gerçek telefonda b7: mikrofonla kayıt, ekran kilitliyken sesli zikir, pusula uyarısı, Android simge kısayolları
- [ ] Sesli Kur'an: izinli ve doğrulanmış kayıt (PROJECT_PROGRESS > Aşama 3)
- [ ] Gerçek iPhone'da kendi ney dosyasını seçme ve çalma (yalnızca Chromium'da denendi)
- [ ] Gönül Sözleri: metnine ulaşılamayan kişiler için kaynak: Vefa Sultan, Şems, Hacı Bektaş, Hüdâyî, Yesevî, Konevî (Vikikaynak araması 2026-12-23'te yoğunluk yüzünden tamamlanamadı). Ekleme: `tools/sozler/*.txt` → `denetle.py` → `node tools/sozler/uret.mjs`
- [ ] Farsçadan yapılan çevirilerin bilen birine okutulması
- [ ] Günlük için isteğe bağlı kilit (tarayıcıda gerçek koruma şifreleme ister; şifre unutulursa yazılar açılamaz, önce kullanıcı kararı)
## Aşama 2 (onaylandı)
- [x] Modüller, menü, ana sayfa, tema, panel odağı, simge, testler
- [x] Aşama 12: geçiş denemesi, lisanslar, GitHub Actions dosyaları (GitHub'da henüz çalıştırılmadı)
- [x] Pages kaynağı "GitHub Actions" yapılmalı (README > Yayınlama)
## Aşama 3 (onaylandı)
- [x] Tarih ve saatli zikir kayıtları; dün ve yıl toplamları; hedef oranı; haftalık grafik
- [x] Yedeği dosyadan yükleme; serbest sayaç (K7); günlük program
## Aşama 4
- [x] Her maddeye kaynak kaydı, âyet numarası denetimi, doğrulanmamış rivayet işareti (onaylandı)
- [x] Mevcut maddelerden bölümler: sabah, akşam, namaz sonrası, günlük, cuma, huzur, peygamber duaları (onaylandı)
- [x] Şifa âyetleri ekranı (Kur'an'dan). Kitapta ayrı bir "şifa duası" maddesi yok; kaynak bulunmadan eklenmez
- [x] Metin, anlam ve sayıların kitapla karşılaştırılması; bulunan hata (x8) düzeltildi
- [x] a1, a6, a7, a11 okunuşları kitaptaki yazıma çevrildi
- [x] 36 rivayetin kaynak araştırması: 25 maddede eser ve numara bulundu, 7 madde kitapta hadis olarak geçmiyor, 4 maddenin kaynağı bulunamadı (s4, x6, y3, z29)
- [ ] Bu 4 madde ile t6, a11, x3, y1 notlarındaki kısmî eksikler için Taberânî, Beyhakî gibi eserlere bakılması
- [x] Aşama 6, 2. adım: izinli Türkçe hadis metni kaynağı arandı; aday HadeethEnc (ayrıntı SOURCES)
- [x] Aşama 6, 3. adım: Hadisler ekranı, 98 hadis (HadeethEnc 1.71.0)
- [ ] İzin gelince `vite.config.js` > `HADIS_ACIK = true` (kullanıcı 2026-12-22'de yayını hadissiz sürdürmeyi seçti)
- [ ] Hadis bölümü açılmadan önce: HadeethEnc'e seçki yapma ve açıklamaları almama izni sorulmalı (kullanıcı gönderecek)
- [ ] HadeethEnc'e bildirilecek metin sorunları: 3552, 5732, 6218, 58114, 5953
- [ ] Yeni HadeethEnc sürümü çıktığında `tools/hadis-hazirla.cjs` yeniden çalıştırılmalı
- [ ] Arapça yazılışlar (izinli kaynak gerekir)
## Aşama 5 (onaylandı)
- [x] Okunuş ve anlam: kaynak, izin, 114 sûre / 6236 âyet denetimi
- [x] Sûre listesi (mushaf, nüzûl), arama, okuma ekranı, gece okuma, yazı boyutları
- [x] Kaldığın yer, favori, kopyala/paylaş, hatim, günlük hedef
- [ ] Arapça metin (lisanslı kaynak dosyası gerekir)
- [ ] Cüz görünümü (doğrulanmış cüz sınırları gerekir)
## Kullanıcıda
- [ ] Tanzil "Uthmani" metin dosyası
- [x] Aşama 7: vakit (yaklaşık hesap), yer seçimi, kıble
- [x] Aşama 8: namaz vakitleri takvim hatırlatması (.ics)
- [x] Aşama 9: hicrî tarih ve dini günler
- [x] Aşama 10: ibadet takibi, namaz ayarları, kayıpsız yedek testi
- [x] Aşama 11: güvenlik, performans, erişilebilirlik denetimi
- [ ] Gerçek ekran okuyucuyla (VoiceOver, TalkBack) deneme
- [x] Ana Sayfa'da günün âyeti (`tools/gunun-ayeti-hazirla.cjs`); istatistikte en aktif günler ve Kur'an okuma
- [ ] Dini günlere özel dua: kitapta dayanağı olan madde yok; kaynak bulunmadan eklenmez
- [ ] Dil seçeneği: yalnızca Türkçe
- [ ] Her yıl Diyanet listesi yayımlanınca dini günleri karşılaştırıp `hijri.ts` > `DOGRULANAN_YIL` artırılmalı
- [x] Seçilebilir ve kişisel hatırlatmalar (`reminder-ics.ts`)
- [ ] Takvim dosyasını gerçek iPhone ve Android'de denemek (ana ekrandan açılan uygulamada indirme dahil)
- [ ] Pusulayı gerçek iPhone ve Android'de denemek
- [ ] Manyetik sapma katsayıları (`times.ts` sapma) 2029 sonunda yenilenmeli
- [ ] Yer listesinde olmayan 18 ilçe (kaynakta koordinat yok; il merkezi ya da konum kullanılır)
- [ ] Diyanet API başvurusu

## Aşama 13: hesaplar ve yönetici paneli (BEKLEMEDE: kullanıcı 2026-12-22, "Şimdilik dursun para harcamayalım")
- [x] Veritabanı, erişim kuralları ve sızma denemeleri (`bash tests/sunucu.test.sh`, 32 denetim)
- [ ] Kullanıcı kararı: yurt dışı aktarım (KVKK) ve e-posta hizmeti; Supabase projesinin açılması
- [ ] Giriş, kayıt, onaylar, şifre yenileme, hesap silme ekranları; eşitleme (`cloud.js` yerine)
- [ ] Aynı telefonda hesap değişince kayıtlar karışmamalı; girişsiz kullanım bugünkü gibi sürmeli
- [ ] Yönetici paneli; güvenlik ilkesine (`connect-src`) yalnızca proje adresi eklenir
- [ ] Gizlilik metni ve "hesap gerekmez" ifadelerinin güncellenmesi
