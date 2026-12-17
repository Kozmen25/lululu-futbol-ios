export interface DailyLeafContent {
  verse: string;
  verseSource: string;
  hadith: string;
  hadithSource: string;
  dua: string;
  wisdom: string;
  wisdomAuthor: string;
}

export interface ReligiousDay {
  id: string;
  title: string;
  hijriDate: string;
  date: string; // YYYY-MM-DD
  category: 'kandil' | 'bayram' | 'mubarek';
  description: string;
}

export interface ZikirPreset {
  id: string;
  name: string;
  arabic: string;
  meaning: string;
  defaultTarget: number;
}

export const DAILY_LEAF_ENTRIES: DailyLeafContent[] = [
  {
    verse: 'Şüphesiz namaz, müminler üzerine vakitleri belirlenmiş bir farzdır.',
    verseSource: 'Nisâ Sûresi, 103',
    hadith: 'Amellerin Allah’a en sevimli olanı, az da olsa devamlı yapılanıdır.',
    hadithSource: 'Buhârî, Rikâk 18; Müslim, Müsâfirîn 218',
    dua: 'Allah’ım! Seni anmak, Sana şükretmek ve Sana en güzel şekilde ibadet etmek için bana yardım eyle.',
    wisdom: 'Vaktini koruyan, ömrünü ve kalbini korumuş olur.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Bilesiniz ki, kalpler ancak Allah’ı anmakla huzur bulur.',
    verseSource: 'Ra’d Sûresi, 28',
    hadith: 'Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.',
    hadithSource: 'Buhârî, İlim 11; Müslim, Cihâd 6',
    dua: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver ve bizi ateş azabından koru.',
    wisdom: 'Kalp ne ile meşgul olursa, ömür onun rengini alır.',
    wisdomAuthor: 'İmâm-ı Rabbânî (k.s.)',
  },
  {
    verse: 'Şüphesiz güçlükle beraber bir kolaylık vardır. Gerçekten, güçlükle beraber bir kolaylık vardır.',
    verseSource: 'İnşirâh Sûresi, 5-6',
    hadith: 'İnsanların en hayırlısı, insanlara en faydalı olanıdır.',
    hadithSource: 'Taberânî, el-Mu’cemü’l-Evsat',
    dua: 'Allah’ım! Faydasız ilimden, ürpermeyen kalpten, doymayan nefisten ve kabul olunmayan duadan Sana sığınırım.',
    wisdom: 'Sabır, acıya katlanmak değil; fırtınanın içinde de yönünü kaybetmemektir.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Rabbim! Göğsüme genişlik ver, işimi bana kolaylaştır.',
    verseSource: 'Tâhâ Sûresi, 25-26',
    hadith: 'Güzel söz sadakadır.',
    hadithSource: 'Buhârî, Edeb 34; Müslim, Zekât 56',
    dua: 'Rabbim! Beni ve soyumdan gelecekleri namazı dosdoğru kılanlardan eyle; duamı kabul buyur.',
    wisdom: 'Gönül kırmak kolay, yapmak zordur; sözü tartarak konuşan selâmet bulur.',
    wisdomAuthor: 'Yûnus Emre',
  },
  {
    verse: 'Ey iman edenler! Sabır ve namaz ile Allah’tan yardım isteyin. Şüphesiz Allah sabredenlerle beraberdir.',
    verseSource: 'Bakara Sûresi, 153',
    hadith: 'Müminin durumu ne hoştur! Her hâli kendisi için hayırlıdır: Bollukta şükreder, darlıkta sabreder.',
    hadithSource: 'Müslim, Zühd 64',
    dua: 'Allah’ım! Kalplerimizi dinin üzere sabit kıl ve bizleri dosdoğru yoldan ayırma.',
    wisdom: 'Şükür nimeti artırır, kanaat gönlü zenginleştirir.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Kullarım sana beni sorarlarsa, bilsinler ki ben şüphesiz onlara çok yakınım. Bana dua ettiğinde dua edenin duasına karşılık veririm.',
    verseSource: 'Bakara Sûresi, 186',
    hadith: 'Kim Allah’a ve ahiret gününe iman ediyorsa ya hayır söylesin ya da sussun.',
    hadithSource: 'Buhârî, Edeb 31; Müslim, Îmân 74',
    dua: 'Allah’ım! Bize hakkı hak olarak göster ve ona uymayı nasip et; bâtılı bâtıl olarak göster ve ondan sakınmayı nasip et.',
    wisdom: 'İhlas, yapılan ameli yalnızca Allah rızası için yapmaktır.',
    wisdomAuthor: 'İmâm-ı Gazâlî (rh.a.)',
  },
  {
    verse: 'Eğer şükrederseniz, elbette size nimetimi artırırım.',
    verseSource: 'İbrâhîm Sûresi, 7',
    hadith: 'Bir kimsenin Müslüman kardeşine güler yüz göstermesi sadakadır.',
    hadithSource: 'Tirmizî, Birr 36',
    dua: 'Allah’ım! Senden hidayet, takva, iffet ve gönül zenginliği dilerim.',
    wisdom: 'Her yeni gün, yeni bir başlangıç ve taze bir tevbe fırsatıdır.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Allah, hiçbir kimseye gücünün yeteceğinden başkasını yüklemez.',
    verseSource: 'Bakara Sûresi, 286',
    hadith: 'Merhamet etmeyene merhamet olunmaz.',
    hadithSource: 'Buhârî, Edeb 18; Müslim, Fezâil 65',
    dua: 'Rabbimiz! Bizi doğru yola ilettikten sonra kalplerimizi eğriltme. Bize katından rahmet bağışla.',
    wisdom: 'Tevazu, insanı küçültmez; aksine gönüllerde yüceltir.',
    wisdomAuthor: 'Mevlânâ Celâleddîn-i Rûmî',
  },
  {
    verse: 'Sen kötülüğü en güzel olan davranışla sav; o zaman seninle arasında düşmanlık bulunan kimse, sanki sıcak bir dost oluverir.',
    verseSource: 'Fussilet Sûresi, 34',
    hadith: 'Sizden biriniz kendisi için arzu edip istediği şeyi, din kardeşi için de istemedikçe hakiki iman etmiş olmaz.',
    hadithSource: 'Buhârî, Îmân 7; Müslim, Îmân 71',
    dua: 'Allah’ım! İşlerimizin sonunu güzel eyle, bizi dünya sıkıntısından ve ahiret azabından muhafaza eyle.',
    wisdom: 'İyilik yapıp unutmak, olgunluğun en güzel nişanesidir.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Nerede olursanız olun, O sizinle beraberdir. Allah yaptıklarınızı görendir.',
    verseSource: 'Hadîd Sûresi, 4',
    hadith: 'Temizlik imanın yarısıdır.',
    hadithSource: 'Müslim, Tahâret 1',
    dua: 'Allah’ım! Bedenime, kulağıma ve gözüme afiyet ver; Senden başka ilâh yoktur.',
    wisdom: 'Bedenin temizliği su ile, kalbin temizliği zikir ve tövbe iledir.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Kim Allah’a dayanıp güvenirse, Allah ona yeter.',
    verseSource: 'Talâk Sûresi, 3',
    hadith: 'İki nimet vardır ki insanların çoğu onların kıymetini bilmez: Sağlık ve boş vakit.',
    hadithSource: 'Buhârî, Rikâk 1',
    dua: 'Allah’ım! Tembellikten, acizlikten, üzüntüden ve borç yükünden Sana sığınırım.',
    wisdom: 'Tedbir kuldan, takdir Allah’tandır; tevekkül sebeplere sarıldıktan sonra başlar.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'De ki: Rabbim, ilmimi artır.',
    verseSource: 'Tâhâ Sûresi, 114',
    hadith: 'Kim ilim tahsil etmek için bir yola girerse, Allah ona cennet yolunu kolaylaştırır.',
    hadithSource: 'Müslim, Zikir 39',
    dua: 'Allah’ım! Bana öğrettiğin şeylerden faydalanmayı nasip et, bana fayda verecek ilmi öğret ve ilmimi artır.',
    wisdom: 'Amel edilmeyen ilim, meyvesiz ağaca benzer.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Rabbimiz! Bizi, anne-babamızı ve bütün müminleri hesap gününde bağışla.',
    verseSource: 'İbrâhîm Sûresi, 41',
    hadith: 'Allah’ın rızası anne ve babanın rızasındadır.',
    hadithSource: 'Tirmizî, Birr 3',
    dua: 'Rabbim! Küçüklüğümde beni sevgi ve şefkatle yetiştirdikleri gibi Sen de anne ve babama merhamet et.',
    wisdom: 'Anne-babanın duası, evladın yolunu aydınlatan en parlak kandildir.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'Öyleyse yalnız beni anın ki ben de sizi anayım. Bana şükredin, sakın nankörlük etmeyin.',
    verseSource: 'Bakara Sûresi, 152',
    hadith: 'Sözlerin Allah’a en sevimli olanı dörttür: Sübhânallah, Elhamdülillah, Lâ ilâhe illallah, Allahu Ekber.',
    hadithSource: 'Müslim, Âdâb 12',
    dua: 'Allah’ım! Verdiğin nimetlerin zeval bulmasından ve afiyetinin elden gitmesinden Sana sığınırım.',
    wisdom: 'Dilini zikre alıştıranın kalbi gafletten uyanır.',
    wisdomAuthor: 'İmâm-ı Rabbânî (k.s.)',
  },
  {
    verse: 'Namazı dosdoğru kılın, zekâtı verin ve rükû edenlerle birlikte rükû edin.',
    verseSource: 'Bakara Sûresi, 43',
    hadith: 'Namaz dinin direğidir.',
    hadithSource: 'Beyhakî, Şuabü’l-Îmân',
    dua: 'Allah’ım! Namazlarımızı huşû ile kılmayı, dualarımızı gönülden yapmayı bizlere nasip eyle.',
    wisdom: 'Namaz, kulun günde beş defa dünyadan sıyrılıp Rabbine yönelişidir.',
    wisdomAuthor: 'Hikmetli Söz',
  },
  {
    verse: 'İyilik ve takva hususunda yardımlaşın; günah ve düşmanlık yolunda yardımlaşmayın.',
    verseSource: 'Mâide Sûresi, 2',
    hadith: 'Bir hayra vesile olan, onu bizzat yapan gibidir.',
    hadithSource: 'Müslim, İmâre 133',
    dua: 'Allah’ım! Bizi hayrın anahtarı, şerrin kilidi eyle.',
    wisdom: 'Paylaşılan hayır eksilmez; bereketlenerek çoğalır.',
    wisdomAuthor: 'Hikmetli Söz',
  },
];

