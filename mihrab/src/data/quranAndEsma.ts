export interface SurahEntry {
  id: string;
  number: number;
  name: string;
  arabicName: string;
  ayahCount: number;
  category: 'namaz' | 'fazilet';
  arabic: string;
  transliteration: string;
  meaning: string;
}

export interface EsmaEntry {
  number: number;
  name: string;
  arabic: string;
  meaning: string;
  recommendedCount: number;
}

export interface DailyDuaEntry {
  id: string;
  title: string;
  occasion: string;
  arabic: string;
  transliteration: string;
  meaning: string;
}

export const QURAN_SURAHS: SurahEntry[] = [
  {
    id: 'fatiha',
    number: 1,
    name: 'Fâtiha Sûresi',
    arabicName: 'سُورَةُ الْفَاتِحَةِ',
    ayahCount: 7,
    category: 'namaz',
    arabic:
      'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيمِ ۝ اَلْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ اِيَّاكَ نَعْبُدُ وَاِيَّاكَ نَسْتَعِينُ ۝ اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ اَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ',
    transliteration:
      'Bismillâhirrahmânirrahîm. Elhamdü lillâhi rabbil’âlemîn. Errahmânirrahîm. Mâliki yevmiddîn. İyyâke na’büdü ve iyyâke neste’în. İhdinas-sırâtal müstakîm. Sırâtallezîne en’amte aleyhim ğayril-mağdûbi aleyhim veleddâllîn.',
    meaning:
      'Rahmân ve Rahîm olan Allah’ın adıyla. Hamd, âlemlerin Rabbi, Rahmân, Rahîm ve din gününün sahibi Allah’a mahsustur. Yalnız Sana ibadet eder ve yalnız Senden yardım dileriz. Bizi dosdoğru yola; kendilerine nimet verdiklerinin yoluna ilet, gazaba uğrayanların ve sapıtanların yoluna değil.',
  },
  {
    id: 'ayetel-kursi',
    number: 2,
    name: 'Âyetel Kürsî (Bakara 255)',
    arabicName: 'آيَةُ الْكُرْسِيِّ',
    ayahCount: 1,
    category: 'fazilet',
    arabic:
      'اَللَّهُ لَا اِلٰهَ اِلَّا هُوَ الْحَيُّ الْقَيُّومُۚ لَا تَاْخُذُهُ سِنَةٌ وَلَا نَوْمٌؕ لَهُ مَا فِي السَّمٰوَاتِ وَمَا فِي الْاَرْضِؕ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ اِلَّا بِاِذْنِهِؕ يَعْلَمُ مَا بَيْنَ اَيْدِيهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ اِلَّا بِمَا شَاءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوَاتِ وَالْاَرْضَۚ وَلَا يَؤُودُهُ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliteration:
      'Allâhü lâ ilâhe illâ hüvel hayyül kayyûm. Lâ te’huzühû sinetün velâ nevm. Lehû mâ fis-semâvâti vemâ fil ard. Men zellezî yeşfeu indehû illâ biiznih. Ya’lemü mâ beyne eydîhim vemâ halfehüm velâ yühîtûne bişey’in min ilmihî illâ bimâ şâe vesia kürsiyyühüs-semâvâti vel ard. Velâ yeûdühû hıfzuhümâ ve hüvel aliyyül azîm.',
    meaning:
      'Allah’tan başka hiçbir ilâh yoktur. O, daima diridir (Hayy), bütün varlıkların idaresini yürütendir (Kayyûm). O’nu ne uyuklama tutar ne de uyku. Göklerde ve yerde ne varsa hepsi O’nundur. İzni olmadan huzurunda kim şefaat edebilir? O, kullarının önlerindekini ve arkalarındakini bilir. Onlar O’nun ilminden, kendisinin dilediği kadarından başka bir şey kavrayamazlar. O’nun kürsüsü gökleri ve yeri kuşatmıştır; onları koruyup gözetmek O’na zor gelmez. O, yücedir, büyüktür.',
  },
  {
    id: 'fil',
    number: 105,
    name: 'Fîl Sûresi',
    arabicName: 'سُورَةُ الْفِيلِ',
    ayahCount: 5,
    category: 'namaz',
    arabic:
      'اَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِاَصْحَابِ الْفِيلِ ۝ اَلَمْ يَجْعَلْ كَيْدَهُمْ فِي تَضْلِيلٍ ۝ وَاَرْسَلَ عَلَيْهِمْ طَيْرًا اَبَابِيلَ ۝ تَرْمِيهِمْ بِحِجَارَةٍ مِنْ سِجِّيلٍ ۝ فَجَعَلَهُمْ كَعَصْفٍ مَاْكُولٍ',
    transliteration:
      'Elem tera keyfe feale rabbüke bi ashâbil fîl. Elem yec’al keydehüm fî tadlîl. Ve ersele aleyhim tayran ebâbîl. Termîhim bihicâratin min siccîl. Fecealehüm keasfin me’kûl.',
    meaning:
      'Rabbinin fil sahiplerine ne yaptığını görmedin mi? Onların tuzaklarını boşa çıkarmadı mı? Üzerlerine sürü sürü kuşlar gönderdi; o kuşlar onların üzerine pişmiş çamurdan taşlar atıyordu. Nihayet onları yenilmiş ekin yaprağına çevirdi.',
  },
  {
    id: 'kureys',
    number: 106,
    name: 'Kureyş Sûresi',
    arabicName: 'سُورَةُ قُرَيْشٍ',
    ayahCount: 4,
    category: 'namaz',
    arabic:
      'لِاِيلَافِ قُرَيْشٍ ۝ اِيلَافِهِمْ رِحْلَةَ الشِّتَاءِ وَالصَّيْفِ ۝ فَلْيَعْبُدُوا رَبَّ هٰذَا الْبَيْتِ ۝ اَلَّذِي اَطْعَمَهُمْ مِنْ جُوعٍ وَاٰمَنَهُمْ مِنْ خَوْفٍ',
    transliteration:
      'Liîlâfi Kureyş. Îlâfihim rıhleteş-şitâi vessayf. Felya’büdû rabbe hâzel beyt. Ellezî et’amehüm min cûin ve âmenehüm min havf.',
    meaning:
      'Kureyş’i ısındırıp alıştırdığı; onları kış ve yaz yolculuğuna alıştırdığı için, kendilerini açlıktan doyuran ve korkudan emin kılan şu Ev’in (Kâbe’nin) Rabbine kulluk etsinler.',
  },
  {
    id: 'maun',
    number: 107,
    name: 'Mâûn Sûresi',
    arabicName: 'سُورَةُ الْمَاعُونِ',
    ayahCount: 7,
    category: 'namaz',
    arabic:
      'اَرَاَيْتَ الَّذِي يُكَذِّبُ بِالدِّينِ ۝ فَذٰلِكَ الَّذِي يَدُعُّ الْيَتِيمَ ۝ وَلَا يَحُضُّ عَلٰى طَعَامِ الْمِسْكِينِ ۝ فَوَيْلٌ لِلْمُصَلِّينَ ۝ اَلَّذِينَ هُمْ عَنْ صَلَاتِهِمْ سَاهُونَ ۝ اَلَّذِينَ هُمْ يُرَاؤُونَ ۝ وَيَمْنَعُونَ الْمَاعُونَ',
    transliteration:
      'Eraeytellezî yükezzibü biddîn. Fezâlikellezî yedu’ul yetîm. Velâ yehuddu alâ taâmil miskîn. Feveylün lil musallîn. Ellezîne hüm an salâtihim sâhûn. Ellezîne hüm yürâûn. Ve yemneûnel mâûn.',
    meaning:
      'Dini yalanlayanı gördün mü? İşte o, yetimi itip kakar; yoksulu doyurmaya teşvik etmez. Yazıklar olsun o namaz kılanlara ki, onlar namazlarını ciddiye almazlar, gösteriş yaparlar ve en ufak bir yardımı bile esirgerler.',
  },
  {
    id: 'kevser',
    number: 108,
    name: 'Kevser Sûresi',
    arabicName: 'سُورَةُ الْكَوْثَرِ',
    ayahCount: 3,
    category: 'namaz',
    arabic:
      'اِنَّا اَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ اِنَّ شَانِئَكَ هُوَ الْاَبْتَرُ',
    transliteration:
      'İnnâ a’taynâkel kevser. Fesalli lirabbike venhar. İnne şânieke hüvel ebter.',
    meaning:
      'Şüphesiz biz sana Kevser’i verdik. O hâlde Rabbin için namaz kıl ve kurban kes. Asıl soyu kesik olan, sana kin besleyendir.',
  },
  {
    id: 'kafirun',
    number: 109,
    name: 'Kâfirûn Sûresi',
    arabicName: 'سُورَةُ الْكَافِرُونَ',
    ayahCount: 6,
    category: 'namaz',
    arabic:
      'قُلْ يَا اَيُّهَا الْكَافِرُونَ ۝ لَا اَعْبُدُ مَا تَعْبُدُونَ ۝ وَلَا اَنْتُمْ عَابِدُونَ مَا اَعْبُدُ ۝ وَلَا اَنَا عَابِدٌ مَا عَبَدْتُمْ ۝ وَلَا اَنْتُمْ عَابِدُونَ مَا اَعْبُدُ ۝ لَكُمْ دِينُكُمْ وَلِيَ دِينِ',
    transliteration:
      'Kul yâ eyyühel kâfirûn. Lâ a’büdü mâ ta’büdûn. Velâ entüm âbidûne mâ a’büd. Velâ ene âbidün mâ abedtüm. Velâ entüm âbidûne mâ a’büd. Leküm dînüküm veliye dîn.',
    meaning:
      'De ki: Ey kâfirler! Ben sizin taptıklarınıza tapmam. Siz de benim ibadet ettiğime ibadet edecek değilsiniz. Sizin dininiz size, benim dinim banadır.',
  },
  {
    id: 'nasr',
    number: 110,
    name: 'Nasr Sûresi',
    arabicName: 'سُورَةُ النَّصْرِ',
    ayahCount: 3,
    category: 'namaz',
    arabic:
      'اِذَا جَاءَ نَصْرُ اللَّهِ وَالْفَتْحُ ۝ وَرَاَيْتَ النَّاسَ يَدْخُلُونَ فِي دِينِ اللَّهِ اَفْوَاجًا ۝ فَسَبِّحْ بِحَمْدِ رَبِّكَ وَاسْتَغْفِرْهُ اِنَّهُ كَانَ تَوَّابًا',
    transliteration:
      'İzâ câe nasrullâhi vel feth. Ve raeytennâse yedhulûne fî dînillâhi efvâcâ. Fesebbih bihamdi rabbike vestağfirh. İnnehû kâne tevvâbâ.',
    meaning:
      'Allah’ın yardımı ve fetih geldiği, insanların bölük bölük Allah’ın dinine girdiğini gördüğün zaman, Rabbini hamd ile tesbih et ve O’ndan bağışlanma dile. Şüphesiz O, tövbeleri çokça kabul edendir.',
  },
  {
    id: 'ihlas',
    number: 112,
    name: 'İhlâs Sûresi',
    arabicName: 'سُورَةُ الْاِخْلَاصِ',
    ayahCount: 4,
    category: 'namaz',
    arabic:
      'قُلْ هُوَ اللَّهُ اَحَدٌ ۝ اَللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا اَحَدٌ',
    transliteration:
      'Kul hüvallâhü ehad. Allâhüs-samed. Lem yelid ve lem yûled. Ve lem yekün lehû küfüven ehad.',
    meaning:
      'De ki: O, Allah’tır, bir tektir. Allah Samed’dir (her şey O’na muhtaçtır, O hiçbir şeye muhtaç değildir). O doğurmamıştır ve doğurulmamıştır. Hiçbir şey O’nun dengi değildir.',
  },
  {
    id: 'felak',
    number: 113,
    name: 'Felak Sûresi',
    arabicName: 'سُورَةُ الْفَلَقِ',
    ayahCount: 5,
    category: 'namaz',
    arabic:
      'قُلْ اَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ',
    transliteration:
      'Kul eûzü birabbil felak. Min şerri mâ halak. Ve min şerri ğâsikın izâ vekab. Ve min şerrin-neffâsâti fil ukad. Ve min şerri hâsidin izâ hased.',
    meaning:
      'De ki: Yarattığı şeylerin şerrinden, karanlığı çöktüğü zaman gecenin şerrinden, düğümlere üfleyenlerin şerrinden ve haset ettiği zaman hasetçinin şerrinden sabahın Rabbine sığınırım.',
  },
  {
    id: 'nas',
    number: 114,
    name: 'Nâs Sûresi',
    arabicName: 'سُورَةُ النَّاسِ',
    ayahCount: 6,
    category: 'namaz',
    arabic:
      'قُلْ اَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ اِلٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ اَلَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliteration:
      'Kul eûzü birabbinnâs. Melikinnâs. İlâhinnâs. Min şerril vesvâsil hannâs. Ellezî yüvesvisü fî sudûrinnâs. Minel cinneti vennâs.',
    meaning:
      'De ki: Cinlerden ve insanlardan olup insanların kalplerine vesvese veren sinsi vesvesecinin şerrinden; insanların Rabbine, insanların Melikine, insanların İlâhına sığınırım.',
  },
  {
    id: 'insirah',
    number: 94,
    name: 'İnşirâh Sûresi',
    arabicName: 'سُورَةُ الشَّرْحِ',
    ayahCount: 8,
    category: 'fazilet',
    arabic:
      'اَلَمْ نَشْرَحْ لَكَ صَدْرَكَ ۝ وَوَضَعْنَا عَنْكَ وِزْرَكَ ۝ اَلَّذِي اَنْقَضَ ظَهْرَكَ ۝ وَرَفَعْنَا لَكَ ذِكْرَكَ ۝ فَاِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ اِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ فَاِذَا فَرَغْتَ فَانْصَبْ ۝ وَاِلٰى رَبِّكَ فَارْغَبْ',
    transliteration:
      'Elem neşrah leke sadrak. Ve vada’nâ anke vizrak. Ellezî enkada zahrak. Ve rafa’nâ leke zikrak. Feinne meal usri yüsrâ. İnne meal usri yüsrâ. Feizâ ferağte fensab. Ve ilâ rabbike ferğab.',
    meaning:
      'Senin göğsünü açıp genişletmedik mi? Belini büken yükünü senden indirmedik mi? Senin şanını yüceltmedik mi? Şüphesiz güçlükle beraber bir kolaylık vardır. Gerçekten güçlükle beraber bir kolaylık vardır. Öyleyse bir işi bitirince diğerine koyul ve yalnız Rabbine yönel.',
  },
];

