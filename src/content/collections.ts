/**
 * Vakte ve konuya göre bölümler. Yalnızca uygulamadaki maddeleri gruplar; her satırın gerekçesi
 * maddenin kendi notundan (peygamber dualarında Kur'an'dan) alınmıştır. Yeni metin ya da fazilet eklenmez.
 */
export interface Bolum {
  name: string;
  icon: string;
  color: string;
  desc: string;
  foot: string;
  /** [grup adı, [[madde, gerekçe], …]] */
  groups: [string, [string, string][]][];
}
const AKTARIM =
  "Sağdaki sayı maddenin genel hedefidir; açıklamadaki sayı bu vakit ya da durum içindir. Sayılar ve öneriler kitaptan aktarılmıştır. Rivayetlerin hadis kaynağı henüz doğrulanmadı.";

export const VAKIT: Record<string, Bolum> = {
  sabah: {
    name: "Sabah",
    icon: "🌅",
    color: "#f59e0b",
    desc: "Notunda sabah okunması önerilen maddeler.",
    foot: AKTARIM,
    groups: [
      ["Sabah namazından önce", [["h4", "Farzdan önce 40 defa, 40 gün"]]],
      [
        "Sabah",
        [
          ["a2", "7 defa"],
          ["x3", "Sabah; başında 3 kere istiâze ile"],
        ],
      ],
      [
        "Sabah ve akşam",
        [
          ["i1", "Seyyidül İstiğfar"],
          ["i2", "Sabah 3, akşam 3 kere"],
          ["t4", "Sabah ve akşam"],
          ["d4", "Sabah ve akşam 7 defa"],
          ["h16", "Sabah ve akşam 7 kere"],
          ["x5", "Sabah ve akşam birer kere"],
          ["h18", "Sabah ve akşam birer kere"],
        ],
      ],
    ],
  },
  aksam: {
    name: "Akşam ve gece",
    icon: "🌙",
    color: "#6366f1",
    desc: "Notunda akşam, gece ya da yatmadan önce okunması önerilen maddeler.",
    foot: AKTARIM,
    groups: [
      [
        "Akşam ve sabah",
        [
          ["i1", "Seyyidül İstiğfar"],
          ["i2", "Akşam 3 kere; “emseytü” denir"],
          ["t4", "Sabah ve akşam"],
          ["d4", "Sabah ve akşam 7 defa"],
          ["h16", "Sabah ve akşam 7 kere"],
          ["x5", "Sabah ve akşam birer kere"],
          ["h18", "Sabah ve akşam birer kere"],
        ],
      ],
      [
        "Gece ve yatarken",
        [
          ["x7", "Yatarken"],
          ["s7", "Uyumadan önce"],
          ["y1", "Yatmadan önce"],
          ["y3", "Her gece"],
          ["z19", "Yatmadan önce ya da kalkınca, 2 rekât namazla"],
        ],
      ],
    ],
  },
  namaz: {
    name: "Namaz sonrası",
    icon: "🕌",
    color: "#0284c7",
    desc: "Notunda namazın sonunda ya da ardından okunması önerilen maddeler.",
    foot: AKTARIM,
    groups: [
      ["Selâmdan önce", [["h20", "Her namazın sonunda, selâmdan önce"]]],
      [
        "Beş vakit namazdan sonra",
        [
          ["a1", "Fâtiha"],
          ["a2", "Âyet’el Kürsî"],
          ["x2", "Âl-i İmrân 18"],
          ["x1", "Âl-i İmrân 26-27"],
          ["a11", "Her namazdan sonra 7 defa"],
        ],
      ],
      [
        "Sıkıntı ve ihtiyaçta, namazdan sonra",
        [
          ["s2", "Beş vakit namazdan sonra 125 defa"],
          ["h1", "Farzdan sonra 19 defa, 19 gün"],
          ["x6", "Gece namazından veya farzdan sonra"],
        ],
      ],
    ],
  },
  gunluk: {
    name: "Günlük",
    icon: "📿",
    color: "#0d9488",
    desc: "Notunda her gün okunması önerilen maddeler. Hepsini okumak gerekmez; sana uygun olanı seçebilirsin.",
    foot: AKTARIM,
    groups: [
      [
        "Âyetler ve sûreler",
        [
          ["a1", "Her gün 41"],
          ["a3", "Hiç değilse günde bir defa"],
          ["a6", "Günde 313"],
          ["a11", "Her gün 41"],
          ["y2", "Her gün bir defa"],
        ],
      ],
      [
        "Tespih ve salâvat",
        [
          ["t1", "Günde 100"],
          ["t7", "Her biri günde 100"],
          ["z13", "Hiç olmazsa günde bir"],
        ],
      ],
    ],
  },
  cuma: {
    name: "Cuma",
    icon: "🕋",
    color: "#22c55e",
    desc: "Notunda cuma günü ya da gecesi geçen maddeler.",
    foot: AKTARIM,
    groups: [
      [
        "Cuma",
        [
          ["a11", "Cuma namazından sonra İhlâs ile birlikte 7 defa"],
          ["x8", "Tespih namazı; en az cuma geceleri önerilir"],
        ],
      ],
    ],
  },
};
export const KONU: Record<string, Bolum> = {
  huzur: {
    name: "Huzur ve sıkıntı",
    icon: "🕊️",
    color: "#14b8a6",
    desc: "Notunda iç sıkıntısı, dert ya da çaresizlik için önerilen maddeler.",
    foot: AKTARIM + " Bu bölüm tıbbi ya da psikolojik desteğin yerine geçmez.",
    groups: [
      [
        "İç sıkıntısı",
        [
          ["a5", "İnşirâh · günde 70"],
          ["d11", "Günde 100"],
          ["d10", "300 defa"],
          ["n9", "Başlangıç bölümünde, içe kapanıklar için 1800"],
        ],
      ],
      [
        "Dert ve zor durum",
        [
          ["h3", "Sıkıntıda ve zarurette"],
          ["s2", "Beş vakit namazdan sonra 125 defa"],
          ["h9", "Dünyevî bir işten dolayı, günde 500"],
          ["d4", "Haksız yere derde girenler için"],
          ["a4", "Sıkıntıda, işsizlikte ve tehlikede"],
        ],
      ],
    ],
  },
  peygamber: {
    name: "Peygamber duaları",
    icon: "🤲",
    color: "#f97316",
    desc: "Kur’ân’da peygamberlerin dilinden geçen dualar ve kitapta Hz. Muhammed’e nispet edilen dualar.",
    foot: "İkinci gruptaki dualar kitaptan aktarılmıştır; hadis eseri ve numarası henüz doğrulanmadı.",
    groups: [
      [
        "Kur’ân’da geçenler",
        [
          ["d3", "Hz. Âdem ve eşi · A’râf 7:23"],
          ["d5", "Hz. Nûh · Hûd 11:47"],
          ["d7", "Hz. İbrâhim · İbrâhim 14:40-41"],
          ["d10", "Hz. Mûsâ · Tâhâ 20:25-26"],
          ["d9", "Hz. Yûnus · Enbiyâ 21:87"],
          ["d17", "Hz. Zekeriyyâ · Enbiyâ 21:89"],
        ],
      ],
      [
        "Kitapta Hz. Muhammed’e nispet edilenler",
        [
          ["h11", "En çok yaptığı dua olarak aktarılır"],
          ["h21", "Uzun duasının özeti"],
          ["x6", "Tâif’te okuduğu dua"],
          ["i5", "Sık okuduğu istiğfarlardan"],
          ["z5", "İstiğfar duası"],
          ["t6", "Rükûdan kalkınca"],
          ["z30", "Senâ"],
          ["h20", "Muâz bin Cebel’e öğrettiği"],
          ["t2", "Cüveyriye’ye öğrettiği"],
          ["s3", "Eşine öğrettiği salâvat"],
        ],
      ],
    ],
  },
};