export const RELIGIOUS_DAYS: ReligiousDay[] = [
  // 2026
  {
    id: '2026-mirac',
    title: 'Miraç Kandili',
    hijriDate: '26 Receb 1447',
    date: '2026-01-15',
    category: 'kandil',
    description: 'Beş vakit namazın ümmete hediye edildiği mübarek gece.',
  },
  {
    id: '2026-berat',
    title: 'Berat Kandili',
    hijriDate: '14 Şaban 1447',
    date: '2026-02-02',
    category: 'kandil',
    description: 'Ramazan’ın müjdecisi, af ve mağfiret gecesi.',
  },
  {
    id: '2026-ramazan',
    title: 'Ramazan Başlangıcı',
    hijriDate: '1 Ramazan 1447',
    date: '2026-02-19',
    category: 'mubarek',
    description: 'On bir ayın sultanı mübarek Ramazan-ı Şerif’in ilk günü.',
  },
  {
    id: '2026-kadir',
    title: 'Kadir Gecesi',
    hijriDate: '27 Ramazan 1447',
    date: '2026-03-16',
    category: 'kandil',
    description: 'Bin aydan daha hayırlı mübarek gece.',
  },
  {
    id: '2026-ramazan-bayrami',
    title: 'Ramazan Bayramı (1. Gün)',
    hijriDate: '1 Şevval 1447',
    date: '2026-03-20',
    category: 'bayram',
    description: 'Mübarek Ramazan Bayramı’nın birinci günü.',
  },
  {
    id: '2026-kurban-bayrami',
    title: 'Kurban Bayramı (1. Gün)',
    hijriDate: '10 Zilhicce 1447',
    date: '2026-05-27',
    category: 'bayram',
    description: 'Mübarek Kurban Bayramı’nın birinci günü.',
  },
  {
    id: '2026-hicri-yilbasi',
    title: 'Hicri Yılbaşı',
    hijriDate: '1 Muharrem 1448',
    date: '2026-06-16',
    category: 'mubarek',
    description: '1448 Hicri yılının başlangıcı.',
  },
  {
    id: '2026-asure',
    title: 'Aşure Günü',
    hijriDate: '10 Muharrem 1448',
    date: '2026-06-25',
    category: 'mubarek',
    description: 'Muharrem ayının bereketli onuncu günü.',
  },
  {
    id: '2026-mevlid',
    title: 'Mevlid Kandili',
    hijriDate: '11 Rebîülevvel 1448',
    date: '2026-08-24',
    category: 'kandil',
    description: 'Peygamber Efendimiz (s.a.v.)’in dünyayı teşrif gecesi.',
  },
  {
    id: '2026-uc-aylar',
    title: 'Üç Ayların Başlangıcı & Regaib',
    hijriDate: '1 Receb 1448',
    date: '2026-12-10',
    category: 'kandil',
    description: 'Receb, Şaban ve Ramazan manevi ikliminin başlangıcı.',
  },
  // 2027
  {
    id: '2027-mirac',
    title: 'Miraç Kandili',
    hijriDate: '26 Receb 1448',
    date: '2027-01-04',
    category: 'kandil',
    description: 'İsra ve Miraç mucizesinin yaşandığı mübarek gece.',
  },
  {
    id: '2027-berat',
    title: 'Berat Kandili',
    hijriDate: '14 Şaban 1448',
    date: '2027-01-22',
    category: 'kandil',
    description: 'Rahmet, mağfiret ve arınma gecesi.',
  },
  {
    id: '2027-ramazan',
    title: 'Ramazan Başlangıcı',
    hijriDate: '1 Ramazan 1448',
    date: '2027-02-08',
    category: 'mubarek',
    description: 'On bir ayın sultanı Ramazan-ı Şerif’in ilk günü.',
  },
  {
    id: '2027-kadir',
    title: 'Kadir Gecesi',
    hijriDate: '27 Ramazan 1448',
    date: '2027-03-05',
    category: 'kandil',
    description: 'Kur’an-ı Kerim’in indirilmeye başlandığı mübarek gece.',
  },
  {
    id: '2027-ramazan-bayrami',
    title: 'Ramazan Bayramı (1. Gün)',
    hijriDate: '1 Şevval 1448',
    date: '2027-03-09',
    category: 'bayram',
    description: 'Mübarek Ramazan Bayramı’nın birinci günü.',
  },
  {
    id: '2027-kurban-arefe',
    title: 'Kurban Bayramı Arefesi',
    hijriDate: '9 Zilhicce 1448',
    date: '2027-05-15',
    category: 'mubarek',
    description: 'Teşrik tekbirlerinin başladığı mübarek arefe günü.',
  },
  {
    id: '2027-kurban-bayrami',
    title: 'Kurban Bayramı (1. Gün)',
    hijriDate: '10 Zilhicce 1448',
    date: '2027-05-16',
    category: 'bayram',
    description: 'Mübarek Kurban Bayramı’nın birinci günü.',
  },
  {
    id: '2027-hicri-yilbasi',
    title: 'Hicri Yılbaşı',
    hijriDate: '1 Muharrem 1449',
    date: '2027-06-06',
    category: 'mubarek',
    description: '1449 Hicri yılının başlangıcı.',
  },
  {
    id: '2027-asure',
    title: 'Aşure Günü',
    hijriDate: '10 Muharrem 1449',
    date: '2027-06-15',
    category: 'mubarek',
    description: 'Muharrem ayının onuncu günü.',
  },
  {
    id: '2027-mevlid',
    title: 'Mevlid Kandili',
    hijriDate: '11 Rebîülevvel 1449',
    date: '2027-08-14',
    category: 'kandil',
    description: 'Peygamber Efendimiz (s.a.v.)’in velâdet gecesi.',
  },
  {
    id: '2027-uc-aylar',
    title: 'Üç Ayların Başlangıcı',
    hijriDate: '1 Receb 1449',
    date: '2027-11-29',
    category: 'mubarek',
    description: 'Mübarek Üç Ayların başlangıcı.',
  },
  {
    id: '2027-regaib',
    title: 'Regaib Kandili',
    hijriDate: '4 Receb 1449',
    date: '2027-12-02',
    category: 'kandil',
    description: 'Receb ayının ilk cuma gecesi.',
  },
  // 2028
  {
    id: '2028-ramazan',
    title: 'Ramazan Başlangıcı',
    hijriDate: '1 Ramazan 1449',
    date: '2028-01-28',
    category: 'mubarek',
    description: 'Mübarek Ramazan-ı Şerif’in ilk günü.',
  },
  {
    id: '2028-ramazan-bayrami',
    title: 'Ramazan Bayramı (1. Gün)',
    hijriDate: '1 Şevval 1449',
    date: '2028-02-27',
    category: 'bayram',
    description: 'Mübarek Ramazan Bayramı’nın birinci günü.',
  },
  {
    id: '2028-kurban-bayrami',
    title: 'Kurban Bayramı (1. Gün)',
    hijriDate: '10 Zilhicce 1449',
    date: '2028-05-05',
    category: 'bayram',
    description: 'Mübarek Kurban Bayramı’nın birinci günü.',
  },
];