export const ESMAUL_HUSNA: EsmaEntry[] = [
  { number: 1, name: 'Allâh', arabic: 'اللَّهُ', meaning: 'Bütün kemal sıfatları kendinde toplayan tek ilâh.', recommendedCount: 66 },
  { number: 2, name: 'Er-Rahmân', arabic: 'الرَّحْمٰنُ', meaning: 'Dünyada bütün varlıklara merhamet eden.', recommendedCount: 298 },
  { number: 3, name: 'Er-Rahîm', arabic: 'الرَّحِيمُ', meaning: 'Ahirette müminlere sonsuz merhamet eden.', recommendedCount: 258 },
  { number: 4, name: 'El-Melik', arabic: 'الْمَلِكُ', meaning: 'Mülkün ve bütün kâinatın gerçek sahibi.', recommendedCount: 90 },
  { number: 5, name: 'El-Kuddûs', arabic: 'الْقُدُّوسُ', meaning: 'Her türlü eksiklik ve kusurdan münezzeh.', recommendedCount: 170 },
  { number: 6, name: 'Es-Selâm', arabic: 'السَّلَامُ', meaning: 'Esenlik, huzur ve selâmet kaynağı.', recommendedCount: 131 },
  { number: 7, name: 'El-Mü’min', arabic: 'الْمُؤْمِنُ', meaning: 'Gönüllere iman ve güven veren.', recommendedCount: 136 },
  { number: 8, name: 'El-Müheymin', arabic: 'الْمُهَيْمِنُ', meaning: 'Her şeyi görüp gözeten ve koruyan.', recommendedCount: 145 },
  { number: 9, name: 'El-Azîz', arabic: 'الْعَزِيزُ', meaning: 'Mutlak güç, izzet ve galibiyet sahibi.', recommendedCount: 94 },
  { number: 10, name: 'El-Cebbâr', arabic: 'الْجَبَّارُ', meaning: 'Kırılan gönülleri onaran, dilediğini yaptıran.', recommendedCount: 206 },
  { number: 11, name: 'El-Hâlık', arabic: 'الْخَالِقُ', meaning: 'Her şeyi yoktan var eden yaratıcı.', recommendedCount: 731 },
  { number: 12, name: 'El-Gaffâr', arabic: 'الْغَفَّارُ', meaning: 'Günahları çokça örten ve bağışlayan.', recommendedCount: 1281 },
  { number: 13, name: 'El-Vehhâb', arabic: 'الْوَهَّابُ', meaning: 'Karşılıksız bolca nimet ihsan eden.', recommendedCount: 14 },
  { number: 14, name: 'Er-Rezzâk', arabic: 'الرَّزَّاقُ', meaning: 'Bütün canlıların rızkını veren.', recommendedCount: 308 },
  { number: 15, name: 'El-Fettâh', arabic: 'الْفَتَّاحُ', meaning: 'Her türlü hayır ve rahmet kapılarını açan.', recommendedCount: 489 },
  { number: 16, name: 'El-Alîm', arabic: 'الْعَلِيمُ', meaning: 'Gizli ve açık her şeyi hakkıyla bilen.', recommendedCount: 150 },
  { number: 17, name: 'El-Latîf', arabic: 'اللَّطِيفُ', meaning: 'Lütuf ve ihsanı ince, kullarına şefkatli.', recommendedCount: 129 },
  { number: 18, name: 'El-Halîm', arabic: 'الْحَلِيمُ', meaning: 'Cezalandırmada acele etmeyen, yumuşak huylu.', recommendedCount: 88 },
  { number: 19, name: 'El-Gafûr', arabic: 'الْغَفُورُ', meaning: 'Affı ve mağfireti sonsuz olan.', recommendedCount: 1286 },
  { number: 20, name: 'Eş-Şekûr', arabic: 'الشَّكُورُ', meaning: 'Az amele çok mükâfat veren.', recommendedCount: 526 },
  { number: 21, name: 'El-Hafîz', arabic: 'الْحَفِيظُ', meaning: 'Her şeyi koruyup muhafaza eden.', recommendedCount: 998 },
  { number: 22, name: 'El-Kerîm', arabic: 'الْكَرِيمُ', meaning: 'Cömertliği ve ikramı sınırsız olan.', recommendedCount: 270 },
  { number: 23, name: 'El-Mucîb', arabic: 'الْمُجِيبُ', meaning: 'Dualara ve yakarışlara icabet eden.', recommendedCount: 55 },
  { number: 24, name: 'El-Hakîm', arabic: 'الْحَكِيمُ', meaning: 'Her işi hikmetli ve yerli yerinde olan.', recommendedCount: 78 },
  { number: 25, name: 'El-Vedûd', arabic: 'الْوَدُودُ', meaning: 'Kullarını çok seven ve sevilmeye en lâyık olan.', recommendedCount: 20 },
  { number: 26, name: 'El-Vekîl', arabic: 'الْوَكِيلُ', meaning: 'Kendisine tevekkül edenlerin işini en güzel gören.', recommendedCount: 66 },
  { number: 27, name: 'El-Hayy', arabic: 'الْحَيُّ', meaning: 'Ezeli ve ebedi hayat sahibi, daima diri.', recommendedCount: 18 },
  { number: 28, name: 'El-Kayyûm', arabic: 'الْقَيُّومُ', meaning: 'Kendi zatıyla kaim olan, kâinatı ayakta tutan.', recommendedCount: 156 },
  { number: 29, name: 'El-Afüvv', arabic: 'الْعَفُوُّ', meaning: 'Günahları tamamen silip affeden.', recommendedCount: 156 },
  { number: 30, name: 'En-Nûr', arabic: 'النُّورُ', meaning: 'Gökleri, yeri ve gönülleri nurlandıran.', recommendedCount: 256 },
  { number: 31, name: 'El-Hâdî', arabic: 'الْهَادِي', meaning: 'Doğru yolu gösteren, hidayet veren.', recommendedCount: 20 },
  { number: 32, name: 'Es-Sabûr', arabic: 'الصَّبُورُ', meaning: 'Sonsuz sabır sahibi olan.', recommendedCount: 298 },
];

