import React, { memo, useMemo } from 'react';
import { Text, TextStyle, View } from 'react-native';
import { analyzeTajweed, TAJWEED_COLORS, TajweedRule, toArabicDigits } from '../../services/tajweed';
import { ayetMetni } from '../../data/kuran';
import { KagitRengi } from './gorunum';

export const AYET_SONU = '\u06DD';
const ISARET = /([\u06D6-\u06DC\u06DE\u06E9]+)/;

interface Parca {
  t: string;
  kural?: TajweedRule;
  durak?: boolean;
  gul?: boolean;
}
export interface Kelime {
  ayet: number;
  ilk: boolean; // ayetin ilk kelimesi
  parcalar: Parca[];
}

/**
 * Ayeti kelimelere böler. Metin değişmez; durak işareti ve ayet gülü satır başına
 * düşmesin diye kendisinden önceki kelimeye bağlanır.
 */
export function kelimelereBol(sure: number, ayet: number): Kelime[] {
  const kelimeler: Kelime[] = [];
  let k: Kelime | null = null;
  const ac = () => {
    if (!k) {
      k = { ayet, ilk: kelimeler.length === 0, parcalar: [] };
      kelimeler.push(k);
    }
    return k;
  };
  for (const seg of analyzeTajweed(ayetMetni(sure, ayet))) {
    for (const p of seg.text.replace(/\u06DE /g, '\u06DE\u00A0').replace(/ (?=[\u06D6-\u06DC\u06E9])/g, '\u00A0').split(/( )/)) {
      if (p === ' ') { k = null; continue; }
      if (!p) continue;
      for (const [i, x] of p.split(ISARET).entries()) {
        if (x) ac().parcalar.push(i % 2 ? { t: x, durak: true } : { t: x, kural: seg.rule ?? undefined });
      }
    }
  }
  kelimeler[kelimeler.length - 1].parcalar.push({ t: `\u00A0${AYET_SONU}${toArabicDigits(ayet)}`, gul: true });
  return kelimeler;
}

interface KelimeProps {
  k: Kelime;
  stil: TextStyle;
  renk: KagitRengi;
  tecvid: boolean;
  /** Başka bir ayet seçiliyken geri planda kalır */
  soluk: boolean;
  onAyet: (ayet: number) => void;
  onYer?: (y: number) => void;
}

const KelimeYazisi = memo<KelimeProps>(({ k, stil, renk, tecvid, soluk, onAyet, onYer }) => (
  <Text
    style={soluk ? [stil, { opacity: 0.32 }] : stil}
    allowFontScaling={false}
    suppressHighlighting
    onPress={() => onAyet(k.ayet)}
    onLayout={onYer ? (e) => onYer(e.nativeEvent.layout.y) : undefined}
  >
    {k.parcalar.map((p, i) => {
      const c = p.gul ? renk.altin : p.durak ? renk.durak : tecvid && p.kural ? TAJWEED_COLORS[p.kural][renk.koyu ? 'dark' : 'light'] : undefined;
      return c ? <Text key={i} style={{ color: c }}>{p.t}</Text> : p.t;
    })}
  </Text>
));

interface Props {
  sure: number;
  ilk: number;
  son: number;
  punto: number;
  satir: number;
  yaziTipi: TextStyle;
  renk: KagitRengi;
  tecvid: boolean;
  /** Satırları iki kenara yasla (yalnızca kelime aralarıyla; harfler çekilip uzatılmaz) */
  yasla: boolean;
  /** Sayfada seçim varsa: seçili ayet (bu sûrede değilse 0) */
  seciliAyet: number | null;
  onAyet: (ayet: number) => void;
  onAyetYeri?: (ayet: number, y: number) => void;
}

/** Mushaf satırları: kelimeler sağdan sola dizilir */
export const KelimeAkisi: React.FC<Props> = ({ sure, ilk, son, punto, satir, yaziTipi, renk, tecvid, yasla, seciliAyet, onAyet, onAyetYeri }) => {
  const kelimeler = useMemo(() => {
    const o: Kelime[] = [];
    for (let a = ilk; a <= son; a++) o.push(...kelimelereBol(sure, a));
    return o;
  }, [sure, ilk, son]);
  const ara = Math.round(punto * 0.105);
  const stil = useMemo<TextStyle>(
    () => ({ ...yaziTipi, fontSize: punto, lineHeight: satir, color: renk.murekkep, writingDirection: 'rtl', paddingHorizontal: ara }),
    [yaziTipi, punto, satir, renk, ara],
  );
  return (
    <View style={{ flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: yasla ? 'space-between' : 'flex-start', marginHorizontal: -ara }}>
      {kelimeler.map((k, i) => (
        <KelimeYazisi
          key={i}
          k={k}
          stil={stil}
          renk={renk}
          tecvid={tecvid}
          soluk={seciliAyet !== null && seciliAyet !== k.ayet}
          onAyet={onAyet}
          onYer={k.ilk && onAyetYeri ? (y) => onAyetYeri(k.ayet, y) : undefined}
        />
      ))}
      {/* son satır yayılmasın */}
      <View style={{ flexGrow: 1, height: 1 }} />
    </View>
  );
};