export const ZIKIR_PRESETS: ZikirPreset[] = [
  {
    id: 'subhanallah',
    name: 'Sübhânallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    meaning: 'Allah tüm noksan sıfatlardan münezzehtir.',
    defaultTarget: 33,
  },
  {
    id: 'elhamdulillah',
    name: 'Elhamdülillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    meaning: 'Bütün hamd ve övgüler Allah’a mahsustur.',
    defaultTarget: 33,
  },
  {
    id: 'allahuekber',
    name: 'Allahu Ekber',
    arabic: 'اللَّهُ أَكْبَرُ',
    meaning: 'Allah en büyüktür.',
    defaultTarget: 33,
  },
  {
    id: 'kelime-i-tevhid',
    name: 'Lâ ilâhe illallah',
    arabic: 'لَا إِلٰهَ إِلَّا اللَّهُ',
    meaning: 'Allah’tan başka ilâh yoktur.',
    defaultTarget: 100,
  },
  {
    id: 'istigfar',
    name: 'Estağfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    meaning: 'Yüce Allah’tan bağışlanma dilerim.',
    defaultTarget: 100,
  },
  {
    id: 'salavat',
    name: 'Salavât-ı Şerîfe',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ',
    meaning: 'Allah’ım, Efendimiz Muhammed’e salât ve selâm eyle.',
    defaultTarget: 100,
  },
  {
    id: 'serbest',
    name: 'Serbest Zikir',
    arabic: 'ذِكْرُ اللَّهِ',
    meaning: 'Hedefsiz veya özel zikir sayacı.',
    defaultTarget: 0,
  },
];

export function getDailyLeafContent(date: Date): DailyLeafContent {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const index = Math.abs(dayOfYear) % DAILY_LEAF_ENTRIES.length;
  return DAILY_LEAF_ENTRIES[index];
}
