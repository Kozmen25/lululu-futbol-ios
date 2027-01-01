import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { KagitRengi, KURAN_FONT } from './gorunum';
import { Sure } from '../../data/kuran';

/** Sûre başlığı: mushaflardaki tezhipli şerit */
export const SureBasligi: React.FC<{ sure: Sure; renk: KagitRengi; genislik: number }> = ({ sure, renk, genislik }) => {
  const w = genislik;
  const h = 64;
  const m = h / 2;
  const u = 26; // uçlardaki madalyon payı
  const govde = `M${u + 14} 5 H${w - u - 14} C${w - u - 4} 5 ${w - u - 6} ${m - 12} ${w - u + 6} ${m} C${w - u - 6} ${m + 12} ${w - u - 4} ${h - 5} ${w - u - 14} ${h - 5} H${u + 14} C${u + 4} ${h - 5} ${u + 6} ${m + 12} ${u - 6} ${m} C${u + 6} ${m - 12} ${u + 4} 5 ${u + 14} 5 Z`;
  return (
    <View style={{ width: w, height: h, marginTop: 6, marginBottom: 4 }} accessibilityRole="header">
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Rect x={1} y={9} width={w - 2} height={h - 18} rx={4} fill="none" stroke={renk.cizgi} strokeWidth={1} />
        <Path d={govde} fill={renk.serit} stroke={renk.altin} strokeWidth={1.6} />
        <Path d={govde} fill="none" stroke={renk.seritYazi} strokeWidth={0.7} opacity={0.65}
          transform={`translate(${w * 0.011} ${h * 0.055}) scale(0.978 0.89)`} />
        {[u / 2 - 1, w - u / 2 + 1].map((x) => <Gul key={x} x={x} y={m} r={9} renk={renk} />)}
      </Svg>
      <View style={st.baslikIc}>
        <Text style={[st.baslikTr, { color: renk.seritYazi }]} numberOfLines={1} maxFontSizeMultiplier={1}>{sure.ad}</Text>
        <Text style={[st.baslikAr, { color: renk.seritYazi }]} numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1}>{`سورة ${sure.arapca}`}</Text>
        <Text style={[st.baslikTr, { color: renk.seritYazi, textAlign: 'right' }]} numberOfLines={1} maxFontSizeMultiplier={1}>{`${sure.ayetSayisi} ayet`}</Text>
      </View>
    </View>
  );
};

/** Sekiz yapraklı küçük gül */
export const Gul: React.FC<{ x: number; y: number; r: number; renk: Pick<KagitRengi, 'altin' | 'serit'> }> = ({ x, y, r, renk }) => (
  <G>
    <Rect x={x - r * 0.72} y={y - r * 0.72} width={r * 1.44} height={r * 1.44} fill="none" stroke={renk.altin} strokeWidth={1.1} />
    <Rect x={x - r * 0.72} y={y - r * 0.72} width={r * 1.44} height={r * 1.44} fill="none" stroke={renk.altin} strokeWidth={1.1}
      transform={`rotate(45 ${x} ${y})`} />
    <Circle cx={x} cy={y} r={r * 0.34} fill={renk.altin} />
  </G>
);

/** Sayfa çerçevesi: çift altın cetvel, köşelerde küçük güller */
export const SayfaCercevesi: React.FC<{ w: number; h: number; renk: KagitRengi }> = ({ w, h, renk }) => {
  if (w < 20 || h < 20) return null;
  return (
    <Svg width={w} height={h} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Rect x={1.2} y={1.2} width={w - 2.4} height={h - 2.4} rx={3} fill="none" stroke={renk.altin} strokeWidth={1.8} opacity={0.85} />
      <Rect x={5.5} y={5.5} width={w - 11} height={h - 11} rx={2} fill="none" stroke={renk.cizgi} strokeWidth={0.8} />
      {[[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]].map(([x, y]) => (
        <Gul key={`${x}-${y}`} x={x} y={y} r={5} renk={renk} />
      ))}
    </Svg>
  );
};

/** Listede sûre numarası: sekiz köşeli yıldız */
export const YildizNo: React.FC<{ no: number; renk: string; yazi: string; boy?: number }> = ({ no, renk, yazi, boy = 40 }) => {
  const k = boy * 0.64;
  const o = (boy - k) / 2;
  return (
    <View style={{ width: boy, height: boy, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={boy} height={boy} style={StyleSheet.absoluteFill}>
        <Rect x={o} y={o} width={k} height={k} rx={3} fill="none" stroke={renk} strokeWidth={1.2} />
        <Rect x={o} y={o} width={k} height={k} rx={3} fill="none" stroke={renk} strokeWidth={1.2} transform={`rotate(45 ${boy / 2} ${boy / 2})`} />
      </Svg>
      <Text style={{ color: yazi, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] }} maxFontSizeMultiplier={1.1}>{no}</Text>
    </View>
  );
};

const st = StyleSheet.create({
  baslikIc: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 38 },
  baslikTr: { width: 60, fontSize: 11, fontWeight: '700' },
  baslikAr: { flex: 1, textAlign: 'center', fontFamily: KURAN_FONT, fontSize: 23, lineHeight: 50, writingDirection: 'rtl' },
});
