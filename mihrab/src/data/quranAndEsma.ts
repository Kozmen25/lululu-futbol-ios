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
