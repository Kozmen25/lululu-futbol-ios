// Bildirimlerde gösterilen kısa ayet mealleri ve sahih hadisler.
// Ayetler: anlamı kısaltılarak verilmiştir, sûre/ayet numarasıyla.
// Hadisler: yalnızca Buhârî, Müslim ve Ebû Dâvûd/Tirmizî'deki bilinen sahih rivayetler.

export interface NotifQuote {
  text: string;
  source: string; // ör. "Bakara 2/45" veya "Hadis-i Şerif (Buhârî, Müslim)"
}

export const AYET_QUOTES: NotifQuote[] = [
  { text: 'Namaz, müminlere belirli vakitlerde farz kılınmıştır.', source: 'Nisâ 4/103' },
  { text: 'Sabır ve namazla Allah’tan yardım isteyin.', source: 'Bakara 2/45' },
  { text: 'Şüphesiz namaz, hayâsızlıktan ve kötülükten alıkoyar.', source: 'Ankebût 29/45' },
  { text: 'Namazlara ve orta namaza devam edin.', source: 'Bakara 2/238' },
  { text: 'Bilin ki kalpler ancak Allah’ı anmakla huzur bulur.', source: 'Ra‘d 13/28' },
  { text: 'Beni anın ki ben de sizi anayım.', source: 'Bakara 2/152' },
  { text: 'Gündüzün iki ucunda ve gecenin ilk saatlerinde namaz kıl; iyilikler kötülükleri giderir.', source: 'Hûd 11/114' },
  { text: 'Müminler kurtuluşa ermiştir; onlar namazlarında huşû içindedirler.', source: 'Mü’minûn 23/1-2' },
  { text: 'Şüphesiz güçlükle beraber bir kolaylık vardır.', source: 'İnşirâh 94/6' },
  { text: 'Allah kimseye gücünün yetmeyeceği bir yük yüklemez.', source: 'Bakara 2/286' },
  { text: 'Namazı dosdoğru kılın, zekâtı verin.', source: 'Bakara 2/43' },
  { text: 'Rabbinizden bağışlanma dileyin; çünkü O çok bağışlayandır.', source: 'Nûh 71/10' },
];

export const HADIS_QUOTES: NotifQuote[] = [
  {
    text: 'Allah katında amellerin en sevimlisi, vaktinde kılınan namazdır.',
    source: 'Hadis-i Şerif (Buhârî, Müslim)',
  },
  {
    text: 'Beş vakit namaz, büyük günahlardan kaçınıldıkça aralarındaki günahlara kefarettir.',
    source: 'Hadis-i Şerif (Müslim)',
  },
  {
    text: 'Kapınızın önünde bir nehir olsa, günde beş kez yıkansanız üzerinizde kir kalır mı? Beş vakit namaz da böyledir; Allah onlarla günahları siler.',
    source: 'Hadis-i Şerif (Buhârî, Müslim)',
  },
  {
    text: 'Cemaatle kılınan namaz, tek başına kılınandan yirmi yedi derece daha faziletlidir.',
    source: 'Hadis-i Şerif (Buhârî, Müslim)',
  },
  {
    text: 'Sabah namazını kılan kimse Allah’ın koruması altındadır.',
    source: 'Hadis-i Şerif (Müslim)',
  },
  {
    text: 'İki serin vakit namazını (sabah ve ikindi) kılan cennete girer.',
    source: 'Hadis-i Şerif (Buhârî, Müslim)',
  },
  {
    text: 'Ezanı işittiğinizde müezzinin söylediğinin aynısını söyleyin.',
    source: 'Hadis-i Şerif (Buhârî, Müslim)',
  },
  {
    text: 'Kulun Rabbine en yakın olduğu an secde hâlidir; secdede çok dua edin.',
    source: 'Hadis-i Şerif (Müslim)',
  },
  {
    text: 'Ezan ile kamet arasında yapılan dua geri çevrilmez.',
    source: 'Hadis-i Şerif (Ebû Dâvûd, Tirmizî)',
  },
  {
    text: 'İkindi namazını kaçıran kimse, ailesini ve malını kaybetmiş gibidir.',
    source: 'Hadis-i Şerif (Buhârî, Müslim)',
  },
  {
    text: 'Temizlik imanın yarısıdır.',
    source: 'Hadis-i Şerif (Müslim)',
  },
  {
    text: 'Beş vakit namazı güzelce abdest alıp vaktinde kılan, rükû ve huşûsunu tamamlayan kimseyi bağışlamak Allah’ın vaadidir.',
    source: 'Hadis-i Şerif (Ebû Dâvûd)',
  },
];

const ALL: NotifQuote[] = [];
for (let i = 0; i < Math.max(AYET_QUOTES.length, HADIS_QUOTES.length); i++) {
  if (AYET_QUOTES[i]) ALL.push(AYET_QUOTES[i]);
  if (HADIS_QUOTES[i]) ALL.push(HADIS_QUOTES[i]);
}

/** Gün ve vakte göre sırayla değişen bir ayet ya da hadis seçer. */
export function pickQuote(date: Date, prayerIndex: number, kind: 0 | 1): NotifQuote {
  const day = Math.floor(date.getTime() / 86400000);
  const idx = (day * 13 + prayerIndex * 2 + kind) % ALL.length;
  return ALL[idx];
}

export function formatQuote(q: NotifQuote): string {
  return `“${q.text}” ${q.source}`;
}
