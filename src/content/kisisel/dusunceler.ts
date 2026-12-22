/**
 * Günün düşünceleri. `kim` varsa kaynaklı bir sözdür; yoksa metin uygulamanındır ve ekranda böyle yazılır.
 * Eserdeki yeri doğrulanamayan söz eklenmez (PROJECT_SOURCES.md).
 */
export interface Dusunce {
  id: string;
  t: string;
  kim?: string;
  /** eser ve yeri */
  eser?: string;
  /** çeviri ya da metin farkı bilgisi */
  not?: string;
  acik: string;
  soru: string;
}
const CEVIRI = "Türkçesi uygulamanın kendi çevirisidir.";
export const SOZLER: Dusunce[] = [
  {
    id: "yunus1",
    t: "İlim ilim bilmektir,\nİlim kendin bilmektir.\nSen kendini bilmezsin,\nYa nice okumaktır.",
    kim: "Yunus Emre",
    eser: "Yunus Emre Dîvânı",
    not: "Yazma nüshalarda ve baskılarda küçük okuyuş farkları vardır.",
    acik: "Öğrenilen bilgi kişiyi kendine götürmüyorsa eksik kalır. Yunus okumayı küçümsemez; okumanın nereye varması gerektiğini sorar.",
    soru: "Bildiğim hangi şey henüz davranışıma geçmedi?",
  },
  {
    id: "platon",
    t: "Sorgulanmamış hayat, insan için yaşanmaya değmez.",
    kim: "Sokrates (Platon’un anlatımıyla)",
    eser: "Platon, Sokrates’in Savunması, 38a",
    not: CEVIRI,
    acik: "Sokrates bunu, susması karşılığında bağışlanabileceği konuşulurken söyler. Onun için sorgulamak boş bir merak değil, yaşamanın kendisidir.",
    soru: "Hayatımda hiç sorgulamadan sürdürdüğüm ne var?",
  },
  {
    id: "bayram",
    t: "Bilmek istersen seni,\nCan içre ara canı.",
    kim: "Hacı Bayram-ı Velî",
    eser: "Kendisine ait kabul edilen dört ilâhiden biri",
    acik: "Kişinin aradığı şeyi uzakta değil, kendi içinde araması istenir. Dışarıdaki her cevap, içerideki soruyla buluşunca anlam kazanır.",
    soru: "Dışarıda aradığım hangi şey aslında içimde?",
  },
  {
    id: "epiktetos",
    t: "İnsanları rahatsız eden olaylar değil, olaylar hakkındaki yargılarıdır.",
    kim: "Epiktetos",
    eser: "Enkheiridion (El Kitabı), 5",
    not: CEVIRI,
    acik: "Epiktetos acıyı inkâr etmez; olay ile ona verdiğimiz anlam arasında bir aralık olduğunu söyler. Bize düşen iş o aralıktadır.",
    soru: "Bugün beni sıkan şeyde olay neydi, benim yargım neydi?",
  },
  {
    id: "mesnevi",
    t: "Karanlık bir evde bir fil vardır. Hortumuna dokunan onu oluğa, kulağına dokunan yelpazeye, ayağına dokunan direğe benzetir.",
    kim: "Mevlânâ Celâleddîn-i Rûmî",
    eser: "Mesnevî, 3. cilt, 1259. beyit ve sonrası",
    not: "Bu bir söz değil, hikâyenin uygulama tarafından yazılmış kısa özetidir.",
    acik: "Hiçbiri yalan söylemez, ama hiçbiri bütünü görmez. Kendi dokunduğumuz yeri bütün sanmak, çoğu anlaşmazlığın başlangıcıdır.",
    soru: "Hangi konuda elimdeki parçayı bütün sanıyor olabilirim?",
  },
  {
    id: "laozi",
    t: "Başkalarını bilen anlayışlıdır; kendini bilen aydınlanmıştır.",
    kim: "Lao Tzu",
    eser: "Tao Te Ching, 33",
    not: CEVIRI + " Çeviriler arasında kelime farkları vardır.",
    acik: "İnsanları okumak beceri ister. Aynı dikkati kendine çevirmek ise hem daha zor hem daha değiştiricidir.",
    soru: "Başkasında hemen gördüğüm hangi huy bende de var?",
  },
  {
    id: "yunus2",
    t: "Gelin tanış olalım,\nİşi kolay kılalım,\nSevelim sevilelim,\nDünya kimseye kalmaz.",
    kim: "Yunus Emre",
    eser: "Yunus Emre Dîvânı",
    not: "Yazma nüshalarda ve baskılarda küçük okuyuş farkları vardır.",
    acik: "Tanımadığımıza sert davranmak kolaydır. Tanışmak işi kolaylaştırır; geçici olduğumuzu bilmek de kavgayı küçültür.",
    soru: "Uzak durduğum kimi aslında hiç tanımıyorum?",
  },
  {
    id: "marcus",
    t: "Öç almanın en iyi yolu, sana kötülük edene benzememektir.",
    kim: "Marcus Aurelius",
    eser: "Kendime Düşünceler, VI. kitap, 6",
    not: CEVIRI,
    acik: "Kötülük bize iki kez zarar verebilir: önce yapıldığında, sonra bizi de kendine benzettiğinde. İkincisi bizim elimizdedir.",
    soru: "Kızdığım birine karşı ona benzemeye başladığım bir an oldu mu?",
  },
  {
    id: "seneca1",
    t: "Bize verilen ömür kısa değildir; onu biz kısaltırız.",
    kim: "Seneca",
    eser: "Hayatın Kısalığı Üzerine, 1",
    not: CEVIRI,
    acik: "Seneca sürenin azlığından değil, dağıtılmasından söz eder. Parasını dikkatle koruyan insan, zamanını kolayca bırakır.",
    soru: "Bugün zamanımın hangi parçasını fark etmeden bıraktım?",
  },
  {
    id: "gazali",
    t: "Kendini bilmek, Allah’ı bilmenin anahtarıdır.",
    kim: "İmam Gazâlî",
    eser: "Kimyâ-yı Saâdet, birinci bölüm (kendini bilmek)",
    not: "Bölümün ana düşüncesinin kısa aktarımıdır.",
    acik: "Gazâlî kitabına ibadetlerin listesiyle değil, insanın kendini tanımasıyla başlar: Nereden geldin, ne için buradasın, sana en yakın olan nedir?",
    soru: "Bana en yakın olan şeyi, kendimi, ne kadar tanıyorum?",
  },
  {
    id: "seneca2",
    t: "Bugün hangi kötü huyunu iyileştirdin? Hangi kusuruna direndin? Hangi yönden daha iyisin?",
    kim: "Sextius (Seneca’nın anlatımıyla)",
    eser: "Seneca, Öfke Üzerine, III. kitap, 36",
    not: CEVIRI,
    acik: "Sextius her gece yatmadan bu soruları sorarmış. Seneca da aynısını yaptığını, kendinden hiçbir şey gizlemediğini ama sonunda kendini bağışladığını anlatır.",
    soru: "Bu üç sorudan bugün hangisine cevabım var?",
  },
];
const o = (id: string, t: string, acik: string, soru: string): Dusunce => ({ id, t, acik, soru });
export const OZGUN: Dusunce[] = [
  o(
    "o1",
    "Kendini tanımak, kendini beğenmekle ya da yermekle değil, kendine bakmakla başlar.",
    "Övgü de yergi de çabuk verilmiş hükümlerdir. Bakmak ise acele etmez.",
    "Bugün kendime hüküm vermeden bakabildiğim bir an oldu mu?",
  ),
  o(
    "o2",
    "Değişim çoğu zaman gürültüyle değil, aynı küçük şeyi yeniden yapmakla gelir.",
    "Büyük kararlar heyecan verir; hayatı ise sıradan günler taşır.",
    "Her gün yaptığım hangi küçük şey beni değiştiriyor?",
  ),
  o(
    "o3",
    "Cevabını sevmediğin soru, büyük ihtimalle senin sorundur.",
    "Kaçtığımız sorular genellikle bize en yakın olanlardır.",
    "Hangi soruyu duyunca konuyu değiştiriyorum?",
  ),
  o(
    "o4",
    "Haklı olduğun hâlde kırıcı olabilirsin.",
    "Haklılık ne söylediğinle, kırıcılık nasıl söylediğinle ilgilidir.",
    "Haklı olduğum hangi konuşmada fazla ileri gittim?",
  ),
  o(
    "o5",
    "Dinlenmek işin ödülü değil, parçasıdır.",
    "Yorulan toprak da nadasa bırakılır.",
    "Dinlenirken neden suçlu hissediyorum?",
  ),
  o(
    "o6",
    "Bir insanın sustuğu yer, anlattığı kadar şey söyler.",
    "Sorulmayan soru bazen en çok beklenen sorudur.",
    "Yakınımdaki kim, ne hakkında susuyor?",
  ),
  o(
    "o7",
    "Bugünkü sabırsızlığının altında belki de dünün yorgunluğu var.",
    "Her tepki karakterden gelmez; bazen bedenden gelir.",
    "Son günlerde yeterince dinlendim mi?",
  ),
  o(
    "o8",
    "Her gün yeniden başlayabilmek, hiç düşmemekten daha gerçekçidir.",
    "Kusursuz bir çizgi değil, dönüş yolu gerekir.",
    "Neye yeniden başlamak istiyorum?",
  ),
  o(
    "o9",
    "Başkasında seni en çok rahatsız eden şeye bir kez de aynada bak.",
    "Her zaman aynısını bulmazsın, ama bazen bulursun.",
    "Son günlerde kimde neye kızdım?",
  ),
  o(
    "o10",
    "Teşekkür geciktikçe eskimez; söylenmedikçe eksilir.",
    "Aklından geçirdiğin iyi söz, karşındakine ulaşmadıkça yarım kalır.",
    "Kime, ne için teşekkür edeceğim?",
  ),
  o(
    "o11",
    "Korku çoğu zaman bir duvar değil, kapının üstündeki yazıdır.",
    "Yaklaşınca okunur; uzaktan yalnızca karanlık görünür.",
    "Korktuğum şeye bir adım yaklaşsam ne görürüm?",
  ),
  o(
    "o12",
    "Kendine verdiğin söz de sözdür.",
    "Başkasına verdiğimiz sözü tutar, kendimize verdiğimizi kolayca erteleriz.",
    "Kendime verdiğim hangi söz bekliyor?",
  ),
  o(
    "o13",
    "Zikrin sayısı parmaktan geçer, manası kalpten.",
    "Sayaç saymayı kolaylaştırır; dikkat ise sana kalır.",
    "Bugün hangi zikrin anlamını gerçekten düşündüm?",
  ),
  o(
    "o14",
    "Bilmemek ayıp değil; bildiğini sanmak yorucudur.",
    "Her konuda emin görünmek ağır bir yüktür.",
    "Bugün neye “bilmiyorum” dedim?",
  ),
  o(
    "o15",
    "Kıyas, iki hayatın yalnızca görünen yüzünü ölçer.",
    "Kendi iç yüzünü başkasının dış yüzüyle karşılaştırınca hep eksik çıkarsın.",
    "Kendimi kiminle, neyi bilmeden kıyaslıyorum?",
  ),
  o(
    "o16",
    "Kötü geçen gün, kötü bir hayat değildir.",
    "Tek bir günü bütün hikâyenin yerine koymak kolaydır.",
    "Bugünün içinde küçük de olsa iyi olan neydi?",
  ),
  o(
    "o17",
    "Önce anla, sonra istersen itiraz et.",
    "Anladıktan sonra yapılan itiraz daha kısa ve daha isabetli olur.",
    "Hangi fikre dinlemeden karşı çıktım?",
  ),
  o(
    "o18",
    "Ne zaman duracağını bilmek de bir güçtür.",
    "Vazgeçmek ile bırakmak aynı şey değildir; biri kaçış, diğeri seçimdir.",
    "Artık bırakmam gereken ne?",
  ),
  o(
    "o19",
    "Evinde en çok duyulan ses hangisiyse, ev biraz ona benzer.",
    "Çocuklar sözlerimizden çok tonumuzu öğrenir.",
    "Bugün evimde nasıl bir ses oldum?",
  ),
  o(
    "o20",
    "Küçük bir dürüstlük, büyük bir açıklamadan hafiftir.",
    "“Unuttum” tek kelimedir; bahane ise anlattıkça uzar.",
    "Bugün hangi bahaneyi bırakabilirim?",
  ),
  o(
    "o21",
    "Sessizlik boşluk değildir; içinde ne biriktiğini duyarsın.",
    "Sürekli ses açmamızın bir nedeni de bu olabilir.",
    "Sessiz kalınca aklıma ilk ne geliyor?",
  ),
  o(
    "o22",
    "İyiliği anlatma isteğin geçince geriye ne kalıyorsa, iyilik odur.",
    "Görülmek istemek insancadır; onu fark etmek yeter.",
    "Kimsenin bilmediği son iyiliğim neydi?",
  ),
  o(
    "o23",
    "Dün, ders almak için iyi; oturmak için dar bir yerdir.",
    "Geçmişe uğramak öğretir, orada yaşamak daraltır.",
    "Geçmişte takılı kaldığım yer neresi?",
  ),
  o(
    "o24",
    "Sevdiklerinin yarın da orada olacağını varsayma; bugün söyle.",
    "Ertelenen sözlerin çoğu güzel sözlerdir.",
    "Bugün kime ne söylemek istiyorum?",
  ),
  o(
    "o25",
    "Sınır koymak kapıyı kapatmak değil, kapının nerede olduğunu göstermektir.",
    "Sınırı bilinen insanla yakınlık daha kolaydır.",
    "Hangi sınırımı hiç söylemedim?",
  ),
];
/** Kaynaklı sözler özgün düşüncelerin arasına serpilir */
export const DUSUNCELER: Dusunce[] = OZGUN.flatMap((x, i) => {
  const s = i % 2 ? SOZLER[(i - 1) / 2] : undefined;
  return s ? [x, s] : [x];
});