export const DAILY_DUAS: DailyDuaEntry[] = [
  {
    id: 'rabbena',
    title: 'Rabbenâ Âtinâ Duası',
    occasion: 'Namaz Sonrası & Her Vakit',
    arabic:
      'رَبَّنَا اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration:
      'Rabbenâ âtinâ fiddünyâ haseneten ve fil âhirati haseneten ve kınâ azâbennâr.',
    meaning:
      'Ey Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.',
  },
  {
    id: 'seyyidul-istigfar',
    title: 'Seyyidü’l-İstiğfâr',
    occasion: 'Sabah & Akşam',
    arabic:
      'اَللَّهُمَّ اَنْتَ رَبِّي لَا اِلٰهَ اِلَّا اَنْتَ خَلَقْتَنِي وَاَنَا عَبْدُكَ وَاَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ',
    transliteration:
      'Allâhümme ente rabbî lâ ilâhe illâ ente halaktenî ve ene abdüke ve ene alâ ahdike ve va’dike mesteta’tü...',
    meaning:
      'Allah’ım! Sen benim Rabbimsin, Senden başka ilâh yoktur. Beni Sen yarattın ve ben Senin kulunum. Gücüm yettiğince Sana verdiğim söz üzereyim.',
  },
  {
    id: 'sifa',
    title: 'Şifa Duası',
    occasion: 'Hastalık & Sıkıntı Anında',
    arabic:
      'اَذْهِبِ الْبَاْسَ رَبَّ النَّاسِ وَاشْفِ اَنْتَ الشَّافِي لَا شِفَاءَ اِلَّا شِفَاؤُكَ شِفَاءً لَا يُغَادِرُ سَقَمًا',
    transliteration:
      'Ezhibil be’se rabben-nâs, veşfi enteş-şâfî, lâ şifâe illâ şifâüke, şifâen lâ yuğâdiru sekamâ.',
    meaning:
      'Ey insanların Rabbi! Sıkıntıyı gider, şifa ver; şifa veren ancak Sensin. Senin şifandan başka şifa yoktur; hiçbir hastalık izi bırakmayan bir şifa nasip eyle.',
  },
  {
    id: 'bereket',
    title: 'Rızık & İş Kolaylığı Duası',
    occasion: 'Güne Başlarken',
    arabic:
      'رَبِّ يَسِّرْ وَلَا تُعَسِّرْ رَبِّ تَمِّمْ بِالْخَيْرِ',
    transliteration: 'Rabbi yessir velâ tüassir, Rabbi temmim bil hayr.',
    meaning:
      'Rabbim! Kolaylaştır, zorlaştırma; Rabbim! Hayırla sonuçlandır.',
  },
];
