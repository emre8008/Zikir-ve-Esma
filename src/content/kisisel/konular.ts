/** Kendini Tanı konuları. Metinler uygulamaya özgüdür; bilimsel bilgi geçen yerlerde `kaynak` vardır. */
export interface Konu {
  id: string;
  im: string;
  ad: string;
  grup: string;
  /** listede görünen tek satır */
  ozet: string;
  nedir: string[];
  onem: string;
  /** farklı bakış açıları: başlık, metin */
  bakis: [string, string][];
  ornek: string[];
  soru: string[];
  adim: string;
  kaynak?: string[];
  /** ilgili âyet (metni Kur’an bölümünden açılır) */
  ayet?: [number, number];
}
export const KONU_GRUP: [string, string][] = [
  ["ic", "İç dünyan"],
  ["huy", "Karakterin"],
  ["davranis", "Davranış ve alışkanlık"],
  ["insan", "İnsanlarla ilişkin"],
  ["yon", "Yönün ve anlamın"],
];
export const KONULAR: Konu[] = [
  {
    id: "tanima",
    im: "🪞",
    ad: "Kendini tanıma",
    grup: "ic",
    ozet: "Kendinle ilgili bildiklerin ve sandıkların",
    nedir: [
      "Kendini tanımak, “ben böyleyim” diye bir liste çıkarmak değildir. Neyin seni harekete geçirdiğini, neyin susturduğunu, hangi durumda bambaşka biri olduğunu görebilmektir.",
      "Kendimiz hakkında iki tür bilgimiz var: kendimize anlattığımız hikâye ve gerçekte yaptıklarımız. İkisi çoğu zaman örtüşür; örtüşmediği yer ise en çok şey öğreneceğin yerdir.",
    ],
    onem: "Kendini tanımayan kişi, başkalarının beklentisini kendi isteği sanabilir. Yanlış hedefe doğru çok çalışmak da yorucudur; önce neyin sana ait olduğunu ayırmak emeğini yerine koyar.",
    bakis: [
      [
        "İçeriden",
        "Ne hissettiğini ve neden yaptığını yalnızca sen bilebilirsin. Ama insan kendini savunurken de kendini kandırabilir.",
      ],
      [
        "Dışarıdan",
        "Yakınların senin tekrar eden davranışlarını senden önce fark eder. Onların gördüğü her şey doğru olmayabilir, ama bakmaya değer.",
      ],
      ["Zaman içinde", "Kendini tanımak bitmez; beş yıl önceki sen ile bugünkü sen aynı sorulara farklı cevap verir."],
    ],
    ornek: [
      "“Ben sabırlıyım” diyorsun ama evde küçük şeylere hemen sesin yükseliyor. Belki de sabrın, kendini izleniyor hissettiğin yerlerde çalışıyor.",
      "Yoğunluktan şikâyet ediyorsun ama gelen her işe evet diyorsun. Asıl konu iş yükü değil, hayır deyince sevilmemekten çekinmek olabilir.",
    ],
    soru: [
      "Beni iyi tanıyan biri, benim fark etmediğim hangi huyumu söylerdi?",
      "Kimse görmese de yine yapacağım şey ne?",
      "Son bir ayda söylediğimle yaptığım nerede ayrıldı?",
      "Hangi ortamda en çok kendim gibiyim, hangisinde rol yapıyorum?",
    ],
    adim: "Güvendiğin birine tek soru sor: “Sence ben zorlandığımda ne yapıyorum?” Cevabı savunmadan dinle ve buraya yaz.",
    ayet: [51, 21],
  },
  {
    id: "dusunce",
    im: "💭",
    ad: "Düşüncelerini anlama",
    grup: "ic",
    ozet: "Aklından geçen her şey gerçek değildir",
    nedir: [
      "Zihin sürekli yorum üretir. “Mesajıma cevap vermedi” bir olaydır; “beni önemsemiyor” ise ona eklenen yorumdur. İkisi birlikte geldiği için aynı şey sanırız.",
      "Düşünceni anlamak onu bastırmak değil, ona bir adım geriden bakmaktır: “Şu an böyle düşünüyorum” demek, “bu böyledir” demekten farklıdır.",
    ],
    onem: "Çoğu tartışma ve pek çok kaygı olaydan değil, olaya eklenen yorumdan büyür. Yorumu fark ettiğinde tepkini seçmek için yer açılır.",
    bakis: [
      [
        "Düşünce bir haberci",
        "Bazı düşünceler gerçek bir tehlikeyi ya da ihtiyacı haber verir; hepsini “kuruntu” diye atmak da yanlıştır.",
      ],
      [
        "Düşünce bir alışkanlık",
        "Aynı cümle yıllardır dönüyorsa, doğru olduğundan değil, tanıdık olduğundan inandırıcı gelebilir.",
      ],
    ],
    ornek: [
      "Patronun kısa konuştu. İlk düşünce: “Bana kızgın.” Başka olasılıklar: acelesi var, uykusuz, aklı başka yerde. Hangisini bildiğini, hangisini tahmin ettiğini ayır.",
      "Bir işi yanlış yaptın ve “ben hiçbir şeyi beceremem” dedin. Bir olaydan, bütün hayatın hakkında karar çıkardın.",
    ],
    soru: [
      "Bugün beni en çok yoran düşünce neydi? Olay neydi, yorumum neydi?",
      "Bu düşüncenin doğru olduğunu ve olmadığını gösteren ne var?",
      "Aynı şey bir arkadaşımın başına gelse ona ne derdim?",
      "Zihnimde en sık dönen cümle hangisi, ilk ne zaman duydum?",
    ],
    adim: "Bugün canını sıkan bir anı iki satıra böl. Birinci satıra bir kameranın kaydedeceği kadarını, ikincisine senin yorumunu yaz.",
  },
  {
    id: "duygu",
    im: "🌊",
    ad: "Duygularını anlama",
    grup: "ic",
    ozet: "Adını koyduğun duygu daha az sürükler",
    nedir: [
      "Duygular bir şeyin senin için önemli olduğunu haber verir. Öfke çoğu zaman bir sınırı, üzüntü bir kaybı, kaygı bir belirsizliği gösterir.",
      "“Kötüyüm” demek az şey söyler. Kırgın mısın, yorgun mu, mahcup mu, yalnız mı? Kelime netleştikçe neye ihtiyacın olduğu da netleşir.",
    ],
    onem: "Bir beyin görüntüleme çalışmasında, görülen duyguya ad vermek duygusal tepkiyle ilgili bölgedeki etkinliğin azalmasıyla birlikte görüldü. Günlük hayattaki karşılığı basittir: önce adını koy, sonra karar ver.",
    bakis: [
      ["Duyguyu dinlemek", "Rahatsız eden duygu da bilgi taşır; hemen susturursan söylediğini kaçırırsın."],
      [
        "Duyguya uymak zorunda olmamak",
        "Bir duygunun gerçek olması, seni yapmaya ittiği şeyin doğru olduğu anlamına gelmez. Kızgın olabilirsin ve yine de sakin konuşabilirsin.",
      ],
    ],
    ornek: [
      "Eve sinirli geldin ve çocuğun oyuncağına kızdın. Asıl duygu, işte haksızlığa uğradığın hissiydi; oyuncak yalnızca önüne çıkan ilk şeydi.",
      "Bir arkadaşının başarısına sevinemedin ve kendinden utandın. İçindeki kıskançlık belki de “ben de böyle bir şey istiyorum” diyordu.",
    ],
    soru: [
      "Şu an ne hissediyorum? Tek kelimeyle değil, üç kelimeyle.",
      "Bu duygu bedenimde nerede: göğsümde, boğazımda, omuzlarımda mı?",
      "Bu duygu bana neyin önemli olduğunu söylüyor?",
      "Hangi duyguyu göstermekten çekiniyorum, neden?",
    ],
    adim: "Bugün üç kez dur ve “şu an … hissediyorum, çünkü …” cümlesini tamamla.",
    kaynak: ["lieberman"],
  },
  {
    id: "huzur",
    im: "🕊️",
    ad: "İç huzur",
    grup: "ic",
    ozet: "Sorunsuz olmak değil, sorunla da durabilmek",
    nedir: [
      "İç huzur, hayatında hiç dert kalmaması değildir; dert varken de içinde sağlam bir yer bulabilmektir.",
      "Huzursuzluk çoğu zaman iki kaynaktan beslenir: değiştiremeyeceğin şeyle uğraşmak ve değiştirebileceğin şeyi ertelemek.",
    ],
    onem: "Huzuru hep “şu iş bitince” diye ileriye bırakırsan, biten her işin yerine yenisi gelir. Huzur bir sonuç değil, bugün küçük parçalar hâlinde kurulabilen bir hâldir.",
    bakis: [
      ["Denge", "Elinde olanı ve olmayanı ayırmak, gücünü doğru yere verir."],
      [
        "Maneviyat",
        "Birçok insan dua ve zikirle içindeki gürültünün yavaşladığını anlatır; bu, yükü tek başına taşımadığını hatırlamaktır.",
      ],
      [
        "Vicdan",
        "Yarım kalmış bir özür ya da saklanan bir yanlış da huzuru kaçırabilir. O zaman ihtiyaç duyulan şey dinlenmek değil, düzeltmektir.",
      ],
    ],
    ornek: [
      "Trafikte sıkıştın. Öfkelenmek yolu açmıyor; o yirmi dakika zaten geçecek, nasıl geçeceği ise sende.",
      "Tatile gittin ama aklın açık bıraktığın bir konuşmada kaldı. Yer değiştirmek içindeki konuyu kapatmadı.",
    ],
    soru: [
      "Şu an beni huzursuz eden şeyin hangi kısmı benim elimde?",
      "En son ne zaman gerçekten sakindim? Orada ne vardı, ne yoktu?",
      "İçimde kapanmamış hangi konu var?",
      "Hangi gürültüyü kendim açık bırakıyorum?",
    ],
    adim: "Bir kâğıdı ikiye böl: “elimde” ve “elimde değil”. Aklındakileri dağıt; “elimde” sütunundan yalnızca bir tanesini bugün yap.",
    ayet: [13, 28],
  },
  {
    id: "ozguven",
    im: "🌱",
    ad: "Özgüven",
    grup: "ic",
    ozet: "Hata yapsan da kendine yaslanabilmek",
    nedir: [
      "Özgüven, her şeyi yapabileceğine inanmak değildir. “Bilmiyorum ama öğrenebilirim”, “yanılabilirim ve yine de değerim eksilmez” diyebilmektir.",
      "Kibir üstün görünmeye, özgüven ise görünmeye ihtiyaç duymamaya yakındır.",
    ],
    onem: "Kendine güvenmeyen kişi ya hiç denemez ya da herkesten onay bekler. İkisinde de hayatının direksiyonu başkasının elinde kalır.",
    bakis: [
      [
        "Yaptıkça oluşur",
        "Güven çoğu zaman eylemden önce değil sonra gelir. Küçük bir şeyi yaptığını görmek, bin cesaret cümlesinden daha inandırıcıdır.",
      ],
      [
        "Kendine nazik olmakla güçlenir",
        "Bir dizi deneyde, hatasına anlayışla yaklaşan kişiler kendini düzeltmek için daha istekli bulundu. Anlayış gevşeklik demek değildir.",
      ],
    ],
    ornek: [
      "Toplantıda aklına iyi bir fikir geldi, sustun; on dakika sonra bir başkası söyledi. Eksik olan fikir değil, söyleme alışkanlığıydı.",
      "Birinin eleştirisini günlerce taşıdın ama on kişinin teşekkürünü unuttun. Zihnin terazisi tek tarafa ayarlı.",
    ],
    soru: [
      "Kendime en son ne zaman söz verdim ve tuttum?",
      "Kimin onayı olmadan kendimi eksik hissediyorum?",
      "Zor olduğu hâlde başardığım üç şey ne?",
      "Yanılmaktan korkmasam bu hafta neyi denerdim?",
    ],
    adim: "Bugün seni biraz çekindiren küçük bir şey yap: soru sor, fikrini söyle, yardım iste. Sonra ne olduğunu yaz.",
    kaynak: ["breines"],
  },
  {
    id: "sabir",
    im: "⛰️",
    ad: "Sabır",
    grup: "huy",
    ozet: "Beklerken ne yaptığın",
    nedir: [
      "Sabır yalnızca beklemek ya da susmak değildir. Zorlanırken doğru bildiğin şeyi yapmayı sürdürebilmektir.",
      "Haksızlığa ses çıkarmamak sabır sayılmaz; öfkeyle saldırmadan ama vazgeçmeden hakkını aramak sabır ister.",
    ],
    onem: "Değerli şeylerin çoğu yavaş büyür: güven, bilgi, evlat, dostluk. Sabırsızlık bizi hızlı ama yüzeysel olana iter.",
    bakis: [
      [
        "Kaçmak mı, dayanmak mı?",
        "Bazen “sabrediyorum” deriz ama aslında konuşmaktan kaçıyoruzdur. Sabırda bilinçli bir seçim, kaçışta korku vardır.",
      ],
      [
        "Bedenin payı",
        "Aç, uykusuz ve yorgunken sabır azalır. Sorun her zaman karakter değildir; bazen dinlenmek gerekir.",
      ],
    ],
    ornek: [
      "Çocuğun ayakkabısını bağlaması beş dakika sürüyor. Sen yapsan on saniye; ama o beş dakika onun öğrenmesi.",
      "Yeni bir dile başladın, üç hafta sonra bıraktın. Belki dil zor değildi; ilerlemeyi görmeden çalışmaya dayanmak zordu.",
    ],
    soru: [
      "En çabuk nerede sabırsızlanıyorum: evde, işte, sırada, kendimde mi?",
      "Beklerken içimden hangi cümle geçiyor?",
      "Sabır dediğim şey bazen susup biriktirmek mi?",
      "Yavaş ilerleyen ama vazgeçmek istemediğim şey ne?",
    ],
    adim: "Bugün bir kez, söylemek üzere olduğun cümleyi üç nefes beklet. Sonra hâlâ gerekliyse söyle.",
    ayet: [2, 153],
  },
  {
    id: "sukur",
    im: "🌾",
    ad: "Şükür",
    grup: "huy",
    ozet: "Alıştığın için göremediğin şeyler",
    nedir: [
      "Şükür, her şey yolundaymış gibi yapmak değildir. Eksikler varken de elindekini görebilmek ve onun bir emek ya da bir ikram olduğunu fark etmektir.",
      "İnsan sahip olduklarına çabuk alışır. Şükür bu alışmanın üstündeki tozu siler.",
    ],
    onem: "Şükredilecek şeyleri düzenli yazan gruplarla yapılan üç çalışmada, yazanların iyi oluşunda karşılaştırılan gruplara göre artış görüldü; en belirgin fark olumlu duygulardaydı. Bütün ölçülerde aynı sonuç çıkmadı.",
    bakis: [
      [
        "Kıyas değildir",
        "“Senden kötüleri var” demek şükür değil, susturmadır. Acı ile şükür aynı kalpte birlikte durabilir.",
      ],
      [
        "Karşılığı vardır",
        "Şükür söylemekle başlar, davranışla tamamlanır: teşekkür etmek, paylaşmak, elindekini hoyrat kullanmamak.",
      ],
    ],
    ornek: [
      "Sıcak su her sabah geliyor, fark etmiyorsun. Bir gün kesiliyor ve bütün gün bundan konuşuyorsun.",
      "Annen her hafta arıyor, bazen sıkılıyorsun. O telefonun bir gün çalmayacağını düşündüğünde aynı ses başka gelir.",
    ],
    soru: [
      "Bugün hiç emek vermeden bana gelen iyi şey neydi?",
      "Hangi kişiye uzun zamandır teşekkür etmedim?",
      "Beş yıl önce isteyip bugün sahip olduğum ne var?",
      "Bir şey elimden gitse en çok hangisini arardım?",
    ],
    adim: "Bu akşam üç şey yaz. Genel yazma: “ailem” yerine “bugün kardeşimin güldürdüğü an”.",
    kaynak: ["emmons"],
    ayet: [14, 7],
  },
  {
    id: "merhamet",
    im: "🤲",
    ad: "Merhamet",
    grup: "huy",
    ozet: "Acıyı görüp yanında durabilmek",
    nedir: [
      "Merhamet acımak değildir. Acıyan kişi yukarıdan bakar; merhamet eden aynı hizaya iner ve “ne yapabilirim” diye sorar.",
      "Merhametin en çok unutulan yönü kendimize dönük olanıdır. Başkasına söylemeyeceğin sözleri kendine söylüyor olabilirsin.",
    ],
    onem: "Merhamet görmeyen insan yanlışını saklar; merhamet gören ise düzeltmeye cesaret bulur. Bu evde de, işte de, insanın kendi içinde de böyledir.",
    bakis: [
      [
        "Sınır koymakla çelişmez",
        "Birine merhamet etmek, sana zarar vermesine izin vermek değildir. “Seni anlıyorum ama buna izin veremem” de merhametli bir cümledir.",
      ],
      [
        "Küçük olabilir",
        "Bir selam, bir bardak su, sözünü kesmeden dinlemek. Büyük iyilikleri beklerken küçükler kaçar.",
      ],
    ],
    ornek: [
      "Kasadaki görevli yavaş ve somurtkan. Belki on saattir ayakta. Sebebini bilmesen de sert konuşmamayı seçebilirsin.",
      "Bir hata yaptın ve gün boyu kendine “aptalsın” dedin. Aynı hatayı en yakın arkadaşın yapsa ne derdin?",
    ],
    soru: [
      "Kendime, sevdiğim birine asla söylemeyeceğim ne söylüyorum?",
      "Kime karşı katıyım ve bunun altında ne var?",
      "Bana en son kim merhamet etti, ne değişti?",
      "Birine yardım ederken onu küçültüyor muyum?",
    ],
    adim: "Bugün bir kişiye, karşılık beklemeden ve kimseye anlatmadan küçük bir kolaylık yap.",
    kaynak: ["breines"],
    ayet: [21, 107],
  },
  {
    id: "vicdan",
    im: "⚖️",
    ad: "Vicdan",
    grup: "huy",
    ozet: "Kimse bilmese de bildiğin şey",
    nedir: [
      "Vicdan, yaptığın şeyle inandığın şey arasındaki mesafeyi haber veren sestir. Kimse görmediğinde de çalışır.",
      "Bu sesi susturmanın en kolay yolu gerekçe bulmaktır: “herkes yapıyor”, “bir kereden bir şey olmaz”, “o da bana yapmıştı”.",
    ],
    onem: "Vicdanı dinlemek insanı kusursuz yapmaz ama dönüşü kolaylaştırır. Uzun süre dinlenmeyen ses kısılır; kısıldığını fark etmek de bir uyanıştır.",
    bakis: [
      [
        "Vicdan ile suçluluk",
        "Vicdan “bu yanlıştı, düzelt” der ve yol gösterir. Yıkıcı suçluluk ise “sen kötüsün” der ve yerinde bıraktırır.",
      ],
      [
        "Yanılabilir de",
        "Vicdan öğrendiklerimizden etkilenir. Bazen çocuklukta öğrenilmiş bir korku vicdan gibi konuşur; o yüzden sesi dinlerken nedenini de sormak gerekir.",
      ],
    ],
    ornek: [
      "Kasiyer fazla para üstü verdi, dışarıda fark ettin. Geri dönmek beş dakika; dönmemenin gerekçesi ise bütün gün aklında.",
      "Bir arkadaşını başkalarının yanında savunmadın. Kimse fark etmedi ama sen fark ettin.",
    ],
    soru: [
      "Aklıma geldikçe içimi burkan şey ne ve düzeltilebilir mi?",
      "En sık hangi gerekçeyle kendimi rahatlatıyorum?",
      "Yaptığım şey herkesçe bilinse yine yapar mıydım?",
      "Bu ses bana yol mu gösteriyor, yoksa beni eziyor mu?",
    ],
    adim: "İçinde kalan küçük bir yanlışı seç ve bugün düzelt: bir özür, geri verilen bir eşya, söylenmemiş bir doğru.",
    ayet: [75, 14],
  },
  {
    id: "deger",
    im: "💎",
    ad: "Değerler ve karakter",
    grup: "huy",
    ozet: "Kolayken değil, zorken ortaya çıkan",
    nedir: [
      "Değer, önemli bulduğunu söylediğin şeydir; karakter ise o değerin bedeli olduğunda ne yaptığındır.",
      "Dürüstlük kimseyi üzmediğinde kolaydır. Cebinden çıkacak parayı ya da duyacağın kızgınlığı göze aldığında senin olur.",
    ],
    onem: "Değerlerini bilmeyen kişi her kararı baştan tartışmak zorunda kalır. Birkaç net değer, pek çok kararı kendiliğinden verir.",
    bakis: [
      [
        "Miras alınanlar",
        "Değerlerinin çoğunu aileden ve çevreden aldın. Hepsi iyi olabilir; ama seçmediğin değer ilk zorlukta düşer.",
      ],
      [
        "Çatışan değerler",
        "Dürüstlük ile nezaket, aile ile iş bazen karşı karşıya gelir. Olgunluk birini silmek değil, hangisinin o an öncelikli olduğunu bilerek seçmektir.",
      ],
    ],
    ornek: [
      "“Ailem her şeyden önemli” diyorsun ama akşam yemeğinde telefonun elinde. Takvimin, değerlerin hakkında sözlerinden fazlasını söyler.",
      "İşini kolaylaştıracak küçük bir yalan var. Söylemediğinde kimse alkışlamadı; ama aynaya bakışın değişti.",
    ],
    soru: [
      "Hayatımda gerçekten neye değer veriyorum? Son haftam bunu gösteriyor mu?",
      "Hangi değerimden, hangi bedel karşısında vazgeçiyorum?",
      "Arkamdan nasıl anılmak isterim?",
      "Bu değeri ben mi seçtim, yoksa bana mı verildi?",
    ],
    adim: "Üç değerini yaz. Yanlarına, bu hafta o değeri gösteren birer somut davranış ekle. Boş kalan varsa başlangıç noktan orasıdır.",
  },
  {
    id: "davranis",
    im: "🔍",
    ad: "Davranışlarını sorgulama",
    grup: "davranis",
    ozet: "Ne yaptım değil, neden yaptım",
    nedir: [
      "Gün içinde yaptıklarımızın çoğunu düşünmeden yaparız. Bu bizi yormaz; ama bazı kalıplar da böyle, fark edilmeden sürer.",
      "Davranışı sorgulamak kendini yargılamak değildir. Meraklı bir gözle bakmaktır: Bundan hemen önce ne oldu? Ben ne yaptım? Bana ne kazandırdı, neye mal oldu?",
    ],
    onem: "Nedenini bilmediğin davranışı değiştirmek için yalnızca irade kullanırsın. Nedenini bildiğinde ise ihtiyacı başka bir yoldan karşılayabilirsin.",
    bakis: [
      [
        "Her davranışın bir işi vardır",
        "Sürekli telefona bakmak can sıkıntısını, abartılı şaka yapmak gerginliği örtebilir. “Bu bana ne sağlıyor?” iyi bir sorudur.",
      ],
      [
        "Niyet ve etki",
        "Niyetin iyi olabilir ama karşındaki etkisini yaşar. “Öyle demek istemedim” doğru olsa bile yeterli olmayabilir.",
      ],
    ],
    ornek: [
      "Eleştirilince hemen şaka yapıyorsun. Ortam gülüyor, konu kapanıyor; ama söyleneni hiç duymamış oluyorsun.",
      "Akşamları buzdolabına gidiyorsun. Aç değilsin; günün ilk sessiz anında ne yapacağını bilemiyorsun.",
    ],
    soru: [
      "Bugün sonradan “keşke” dediğim davranışım neydi? Hemen öncesinde ne vardı?",
      "Bu davranış bana ne sağlıyor?",
      "Aynı ihtiyacı daha az zarar veren hangi yolla karşılayabilirim?",
      "Karşımdaki kişi bu davranışımı nasıl yaşamış olabilir?",
    ],
    adim: "Tek bir davranışını bir gün izle ve her seferinde yalnızca “öncesinde ne oldu” diye not al. Bugün değiştirmeye çalışma.",
    ayet: [59, 18],
  },
  {
    id: "ofke",
    im: "🔥",
    ad: "Öfke kontrolü",
    grup: "davranis",
    ozet: "Öfkeyi yok etmek değil, ona direksiyonu vermemek",
    nedir: [
      "Öfke kötü bir duygu değildir; bir sınırın aşıldığını, bir haksızlığı ya da bir korkuyu haber verir. Sorun öfkelenmek değil, öfkeliyken karar vermektir.",
      "Öfkenin altında çoğu zaman daha kırılgan bir duygu durur: incinmek, utanmak, çaresiz kalmak.",
    ],
    onem: "Bir anlık sözün izi yıllarca kalabilir. Öfkenin ilk dalgasını geçirebilmek, hem haklılığını hem ilişkini korur.",
    bakis: [
      [
        "“İçini dök, rahatla” mı?",
        "Bir deneyde, kızdığı kişiyi düşünerek kum torbasına vuranlar daha az değil, daha öfkeli ve daha saldırgan bulundu. Hiçbir şey yapmadan beklemek bile daha iyi sonuç verdi.",
      ],
      [
        "Bastırmak da çözüm değil",
        "Yutulan öfke gidecek başka yer arar: iğneleyen sözler, küslük, bedende gerginlik. Amaç yok saymak değil, sakinleşip söylemektir.",
      ],
    ],
    ornek: [
      "Eşin “yine mi unuttun” dedi, patladın. Seni yakan söz unutmak değil, “yine” kelimesindeki güvenilmezlik iması olabilir.",
      "Trafikte önüne kırdılar, on dakika söylendin. O kişi çoktan gitti; öfkeyi taşıyan yalnızca sen kaldın.",
    ],
    soru: [
      "Beni en çok ne öfkelendirdi? Altında hangi duygu vardı?",
      "Öfkem yükselirken bedenimde ilk ne değişiyor?",
      "Hangi konu, olduğundan büyük tepki vermeme yol açıyor?",
      "Öfkeliyken söylediğim hangi söz hâlâ aramızda duruyor?",
    ],
    adim: "Kendine bir cümle hazırla: “Şu an kızgınım, yirmi dakika sonra konuşalım.” İlk gerginlikte bunu kullan ve sonra gerçekten dön.",
    kaynak: ["bushman"],
    ayet: [3, 134],
  },
  {
    id: "disiplin",
    im: "🧱",
    ad: "Öz disiplin",
    grup: "davranis",
    ozet: "Canın istemediğinde de sürdürebilmek",
    nedir: [
      "Öz disiplin kendine sert davranmak değildir. İleride isteyeceğin şeyi, şu an istediğinin önüne koyabilmektir.",
      "Disiplinli görünen insanlar her an kendileriyle savaşmaz; çoğu zaman savaşı en baştan gereksiz kılacak bir düzen kurar.",
    ],
    onem: "İstek gelip gider. Yalnızca istekle yürüyen işler, isteğin düştüğü ilk hafta durur.",
    bakis: [
      [
        "Ortamı düzenlemek",
        "Telefon başka odadaysa ona bakmamak için güç harcamazsın. Kolay olan yapılır; yapmak istediğini kolaylaştır.",
      ],
      [
        "Önceden karar vermek",
        "94 çalışmayı birleştiren bir inceleme, “şu olursa şunu yapacağım” biçiminde plan yapmanın hedefe ulaşmaya belirgin biçimde yardım ettiğini buldu.",
      ],
      ["Esneklik", "Bir gün aksadı diye her şeyi bırakmak disiplin değil, kusursuzluk tutkusudur."],
    ],
    ornek: [
      "“Daha çok kitap okuyacağım” yerine: “Akşam çayımı koyunca on sayfa okuyacağım.” İkisinin arasında yalnızca bir “ne zaman” var.",
      "Sabah yürüyüşü için kıyafetini akşamdan hazırladın. Sabahki uykulu sen, akşamki kararlı sene teşekkür etti.",
    ],
    soru: [
      "Kendime verdiğim sözlerden en sık hangisini bozuyorum?",
      "Bozulduğu an ne oluyor: yorgunluk mu, can sıkıntısı mı, yalnızlık mı?",
      "Hangi küçük düzenleme bunu kolaylaştırır?",
      "Gerçekten istediğim bu mu, yoksa istemem gerektiğini mi düşünüyorum?",
    ],
    adim: "Bir cümle yaz: “… olduğunda … yapacağım.” İkinci boşluk iki dakikada bitecek kadar küçük olsun.",
    kaynak: ["gollwitzer"],
  },
  {
    id: "aliskanlik",
    im: "🔁",
    ad: "Alışkanlıklar",
    grup: "davranis",
    ozet: "Düşünmeden yaptıkların seni taşır",
    nedir: [
      "Alışkanlık, belirli bir işaret gelince kendiliğinden başlayan davranıştır: çay içince sigara, yatağa girince telefon, ezanı duyunca abdest.",
      "Bu yüzden alışkanlık değiştirmek yalnızca “yapmayacağım” demek değildir; işareti bulmak ve yerine ne koyacağını bilmektir.",
    ],
    onem: "Tek bir gün pek az şey değiştirir ama her gün yapılan küçük şey yön belirler. Alışkanlıkların, hayatının sen düşünmezken gittiği yerdir.",
    bakis: [
      [
        "Kaç gün sürer?",
        "“21 gün” yaygın bir söylentidir. Gerçek hayatta yapılan bir çalışmada ortalama 66 gün bulundu; kişiden kişiye 18 günden tahminen 254 güne kadar değişti. Bir günü kaçırmak süreci bozmadı.",
      ],
      [
        "Bırakmak yerine değiştirmek",
        "Boş bırakılan yeri eski alışkanlık doldurur. Aynı işarete yeni bir karşılık vermek daha kolaydır.",
      ],
    ],
    ornek: [
      "Diş fırçaladıktan sonra bir dakika günün düşüncesini okuyorsun. Diş fırçalamak zaten vardı; yeni davranış ona tutundu.",
      "Her can sıkıntısında telefona uzanıyorsun. İşaret can sıkıntısı. Masanın üstüne telefon yerine bir kitap koymak küçük ama gerçek bir değişikliktir.",
    ],
    soru: [
      "Hangi alışkanlığım bana iyi geliyor, onu ne başlattı?",
      "Değiştirmek istediğim alışkanlığın işareti ne?",
      "Bu alışkanlık hangi ihtiyacımı karşılıyor?",
      "Yeni davranışı her gün zaten yaptığım hangi işin ardına ekleyebilirim?",
    ],
    adim: "Tek bir alışkanlık seç ve onu her gün yaptığın bir işin hemen arkasına ekle. Bir gün kaçarsa ertesi gün devam et.",
    kaynak: ["lally"],
  },
  {
    id: "erteleme",
    im: "⏳",
    ad: "Erteleme",
    grup: "davranis",
    ozet: "İşten değil, işin duygusundan kaçmak",
    nedir: [
      "Erteleme çoğu zaman tembellik değildir. İş sıkıcı, belirsiz ya da ürkütücü geldiğinde o duygudan kısa süreliğine uzaklaşmaktır.",
      "Rahatlama hemen gelir, bedelini ise yarınki sen öder. Yarınki seni tanımadığın biri gibi gördükçe bu kolaylaşır.",
    ],
    onem: "Ertelenen iş küçülmez; üstüne kaygı eklenir. Üstelik ertelediğin süre dinlenme sayılmaz, çünkü aklın hep o iştedir.",
    bakis: [
      [
        "Duygu meselesi",
        "Araştırmacılar ertelemeyi, uzun vadeli hedef yerine o anki ruh hâlini düzeltmeye öncelik vermek olarak açıklıyor. Öyleyse soru “neden tembelim” değil, “bu işte hangi duygudan kaçıyorum” olmalı.",
      ],
      [
        "Bazen haklı bir işaret",
        "Sürekli ertelediğin şey belki de hiç yapmak istemediğin, başkası için kabul ettiğin şeydir. O zaman çözüm başlamak değil, bırakmak olabilir.",
      ],
    ],
    ornek: [
      "Bir formu üç aydır doldurmuyorsun. İş on dakika; ama başlarsan bir eksik çıkacağından çekiniyorsun.",
      "Tezin için masaya oturdun, önce masayı topladın, sonra çekmeceyi. Çalışkan görünen bir kaçış.",
    ],
    soru: [
      "Şu an neyi erteliyorum ve aklıma gelince ne hissediyorum?",
      "Bu işin belirsiz olan kısmı hangisi?",
      "En küçük, neredeyse gülünç ilk adım ne olurdu?",
      "Bu işi gerçekten yapmam gerekiyor mu?",
    ],
    adim: "Ertelediğin işe yalnızca beş dakika ver. Beş dakika dolunca bırakmakta serbestsin.",
    kaynak: ["sirois"],
  },
  {
    id: "motivasyon",
    im: "⚡",
    ad: "Motivasyon",
    grup: "davranis",
    ozet: "İsteği beklemek yerine nedenini bulmak",
    nedir: [
      "Motivasyonu gökten inen bir enerji gibi beklersek, gelmediği günlerde dururuz. Oysa çoğu zaman istek, başladıktan sonra uyanır.",
      "Bir işi iki farklı kaynaktan yapabiliriz: ödül, korku ya da beğeni için; veya o işi değerli bulduğumuz için. İkincisi daha uzun yol gider.",
    ],
    onem: "Nedenini bildiğin yorgunluk ile nedenini bilmediğin yorgunluk aynı değildir. Neden, kötü günde seni ayağa kaldıran şeydir.",
    bakis: [
      [
        "Dış etkiler kötü değildir",
        "Maaş, not, takdir de işe yarar. Ama yalnızca onlara dayanan iş, onlar çekilince çöker.",
      ],
      [
        "Dinlenme de bir ihtiyaçtır",
        "İsteksizlik bazen tembellik değil, uzun süren yüklenmenin haberidir. Hep daha çok istemek yerine önce toparlanmak gerekebilir.",
      ],
    ],
    ornek: [
      "Spor salonuna fotoğraf için yazıldın, iki hafta sürdü. Merdivende torununun peşinden koşmak için yürümeye başladın, iki yıldır sürüyor.",
      "Masaya isteksiz oturdun, bir paragraf yazdın, sonra saat geçmiş. İstek kapıda değil, içeride bekliyordu.",
    ],
    soru: [
      "Bunu kimse takdir etmese yine yapar mıydım?",
      "Son zamanlarda beni zamanı unutacak kadar içine alan şey neydi?",
      "İsteksizliğim bana yorgunluk mu, anlamsızlık mı anlatıyor?",
      "Bu işin bana değil, başkasına ne faydası var?",
    ],
    adim: "Zorlandığın bir işin başına tek cümlelik nedenini yaz ve göreceğin yere koy.",
  },
  {
    id: "zaman",
    im: "🕰️",
    ad: "Zaman yönetimi",
    grup: "davranis",
    ozet: "Zamanı değil, dikkatini yönetmek",
    nedir: [
      "Herkesin günü aynı uzunluktadır. Farkı yaratan, güne kaç iş sığdırdığın değil, önemli olana yer kalıp kalmadığıdır.",
      "Zaman çoğu zaman büyük kararlarla değil, küçük sızıntılarla gider: “bir bakıp çıkacağım” diyerek geçen kırk dakika gibi.",
    ],
    onem: "Zamanını sen dağıtmazsan başkalarının acelesi dağıtır. Geri gelmeyen tek şeyi harcadığımız hâlde en az onun hesabını tutarız.",
    bakis: [
      [
        "Hep iyimseriz",
        "Bir çalışmada öğrenciler tezlerinin biteceği günü tahmin etti; çoğu tahmininden epey geç bitirdi. Plan yaparken geçen seferi hatırlamak daha gerçekçidir.",
      ],
      [
        "Boşluk israf değildir",
        "Dinlenmeye, sevdiklerine ve ibadete ayrılan zaman “boş” değil, günün taşıyıcı direğidir.",
      ],
    ],
    ornek: [
      "“Vaktim yok” dediğin gün telefonunun ekran süresine bak. Suçlamak için değil, nereye gittiğini görmek için.",
      "Her işe “hemen” diyorsun. Günün sonunda herkesin işi bitti, seninki kaldı.",
    ],
    soru: [
      "Zamanımı doğru kullanıyor muyum? Dünümün en iyi saati hangisiydi?",
      "En çok nerede fark etmeden zaman kaybediyorum?",
      "Bu hafta önemli olduğu hâlde acil olmadığı için kenarda kalan ne?",
      "Hangi “evet”im aslında bir “hayır” olmalıydı?",
    ],
    adim: "Yarın için tek bir önemli iş seç ve ona günün en dinç yarım saatini ayır. Kalan her şey ondan sonra.",
    kaynak: ["buehler"],
    ayet: [103, 3],
  },
  {
    id: "hata",
    im: "🧩",
    ad: "Hatalardan öğrenme",
    grup: "davranis",
    ozet: "Hatayı kimliğinden ayırmak",
    nedir: [
      "Hata, yaptığın bir şeydir; olduğun şey değildir. “Yanlış yaptım” kapıyı açar, “ben yanlışım” kapatır.",
      "Hatadan öğrenmek için üç şey gerekir: ne olduğunu süslemeden söylemek, kendi payını almak, bir dahaki sefere neyi farklı yapacağını belirlemek.",
    ],
    onem: "Öğrenilmeyen hata kılık değiştirip geri gelir: başka iş, başka kişi, aynı son.",
    bakis: [
      [
        "Kendine kızmak öğretir mi?",
        "Sanılanın aksine, hatasına anlayışla yaklaşanlar bir deneyde sonraki sınava daha çok çalıştı. Sertlik çoğu zaman öğrenmeyi değil saklamayı artırır.",
      ],
      [
        "Her suç senin değil",
        "Payını almak, her şeyi üstlenmek değildir. Koşulların ve başkalarının payını da dürüstçe görmek gerekir.",
      ],
    ],
    ornek: [
      "Bir projeyi geç teslim ettin. “Çok yoğundum” hikâye; “zorlandığımı bir hafta önce söylemedim” ise ders.",
      "Üç işinden de müdürünle tartışarak ayrıldın. Üçü de zor insan olabilir; ama ortak olan bir kişi daha var.",
    ],
    soru: [
      "Bir hata yaptığımda bunu kabul edebiliyor muyum, yoksa önce gerekçe mi arıyorum?",
      "Hayatımda tekrar eden hata hangisi?",
      "Bu olayda benim payım tam olarak neydi?",
      "Bir dahaki sefere farklı yapacağım tek şey ne?",
    ],
    adim: "Son hatanı üç cümlede yaz: ne oldu, benim payım ne, bir dahaki sefer ne yapacağım. Sonra defteri kapat.",
    kaynak: ["breines"],
    ayet: [39, 53],
  },
  {
    id: "empati",
    im: "🫂",
    ad: "Empati",
    grup: "insan",
    ozet: "Tahmin etmek değil, sormak ve dinlemek",
    nedir: [
      "Empati, karşındakinin yaşadığını onun yerinden görmeye çalışmaktır. Ona katılmak ya da onu haklı bulmak zorunda değilsin.",
      "“Ben olsam şöyle hissederdim” empatinin başlangıcıdır ama sonu değildir; çünkü o, sen değil.",
    ],
    onem: "İnsanlar çoğu zaman çözümden önce anlaşılmak ister. Anlaşıldığını hisseden kişi savunmayı bırakır ve konuşma orada başlar.",
    bakis: [
      [
        "Kendini onun yerine koymak yeter mi?",
        "Bir dizi deneyde, karşısındakinin bakışını hayal etmek insanları daha isabetli yapmadı, bazen yalnızca daha emin yaptı. Doğru anlamanın yolu sormaktı.",
      ],
      ["Yorulmak", "Herkesin derdini içine alan kişi tükenir. Anlamak, taşımak zorunda olmak değildir."],
    ],
    ornek: [
      "Arkadaşın işten çıkarıldığını söyledi, “her şerde bir hayır vardır” dedin. Belki yalnızca “çok zor olmalı, anlatmak ister misin” duymaya ihtiyacı vardı.",
      "Genç oğlun kapıyı çarptı. “Saygısız” demeden önce “bugün okulda ne oldu” diye sormak başka bir kapı açabilir.",
    ],
    soru: [
      "Bir insanı anlamadan yargıladım mı?",
      "Dinlerken gerçekten dinliyor muyum, cevabımı mı hazırlıyorum?",
      "Anlaşılmadığımı hissettiğim son an neydi, ne duymak isterdim?",
      "Kimin hayatı hakkında bilmediğim hâlde eminim?",
    ],
    adim: "Bugün bir konuşmada öğüt vermeden önce iki soru sor.",
    kaynak: ["eyal"],
  },
  {
    id: "iliski",
    im: "🌿",
    ad: "İlişkiler",
    grup: "insan",
    ozet: "Yakınlık emek ister, sınır da",
    nedir: [
      "İlişki, iki kişinin birbirine ayırdığı dikkattir. Büyük jestlerden çok, küçük anlarda karşılık vermekle yaşar.",
      "Sağlıklı yakınlıkta iki şey birlikte bulunur: “yanındayım” ve “ben de benim”.",
    ],
    onem: "Kapsamlı bir derleme, ait olma ihtiyacının insanın en güçlü ve yaygın ihtiyaçlarından biri olduğunu savunur. Yalnızlık bir kusur değil, karşılanmamış bir ihtiyaçtır.",
    bakis: [
      ["Beklenti", "Söylenmemiş beklenti, bozulmuş söz gibi acıtır ama karşı tarafın haberi yoktur."],
      [
        "Her ilişki sürmek zorunda değil",
        "Emek vermek değerlidir; ama aşağılanmaya katlanmak emek değildir. Mesafe koymak bazen iki tarafa da iyilik olur.",
      ],
    ],
    ornek: [
      "Eşin “bak şu kuşa” dedi, telefonundan başını kaldırmadın. Konu kuş değildi; seninle bir an paylaşmak istemişti.",
      "Hep arayan sensin diye kırgınsın. Belki o da “rahatsız etmeyeyim” diye bekliyor.",
    ],
    soru: [
      "Başkalarından beklediğim şeyi kendim yapıyor muyum?",
      "Kiminleyken küçülüyorum, kiminleyken genişliyorum?",
      "Söylemediğim için kırıldığım bir beklentim var mı?",
      "Uzun zamandır ihmal ettiğim ve özlediğim kim?",
    ],
    adim: "Bugün bir kişiyi hiçbir şey istemeden ara ya da ona yaz.",
    kaynak: ["baumeister"],
    ayet: [30, 21],
  },
  {
    id: "iletisim",
    im: "💬",
    ad: "İletişim",
    grup: "insan",
    ozet: "Söylediğin ile duyulan aynı olmayabilir",
    nedir: [
      "İletişim konuşmak değil, anlaşmaktır. Söylediğin söz karşındakinin geçmişinden, yorgunluğundan ve korkusundan geçerek ona ulaşır.",
      "“Sen hep böylesin” kişiliğe, “dün haber vermeyince merak ettim” ise olaya dokunur. İlki savunma, ikincisi cevap doğurur.",
    ],
    onem: "Pek çok kırgınlık kötü niyetten değil, varsayımdan doğar. Net bir cümle aylarca sürecek sessizliği önleyebilir.",
    bakis: [
      [
        "Doğruyu söylemek",
        "Dürüstlük kabalık için bahane değildir. Aynı doğru, zamanı ve tonuyla yapıcı ya da yıkıcı olur.",
      ],
      [
        "Susmak da bir mesajdır",
        "Bazen düşünmek için gereken iyi bir sessizliktir, bazen cezadır. Karşındaki hangisi olduğunu bilemez; söylemek gerekir.",
      ],
    ],
    ornek: [
      "“Kimse bana yardım etmiyor” dedin, herkes gücendi. “Sofrayı birlikte kaldıralım mı?” deseydin yardım gelecekti.",
      "Yazışmada nokta koydun, soğuk sandı. Ses tonu olmayan yerde insan boşluğu kendi korkusuyla doldurur.",
    ],
    soru: [
      "Söylemek istediğim ama ima ettiğim şey ne?",
      "En son hangi konuşmada haklı çıkmak, anlaşmaktan önemliydi?",
      "Eleştirimi “sen” diye mi başlatıyorum?",
      "Hangi konuşmayı erteliyorum?",
    ],
    adim: "İçinde kalan bir konuyu şu kalıpla söyle: “… olduğunda … hissettim, senden … istiyorum.”",
    ayet: [49, 12],
  },
  {
    id: "affetmek",
    im: "🍃",
    ad: "Affetmek",
    grup: "insan",
    ozet: "Olanı onaylamak değil, taşımayı bırakmak",
    nedir: [
      "Affetmek unutmak, haklı bulmak ya da eskisi gibi devam etmek değildir. Öfkenin hayatını yönetmesine son vermektir.",
      "Zamanı kişiye göre değişir. “Artık affet” baskısı, yaranın üstüne basmaktır.",
    ],
    onem: "Kin, geçmişteki bir olayı her gün yeniden yaşatır. Bırakmak karşındakine verilen bir ödül olmak zorunda değildir; önce sana yer açar.",
    bakis: [
      [
        "Affetmek ile barışmak",
        "Affetmek senin içinde olur; barışmak ise iki kişi ve güven ister. Affedip mesafeni koruyabilirsin.",
      ],
      ["Adalet", "Affetmek hakkını aramana engel değildir. Bir zarar sürüyorsa önce güvende olman gerekir."],
      [
        "Kendini affetmek",
        "Bazen en zoru budur. Telafi edebileceğini telafi et; gerisini ömür boyu ceza olarak taşımak kimseye iyilik değildir.",
      ],
    ],
    ornek: [
      "Kardeşinle miras yüzünden beş yıldır konuşmuyorsun. Hatırladığın artık para değil, “beni düşünmedi” duygusu.",
      "Yirmi yaşında yaptığın bir hatayı hâlâ kendine anlatıyorsun. O günkü sen, bugün bildiklerini bilmiyordu.",
    ],
    soru: [
      "Kime kızgınlığım bana hâlâ yük oluyor?",
      "Affedersem neyi kaybedeceğimden korkuyorum?",
      "Benden özür bekleyen biri var mı?",
      "Kendimde neyi hâlâ affetmedim?",
    ],
    adim: "Göndermeyeceğin bir mektup yaz: ne olduğunu, seni nasıl etkilediğini ve artık neyi taşımak istemediğini anlat.",
    ayet: [42, 43],
  },
  {
    id: "sorumluluk",
    im: "🧭",
    ad: "Sorumluluk",
    grup: "insan",
    ozet: "Suçlu aramak yerine payını almak",
    nedir: [
      "Sorumluluk, “kimin suçu” sorusunu “şimdi benim payıma ne düşüyor” sorusuna çevirmektir.",
      "Başına gelen her şeyi sen seçmedin. Ama ona nasıl karşılık vereceğin büyük ölçüde senin alanındır.",
    ],
    onem: "Hep dışarıyı suçlayan kişi haklı çıkabilir ama güçsüz kalır; çünkü değiştirebileceği tek şeyi, kendi payını görmez.",
    bakis: [
      ["Az almak", "“Ben ne yapabilirim ki” cümlesi bazen gerçektir, bazen rahatlatan bir bahanedir."],
      [
        "Fazla almak",
        "Herkesin mutluluğundan kendini sorumlu tutmak da bir yanılgıdır. Yetişkin birinin duygusunu onun yerine taşıyamazsın.",
      ],
    ],
    ornek: [
      "Apartmanın girişi kirli, herkes şikâyetçi, kimse süpürgeyi almıyor. Beş dakikalık iş, aylarca konuşuldu.",
      "Annenle baban tartışınca aralarını düzeltmek hep sana düşüyor. Sevmek, hakem olmak zorunda olmak değildir.",
    ],
    soru: [
      "Şikâyet ettiğim konuda benim payım yüzde kaç?",
      "Bana ait olmayan hangi yükü taşıyorum?",
      "“Mecburum” dediğim şeyi gerçekten mecbur muyum, yoksa seçiyor muyum?",
      "Verdiğim hangi söz havada kaldı?",
    ],
    adim: "Bugün bir şikâyetini bir eyleme çevir: ya bir şey yap ya da konuyu bırak.",
    ayet: [53, 39],
  },
  {
    id: "hedef",
    im: "🎯",
    ad: "Hedefler",
    grup: "yon",
    ozet: "Dilek ile hedef arasındaki fark",
    nedir: [
      "“Daha iyi bir insan olmak istiyorum” güzel bir dilektir. “Bu ay her pazar babamı arayacağım” ise bir hedeftir; yapıldı mı diye bakabilirsin.",
      "İyi hedef seni sıkıştırmaz, yön verir. Tutmadığında kendini suçlamak yerine hedefi gözden geçirebilirsin.",
    ],
    onem: "Hedefi olmayan emek dağılır, başkasının hedefine giden emek ise tüketir. Ara sıra durup “bu benim hedefim mi” diye sormak yılları korur.",
    bakis: [
      [
        "Sonuç ve süreç",
        "Sonuç her zaman elinde değildir; süreç daha çok senindir. “On kilo vereceğim” yerine “her akşam yürüyeceğim” ayağını yere bastırır.",
      ],
      ["Az olsun", "On hedef, hedefsizlik gibidir. Dikkatini bir ya da iki yere vermek sonuç alma ihtimalini artırır."],
    ],
    ornek: [
      "Yıl başında on karar aldın, şubatta hiçbiri kalmadı. Sorun irade değil, on kapıyı aynı anda itmekti.",
      "Hep “ev alınca” mutlu olacaktın. Aldın; üç hafta sonra yeni bir “alınca” başladı.",
    ],
    soru: [
      "Bir yıl sonra bugüne bakınca neyi yapmış olmak isterim?",
      "Bu hedef benim mi, yoksa birilerine bir şey kanıtlamak için mi?",
      "Bu hafta atabileceğim, takvime yazılabilir adım ne?",
      "Artık bana ait olmayan ama taşıdığım hedef hangisi?",
    ],
    adim: "Tek bir hedefini “ne, ne zaman, nerede” diye yaz ve günlüğündeki hedefler bölümüne ekle.",
    kaynak: ["gollwitzer"],
  },
  {
    id: "anlam",
    im: "🌌",
    ad: "Hayatın anlamı",
    grup: "yon",
    ozet: "Cevabı ezberlemek değil, yaşayarak bulmak",
    nedir: [
      "“Neden buradayım?” sorusu insanlık kadar eskidir. Tek cümlelik bir cevabı öğrenmek başka, o cevabı yaşayışında bulmak başkadır.",
      "Anlam çoğu zaman üç yerde belirir: sevdiğin birinde, faydalı olduğun bir işte ve kendinden büyük bir şeye bağlı olduğunu hissettiğin anda.",
    ],
    onem: "Anlam duygusu acıyı yok etmez ama taşınabilir kılar. Boşluk hissi ise çoğu zaman bir şeyin eksikliğini değil, önemli olanın uzun süre ertelendiğini haber verir.",
    bakis: [
      [
        "İnançla",
        "İnanan kişi için hayat bir emanettir; anlamı, onu verene karşı kulluğunda ve yaratılmışlara faydasında arar.",
      ],
      [
        "Felsefeyle",
        "Kimi düşünürler anlamın hazır bulunduğunu, kimileri insanın onu seçimleriyle kurduğunu savunur. İki soru da işe yarar: “Benden ne isteniyor?” ve “Ben neye emek veriyorum?”",
      ],
      [
        "Gündelik hayatla",
        "Büyük cevabı bilmeden de bugünü anlamlı yaşayabilirsin: birinin yükünü hafifletmek her cevapla uyuşur.",
      ],
    ],
    ornek: [
      "Emekli olunca kendini boşlukta buldu; mahalledeki çocuklara ders vermeye başlayınca sabah kalkmak için bir nedeni oldu.",
      "Çok istediğin işe girdin ama akşamları “bu muydu” diyorsun. Belki eksik olan başarı değil, kime faydan olduğunu görmek.",
    ],
    soru: [
      "Hangi anlarda “iyi ki yaşıyorum” dedim?",
      "Bir yılım kaldığını bilsem neyi bırakır, neye başlardım?",
      "Benim yokluğumda kimin hayatında ne eksilirdi?",
      "Uzun zamandır ertelediğim önemli şey ne?",
    ],
    adim: "Bu hafta seni gerçekten canlı hissettiren bir anı yaz. Orada ne yapıyordun, kiminleydin, kime faydan vardı?",
    ayet: [23, 115],
  },
  {
    id: "karar",
    im: "🛤️",
    ad: "Karar verme",
    grup: "yon",
    ozet: "Kusursuz seçenek değil, bilerek seçmek",
    nedir: [
      "Karar vermek bir şeyi seçmek kadar, diğerlerinden vazgeçmektir. Zorlanmamızın nedeni çoğu zaman bilgisizlik değil, bu vazgeçişi göze alamamaktır.",
      "İyi karar ile iyi sonuç aynı şey değildir. Doğru düşünüp kötü sonuç alabilirsin; şansla gelen iyi sonuç da kararını doğru yapmaz.",
    ],
    onem: "Karar vermemek de bir karardır; yalnızca dümeni zamana ve başkalarına bırakır.",
    bakis: [
      [
        "Akıl ve his",
        "Hesap yapmak gereklidir ama içindeki direnç de bir şey söylüyor olabilir. İkisi ayrışıyorsa acele etme.",
      ],
      [
        "Danışmak",
        "Danışmak kararı başkasına vermek değildir. Seni onaylayacak kişiye değil, farklı düşünebilecek kişiye sormak daha çok şey öğretir.",
      ],
      ["Geri dönüş", "Geri alınabilen kararlarda hızlı ol, alınamayanlarda yavaş. Hepsine aynı ağırlığı vermek yorar."],
    ],
    ornek: [
      "İki iş arasında kaldın ve haftalarca tablo yaptın. Yazı tura attın; para havadayken hangisini istediğini fark ettin.",
      "Herkes “kaçırma” dedi, aldın. Üç ay sonra pişmansın; çünkü karar senin değil, acelenindi.",
    ],
    soru: [
      "Bu kararda neyden vazgeçmeyi göze alamıyorum?",
      "On yıl sonra buna nasıl bakarım? Ya on gün sonra?",
      "Bu karar korkudan mı kaçıyor, değerime mi yürüyor?",
      "Hangi bilgi gelse fikrimi değiştirirdim?",
    ],
    adim: "Beklettiğin bir karar için kendine tarih koy ve o güne kadar toplayacağın tek bilgiyi yaz.",
    ayet: [3, 159],
  },
];
