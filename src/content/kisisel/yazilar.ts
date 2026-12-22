/** Düşünce yazıları. Metinler uygulamaya özgüdür; bilimsel bilgi geçen yerlerde `kaynak` vardır. */
export interface Yazi {
  id: string;
  im: string;
  ad: string;
  metin: string[];
  ornek: string;
  /** farklı bir bakış açısı */
  bakis: string;
  soru: string[];
  oneri: string;
  kaynak?: string[];
  /** ilgili Kendini Tanı konusu */
  konu?: string;
}
export const YAZILAR: Yazi[] = [
  {
    id: "ofke",
    im: "🔥",
    ad: "İnsan neden öfkelenir?",
    metin: [
      "Öfke çoğu zaman üç kapıdan girer: bir engel çıktığında, bir haksızlık gördüğümüzde ya da değerimizin küçümsendiğini sandığımızda. Hepsinde ortak olan, “böyle olmamalıydı” duygusudur.",
      "Bu yüzden aynı olay birini çileden çıkarırken diğerini etkilemez. Öfkeyi olay başlatır, ama büyüklüğünü çoğu zaman bizim ona verdiğimiz anlam belirler.",
      "Yaygın inanış, öfkeyi dışarı vurmanın onu boşalttığıdır. Bir deneyde bunun tersi görüldü: kızdığı kişiyi düşünerek kum torbasına vuranlar en öfkeli ve en saldırgan grup oldu. Dikkatini başka yere verenler ve hiçbir şey yapmayanlar daha sakindi.",
    ],
    ornek:
      "Randevuya yarım saat geç kalan arkadaşına kızgınsın. “Trafiğe kaldı” dersen canın sıkılır; “bana saygısı yok” dersen öfkelenirsin. Bekleme süresi aynı.",
    bakis:
      "Öfke her zaman susturulacak bir ses değildir. Haksızlığa hiç öfkelenmeyen biri belki huzurlu değil, vazgeçmiştir. Önemli olan öfkenin neyi koruduğunu görmek ve ona uygun bir yol bulmaktır.",
    soru: [
      "Beni en sık öfkelendiren şey hangi kapıdan giriyor: engel, haksızlık, küçümsenme?",
      "Son öfkemde olaya hangi anlamı verdim? Başka bir anlam mümkün müydü?",
      "Öfkem neyi korumaya çalışıyordu?",
    ],
    oneri: "Bugün gerildiğin bir anda cevap vermeden önce kısa bir yürüyüş yap ya da bir bardak su iç. Sonra konuş.",
    kaynak: ["bushman"],
    konu: "ofke",
  },
  {
    id: "erteleme",
    im: "⏳",
    ad: "İnsan neden sürekli erteler?",
    metin: [
      "Ertelediğimiz işe bakınca çoğu zaman zor değil, tatsız olduğunu görürüz: sıkıcı, belirsiz ya da başarısız olma ihtimali taşıyan bir iş.",
      "Ertelemeyi inceleyen iki araştırmacı bunu bir zaman sorunu değil, duygu düzenleme sorunu olarak açıklıyor: Şu anki rahatsızlıktan kurtulmayı, uzun vadeli amacın önüne koyuyoruz. Faturayı da gelecekteki kendimize gönderiyoruz.",
      "Bu yüzden “daha disiplinli ol” öğüdü tek başına pek işe yaramaz. İşin yarattığı duyguyu küçültmek daha etkilidir: işi parçalamak, belirsizliği gidermek, kusursuz olma şartını kaldırmak.",
    ],
    ornek:
      "“Evi toplayacağım” dediğinde günlerce başlayamıyorsun. “Yalnızca şu masanın üstü” dediğinde on dakika sonra mutfaktasın.",
    bakis:
      "Her erteleme zararlı değildir. Bazen beklemek kararı olgunlaştırır. Ayırt etmenin yolu şu: Beklerken aklın açılıyor mu, yoksa ağırlaşıyor mu?",
    soru: [
      "Ertelediğim işin bende uyandırdığı duygu ne?",
      "Hangi parçası belirsiz? Onu netleştirmek için kime ne sormalıyım?",
      "Bu işi “kötü de olsa bitmiş” hâlde görmek beni rahatsız eder mi, neden?",
    ],
    oneri: "En çok ertelediğin işin ilk iki dakikasını şimdi yap: dosyayı aç, başlığı yaz, numarayı çevir.",
    kaynak: ["sirois"],
    konu: "erteleme",
  },
  {
    id: "ozguven",
    im: "🌱",
    ad: "Gerçek özgüven nedir?",
    metin: [
      "Özgüveni çoğu zaman yüksek sesle, hızlı kararla ve kusursuz duruşla karıştırırız. Oysa bunlar bazen özgüvenin değil, onun eksikliğini örtme çabasının işaretidir.",
      "Gerçek özgüven sessizdir. “Bilmiyorum” diyebilir, yardım isteyebilir, haksız olduğunda dönebilir; çünkü değerini her seferinde yeniden kanıtlamak zorunda hissetmez.",
      "Nasıl gelişir? Daha çok övülerek değil, kendine verdiğin küçük sözleri tutarak. Her tutulan söz, “bana güvenilebilir” cümlesinin bir delilidir ve bu delili en yakından gören kişi sensin.",
    ],
    ornek:
      "İki kişi iş görüşmesinde aynı soruyu bilemiyor. Biri konuyu dolandırıyor, diğeri “bunu bilmiyorum, ama şöyle öğrenirdim” diyor. Hangisi daha güvenli duruyor?",
    bakis:
      "Özgüven her alanda aynı olmaz. Mutfakta rahat olan biri kürsüde titreyebilir. “Özgüvensizim” demek yerine “şu konuda henüz tecrübem az” demek daha doğru ve daha adil olabilir.",
    soru: [
      "Kendimi kanıtlamaya en çok kimin yanında ihtiyaç duyuyorum?",
      "Hangi konuda “bilmiyorum” demek bana zor geliyor?",
      "Bu hafta kendime verip tutabileceğim küçük söz ne?",
    ],
    oneri: "Kendine bugün tutabileceğin çok küçük bir söz ver ve akşam tuttuğunu yaz.",
    konu: "ozguven",
  },
  {
    id: "onay",
    im: "👀",
    ad: "İnsan neden başkalarının onayına ihtiyaç duyar?",
    metin: [
      "Onay istemek bir zayıflık değildir. Geniş bir araştırma derlemesi, ait olma ihtiyacını insanın en temel ve en yaygın ihtiyaçlarından biri olarak tanımlar. Yalnız kalmak istemeyiz; “içimizden biri” sayılmak isteriz.",
      "Sorun ihtiyacın kendisi değil, ölçüsüdür. Kararlarını yalnızca beğenilmek için vermeye başladığında kendi sesini duymaz olursun. Herkesin onayladığı ama sana ait olmayan bir hayat kurulabilir.",
      "Onay arayışı çoğu zaman eski bir yerden gelir: yalnızca başarılı olunca sevildiğini hisseden çocuk, büyüyünce de her başarıdan sonra etrafına bakar.",
    ],
    ornek:
      "Bir fotoğraf paylaştın ve on dakikada bir beğenilere bakıyorsun. Aradığın sayı değil; “ben önemliyim” cevabı.",
    bakis:
      "Hiç kimsenin düşüncesini umursamamak da özgürlük değildir. Güvendiğin birkaç kişinin görüşü seni düzeltir. Soru “onay istiyor muyum” değil, “kimin görüşü, hangi konuda önemli olmalı” sorusudur.",
    soru: [
      "Kimin hayal kırıklığından en çok korkuyorum?",
      "Beğenilmeyeceğini bilsem yine de yapacağım şey ne?",
      "“Hayır” diyemediğim son istekte neyi kaybetmekten çekindim?",
    ],
    oneri: "Bugün küçük bir konuda, kimseye sormadan kendi tercihini yap ve nasıl hissettirdiğine bak.",
    kaynak: ["baumeister"],
    konu: "ozguven",
  },
  {
    id: "aliskanlik",
    im: "🔁",
    ad: "Alışkanlıklar nasıl değişir?",
    metin: [
      "Alışkanlığın üç parçası vardır: onu başlatan işaret, yaptığın davranış ve sana sağladığı şey. Yalnızca davranışa yüklenirsen işaret geldiğinde her seferinde irade harcaman gerekir.",
      "“21 günde alışkanlık” sözü araştırmaya dayanmaz. İnsanların günlük hayatında yapılan bir çalışmada bir davranışın kendiliğindenleşmesi ortalama 66 gün sürdü; kişiye ve davranışa göre 18 günden tahminen 254 güne kadar değişti. Güzel haber: arada bir günü kaçırmak süreci belirgin biçimde etkilemedi.",
      "Demek ki iki yanlıştan kurtulabiliriz: “üç haftada olmadıysa bende sorun var” ve “bir gün bozdum, artık bitti”.",
    ],
    ornek:
      "Her akşam yürümek istiyorsun ama unutuyorsun. Ayakkabını kapının önüne koydun ve “çöpü çıkarınca yürüyeceğim” dedin. Çöp zaten her akşam çıkıyordu.",
    bakis:
      "Bazı alışkanlıklar tek başına değiştirilecek kadar hafif değildir. Bağımlılığa dönüşen durumlarda destek almak iradesizlik değil, doğru yöntemdir.",
    soru: [
      "Değiştirmek istediğim alışkanlığı hangi saat, yer ya da duygu başlatıyor?",
      "Bana ne sağlıyor ve bunu başka ne sağlayabilir?",
      "Yeni davranışımı bir dakikaya nasıl indiririm?",
    ],
    oneri: "Yeni alışkanlığını her gün yaptığın bir işin arkasına bağla: “… yaptıktan sonra … yapacağım.”",
    kaynak: ["lally"],
    konu: "aliskanlik",
  },
  {
    id: "hatakabul",
    im: "🛡️",
    ad: "İnsan neden hata yaptığını kabul etmekte zorlanır?",
    metin: [
      "Çünkü çoğumuz hatayı bir olay değil, bir hüküm gibi yaşarız. “Yanlış yaptım” cümlesi içimizde “demek ki iyi biri değilim”e dönüşürse, zihin kendini korumak için gerekçe üretmeye başlar.",
      "Bu gerekçeler yalan söylemek için değil, inanmak için kurulur. Bu yüzden karşımızdakini değil önce kendimizi ikna ederiz.",
      "Bir dizi deneyde, hatasına anlayışla yaklaşması istenen kişiler telafi etmeye ve aynı hatayı yinelememeye daha istekli bulundu. Yani kendine acımasız davranmak seni daha dürüst yapmıyor; bazen yalnızca daha iyi saklanmanı sağlıyor.",
    ],
    ornek:
      "Toplantıda yanlış rakam verdin. “Bana öyle gelmişti, dosya da karışıktı” ile “yanlış söyledim, doğrusu şu” arasındaki fark on saniye. İkincisinde konu orada kapanır.",
    bakis:
      "Bazen kabul etmemekte haklı bir taraf da vardır: hatayı söyleyince cezalandırılan bir ortamda insan saklanmayı öğrenir. Sen başkalarının hatasını duyduğunda nasıl davranıyorsun? Çevrendeki dürüstlük biraz da buna bağlıdır.",
    soru: [
      "Hatam söylendiğinde ilk cümlem genellikle ne oluyor?",
      "Hangi hatam hâlâ yalnızca benim bildiğim bir şey?",
      "Çocukken hata yaptığımda ne olurdu?",
    ],
    oneri: "Bugün küçük bir hatanı açıklama eklemeden söyle: “Yanıldım.” Cümleyi orada bitir.",
    kaynak: ["breines"],
    konu: "hata",
  },
  {
    id: "mutluluk",
    im: "🌤️",
    ad: "Mutluluk ve huzur arasındaki fark nedir?",
    metin: [
      "Mutluluk çoğu zaman bir olaya bağlıdır: güzel bir haber, bir kavuşma, bir başarı. Gelir, parlar ve azalır. Azalması bir kusur değildir; insan yeniye alışır.",
      "Huzur ise bir olaydan çok bir zemindir. Üzgünken de huzurlu olabilirsin: canın yanar ama kendinle kavgalı değilsindir.",
      "Mutluluğu kovalamak insanı hep bir sonraki şeye iter. Huzur genellikle eklemekle değil, eksiltmekle gelir: bir yalanı, bir kini, bitmeyen bir kıyası bırakmakla.",
    ],
    ornek:
      "Yeni telefonun ilk hafta heyecanlandırdı, sonra sıradanlaştı. Bir akrabanla barıştığın akşam ise büyük bir sevinç yaşamadın; ama o gece rahat uyudun.",
    bakis:
      "İkisini karşı karşıya koymak şart değil. Küçük sevinçler de hayatın hakkıdır; huzur arayışı onları küçümsemeye dönüşürse insan kuruyabilir.",
    soru: [
      "Bugün istediğim şey mutluluk mu, huzur mu?",
      "Huzurumu kaçıran, bırakabileceğim şey ne?",
      "Son zamanlarda hangi küçük sevinci hızla geçtim?",
    ],
    oneri: "Bu akşam on dakika hiçbir şey eklemeden otur: ekran yok, ses yok. Aklına ilk gelen konuyu yaz.",
    konu: "huzur",
  },
  {
    id: "tanimak",
    im: "🪞",
    ad: "İnsan kendisini nasıl daha iyi tanır?",
    metin: [
      "Kendini tanımanın yolu yalnızca düşünmekten geçmez; düşünürken kolayca hoşumuza giden hikâyeye kayarız. Üç kaynak birlikte daha dürüst bir resim verir: ne hissettiğin, ne yaptığın ve başkalarının sende ne gördüğü.",
      "Yazmak bu yüzden işe yarar. Aklındaki düşünce sürekli biçim değiştirir; kâğıttaki ise orada durur. Bir ay sonra dönüp baktığında, o gün göremediğin tekrarları görürsün.",
      "En öğretici anlar, kendine şaşırdığın anlardır: “Bunu neden söyledim?”, “Buna neden bu kadar üzüldüm?” Şaşkınlık, bildiğini sandığın kişi ile gerçekte olan arasındaki aralıktır.",
    ],
    ornek:
      "Defterinde üç hafta üst üste “pazar akşamları keyfim kaçıyor” yazdığını gördün. Tek tek bakınca rastlantıydı; birlikte bakınca işinle ilgili bir şey söylüyordu.",
    bakis:
      "Kendini fazla incelemek de insanı yorabilir ve olduğu yerde döndürebilir. Bazen kendini en iyi, birine yardım ederken ya da yeni bir işe girişirken tanırsın.",
    soru: [
      "Son günlerde kendime ne zaman şaşırdım?",
      "Hangi konuda kendimi kandırıyorum?",
      "Yazdıklarımda tekrar eden şey ne?",
    ],
    oneri: "Bir hafta boyunca her akşam tek cümle yaz. Haftanın sonunda yedisini arka arkaya oku.",
    konu: "tanima",
  },
  {
    id: "sabir",
    im: "⛰️",
    ad: "Sabır nasıl geliştirilir?",
    metin: [
      "Sabrı doğuştan gelen bir huy gibi düşünürüz: “Ben sabırsızım.” Oysa aynı kişi balık tutarken saatlerce bekler, sırada iki dakikaya dayanamaz. Demek ki sabır kişinin değil, durumun içindeki anlamın da işidir.",
      "Sabırsızlığın ilk belirtisi bedendedir: hızlanan nefes, kasılan çene, sallanan ayak. Bunu erken fark etmek, tepkiden önce birkaç saniye kazandırır; sabır çoğu zaman o birkaç saniyedir.",
      "İkinci yol, beklemeye bir anlam vermektir. “Boşa bekliyorum” yerine “şu an ona zaman tanıyorum” dediğinde aynı dakika başka türlü geçer.",
    ],
    ornek:
      "Yaşlı baban aynı hikâyeyi dördüncü kez anlatıyor. Bilgi olarak yeni bir şey yok; ama o, hikâyeyi değil seninle konuşmayı istiyor.",
    bakis:
      "Her şeye sabretmek erdem değildir. Sana ya da bir başkasına zarar veren bir duruma sessiz kalmak sabır değil, bazen korkudur. Sabır, doğru olanı yaparken dayanmaktır.",
    soru: [
      "Hangi durumlarda sabrım bana hiç zor gelmiyor? Orada farklı olan ne?",
      "Sabırsızlığımın ilk belirtisi ne?",
      "Neye sabrediyorum, neye katlanıyorum?",
    ],
    oneri: "Bugün bilerek uzun sıraya gir ya da yavaş yolu seç. Beklerken yalnızca nefesine dikkat et.",
    konu: "sabir",
  },
  {
    id: "anlamak",
    im: "🫂",
    ad: "İnsanları anlamak neden önemlidir?",
    metin: [
      "Birini anlamadan verdiğimiz hüküm, çoğu zaman onun hakkında değil bizim hakkımızda bilgi verir: neden korktuğumuz, neyi önemsediğimiz.",
      "“Kendini onun yerine koy” iyi bir öğüttür ama yeterli değildir. Bir dizi deneyde insanlar karşısındakinin bakışını hayal ettiğinde daha isabetli olmadı; isabeti artıran, ona sorup dinlemekti.",
      "Anlaşılan insan yumuşar. Haklı bulunmak zorunda değildir; “seni duydum” demek bile kavganın yönünü değiştirebilir.",
    ],
    ornek: "Komşun selam vermedi. “Kibirli” dedin. İki hafta sonra eşinin hastanede olduğunu öğrendin.",
    bakis:
      "Anlamak onaylamak değildir. Birinin neden kırıcı davrandığını anlayabilir ve yine de “bana böyle davranma” diyebilirsin.",
    soru: [
      "Kimin hakkında, sormadan karar verdim?",
      "En son ne zaman birini cevap vermek için değil, anlamak için dinledim?",
      "Benim hakkımda en çok hangi şey yanlış anlaşılıyor?",
    ],
    oneri: "Bugün bir kişiye “bu senin için nasıldı?” diye sor ve sözünü kesmeden dinle.",
    kaynak: ["eyal"],
    konu: "empati",
  },
  {
    id: "karar",
    im: "🛤️",
    ad: "Karar verirken nelere dikkat etmeliyiz?",
    metin: [
      "Önce kararın türüne bak: Geri dönülebilir mi? Dönülebilen kararda denemek, düşünmekten daha öğreticidir. Dönülemeyende yavaşlamak gerekir.",
      "Sonra hâline bak. Aç, uykusuz, kızgın ya da çok heyecanlıyken verdiğin karar, o hâlin kararıdır. Bir gece beklemek çoğu zaman bedavadır.",
      "Plan yaparken de iyimserliğimizi hesaba katmak gerekir. Bir çalışmada öğrencilerin çoğu tezini tahmin ettiğinden epey geç bitirdi. “Bu sefer farklı” demeden önce “geçen seferler nasıl oldu” diye sormak iyi bir düzeltmedir.",
      "Son olarak neyden vazgeçtiğini açıkça söyle. Bedelini görmediğin karar, sonradan pişmanlık olarak geri gelir.",
    ],
    ornek:
      "Yeni işin maaşı yüksek, yolu iki saat. Tabloda maaş var, ama “çocuğumla akşam yemeği” satırı yok. Eksik satır, kararın kendisi olabilir.",
    bakis:
      "Bazı kararlar hesapla değil, kim olmak istediğinle verilir. Dürüst davranmanın kârını hesaplamaya başladığında, belki de soru değişmiştir.",
    soru: ["Bu karar geri dönülebilir mi?", "Tabloma yazmadığım satır ne?", "Hangi hâldeyken bu kararı veriyorum?"],
    oneri: "Önündeki kararın karşısına yalnızca şunu yaz: “Bunu seçersem … için yerim kalmaz.”",
    kaynak: ["buehler"],
    konu: "karar",
  },
];
