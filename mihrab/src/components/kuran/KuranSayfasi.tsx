import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ImageBackground, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { analyzeTajweed, TAJWEED_COLORS, toArabicDigits } from '../../services/tajweed';
import {
  ayetDipnotu, ayetinCuzu, ayetMeali, ayetMetni, ayetOkunusu, besmele, BESMELE_YOK, KURAN_KAYNAK, sayfaParcalari, SURELER,
} from '../../data/kuran';
import { KAGITLAR, Kagit, KURAN_FONT, OkumaModu, YerImi, yerImiVar } from './gorunum';
import { SayfaCercevesi, SureBasligi } from './Susleme';

export const AYET_SONU = '\u06DD';
const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

/** Durak işareti satır başına düşmesin diye önündeki boşluk bölünmez yapılır (yalnızca görünüm). */
const durakBagla = (t: string) => t.replace(/ (?=[\u06D6-\u06DC\u06E9])/g, '\u00A0');
const ISARET = /([\u06D6-\u06DC\u06DE\u06E9]+)/;

const UST_BILGI = 34; // çerçeve payı + üst bilgi satırı

interface AyetProps {
  sure: number;
  ayet: number;
  tecvid: boolean;
  kagit: Kagit;
}

/** Bir ayetin Arapçası: tecvid renkleri + ayet sonu gülü. Dış Text içinde kullanılır. */
export const AyetYazisi: React.FC<AyetProps> = ({ sure, ayet, tecvid, kagit }) => {
  const renk = KAGITLAR[kagit];
  const metin = ayetMetni(sure, ayet);
  const parcalar = useMemo(() => analyzeTajweed(metin), [metin]);
  return (
    <>
      {parcalar.map((p, i) => {
        const r = tecvid && p.rule ? TAJWEED_COLORS[p.rule][renk.koyu ? 'dark' : 'light'] : undefined;
        const t = durakBagla(p.text);
        if (!ISARET.test(t)) return r ? <Text key={i} style={{ color: r }}>{t}</Text> : t;
        return (
          <Text key={i} style={r ? { color: r } : undefined}>
            {t.split(ISARET).map((x, k) => (k % 2 ? <Text key={k} style={{ color: renk.durak }}>{x}</Text> : x))}
          </Text>
        );
      })}
      <Text style={{ color: renk.altin }}>{`\u00A0${AYET_SONU}${toArabicDigits(ayet)} `}</Text>
    </>
  );
};

interface Props {
  sayfa: number;
  genislik: number;
  yukseklik: number;
  altBosluk: number;
  mod: OkumaModu;
  olcek: number;
  tecvid: boolean;
  kagit: Kagit;
  secili: YerImi | null;
  hedef: YerImi | null;
  yerImleri: YerImi[];
  onAyet: (sure: number, ayet: number) => void;
}

const KuranSayfasiIc: React.FC<Props> = ({
  sayfa, genislik, yukseklik, altBosluk, mod, olcek, tecvid, kagit, secili, hedef, yerImleri, onAyet,
}) => {
  const renk = KAGITLAR[kagit];
  const parcalar = useMemo(() => sayfaParcalari(sayfa), [sayfa]);
  const genis = genislik >= 600;
  const sayfaW = Math.min(genislik, 820);
  const sagSayfa = sayfa % 2 === 1; // açık mushafta tek sayfalar sağdadır, cilt payı soldadır
  const KENAR = genis ? 14 : 9;
  const kagitW = sayfaW - KENAR - 4;
  const icBosluk = genis ? 34 : 15;
  const yaziW = kagitW - 2 * (genis ? 16 : 7) - 2 * icBosluk;
  const punto = (genis ? 35 : 27) * olcek;
  const arapca = {
    fontFamily: KURAN_FONT, fontSize: punto, lineHeight: Math.round(punto * 2.06), color: renk.murekkep,
    writingDirection: 'rtl' as const,
  };
  // iri yazıda satıra iki üç sözcük sığar; iki yana yaslamak araları açar
  const iriYazi = yaziW / punto < 9.5;
  const mealPunto = (genis ? 18 : 15.5) * (0.6 + 0.4 * olcek);
  const [cerceve, setCerceve] = useState({ w: 0, h: 0 });
  const kaydir = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const yerler = useRef<Record<string, number>>({});
  const gidilen = useRef<string | null>(null);

  // Aranan ya da yer imindeki ayete in
  const hedefAnahtar = hedef ? `${hedef.sure}:${hedef.ayet}:${mod}` : null;
  const hedefeGit = useCallback(() => {
    if (!hedef || !hedefAnahtar || gidilen.current === hedefAnahtar || cerceve.h === 0) return;
    let y: number | undefined;
    if (hedef.ayet === 1) y = 0; // sûre başlığından başla
    else if (mod === 'meal') y = yerler.current[`${hedef.sure}:${hedef.ayet}`];
    else {
      const bas = yerler.current[`p${hedef.sure}`];
      const boy = yerler.current[`h${hedef.sure}`];
      const p = parcalar.find((x) => x.sure === hedef.sure);
      if (bas !== undefined && boy !== undefined && p) {
        let once = 0;
        let hepsi = 0;
        for (let a = p.ilk; a <= p.son; a++) {
          const n = ayetMetni(p.sure, a).length + 6;
          if (a < hedef.ayet) once += n;
          hepsi += n;
        }
        y = bas + (boy * once) / hepsi - arapca.lineHeight * 0.4;
      }
    }
    if (y === undefined) return;
    const sureY = yerler.current[`s${hedef.sure}`];
    if (sureY === undefined) return;
    y += sureY + UST_BILGI;
    gidilen.current = hedefAnahtar;
    const ilkAyet = parcalar[0].sure === hedef.sure && parcalar[0].ilk === hedef.ayet;
    kaydir.current?.scrollTo({ y: ilkAyet ? 0 : Math.max(0, y - 12), animated: false });
  }, [hedefAnahtar, cerceve.h, mod]);
  useEffect(() => { const t = setTimeout(hedefeGit, 60); return () => clearTimeout(t); }, [hedefeGit]);

  const ayetZemini = (sure: number, a: number) =>
    secili?.sure === sure && secili.ayet === a ? { backgroundColor: renk.secim } : undefined;
  const ilk = parcalar[0];

  const kenarCizgileri = renk.kenar.map((c, i) => (
    <View key={i} style={{ width: (KENAR - 1) / renk.kenar.length, backgroundColor: c, marginVertical: 2 + i * 1.5 }} />
  ));

  return (
    <View style={{ width: genislik, height: yukseklik, alignItems: 'center' }}>
      <ScrollView
        ref={kaydir}
        style={{ width: sayfaW }}
        contentContainerStyle={{ minHeight: yukseklik, paddingTop: 4, paddingBottom: altBosluk, paddingHorizontal: 2 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flex: 1, flexDirection: 'row' }}>
          {/* üst üste duran yaprakların kenarı */}
          {!sagSayfa && <View style={{ flexDirection: 'row-reverse', width: KENAR }}>{kenarCizgileri}</View>}
          <View style={[st.kagit, { width: kagitW, backgroundColor: renk.zemin }, sagSayfa ? st.sagYuvarlak : st.solYuvarlak]}>
            <ImageBackground source={renk.doku} resizeMode="repeat" style={StyleSheet.absoluteFill} />
            {/* cilt payına doğru koyulaşan gölge ve dış kenarda hafif kıvrım */}
            <LinearGradient
              pointerEvents="none"
              colors={sagSayfa
                ? [`rgba(${renk.golge},0.34)`, `rgba(${renk.golge},0.10)`, `rgba(${renk.golge},0)`]
                : [`rgba(${renk.golge},0)`, `rgba(${renk.golge},0.10)`, `rgba(${renk.golge},0.34)`]}
              locations={sagSayfa ? [0, 0.35, 1] : [0, 0.65, 1]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={[st.cilt, { width: genis ? 54 : 30 }, sagSayfa ? { left: 0 } : { right: 0 }]}
            />
            <View
              style={{ flex: 1, margin: genis ? 16 : 7 }}
              onLayout={(e) => setCerceve({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
            >
              <SayfaCercevesi w={cerceve.w} h={cerceve.h} renk={renk} />
              <View style={[st.ustBilgi, { marginHorizontal: icBosluk + 8 }]}>
                <Text style={[st.ustYazi, { color: renk.soluk }]} maxFontSizeMultiplier={1.1}>{`${ayetinCuzu(ilk.sure, ilk.ilk)}. cüz`}</Text>
                <Text style={[st.ustYazi, { color: renk.soluk }]} maxFontSizeMultiplier={1.1}>{parcalar.map((p) => SURELER[p.sure - 1].ad).join(' · ')}</Text>
              </View>

              <View style={{ flex: 1, paddingHorizontal: icBosluk, paddingBottom: 6 }}>
                {parcalar.map((p) => {
                  const s = SURELER[p.sure - 1];
                  const ayetler = Array.from({ length: p.son - p.ilk + 1 }, (_, i) => p.ilk + i);
                  return (
                    <View key={p.sure} onLayout={(e) => { yerler.current[`s${p.sure}`] = e.nativeEvent.layout.y; }}>
                      {p.ilk === 1 && <SureBasligi sure={s} renk={renk} genislik={yaziW} />}
                      {p.ilk === 1 && !BESMELE_YOK.has(p.sure) && (
                        <Text style={[arapca, { textAlign: 'center', fontSize: punto * 0.96 }]} allowFontScaling={false}>{besmele()}</Text>
                      )}
                      {mod === 'arapca' ? (
                        <Text
                          style={[arapca, { textAlign: iriYazi ? 'right' : 'justify' }]}
                          allowFontScaling={false}
                          onLayout={(e) => {
                            yerler.current[`p${p.sure}`] = e.nativeEvent.layout.y;
                            yerler.current[`h${p.sure}`] = e.nativeEvent.layout.height;
                          }}
                        >
                          {ayetler.map((a) => (
                            <Text key={a} style={ayetZemini(p.sure, a)} onPress={() => onAyet(p.sure, a)} suppressHighlighting>
                              <AyetYazisi sure={p.sure} ayet={a} tecvid={tecvid} kagit={kagit} />
                            </Text>
                          ))}
                        </Text>
                      ) : (
                        ayetler.map((a) => {
                          const okunus = ayetOkunusu(p.sure, a);
                          const dipnot = ayetDipnotu(p.sure, a);
                          return (
                            <View
                              key={a}
                              style={[st.ayetBlok, { borderTopColor: renk.cizgi, borderTopWidth: a === p.ilk ? 0 : StyleSheet.hairlineWidth }, ayetZemini(p.sure, a)]}
                              onLayout={(e) => { yerler.current[`${p.sure}:${a}`] = e.nativeEvent.layout.y; }}
                            >
                              <Text style={[arapca, { textAlign: 'right' }]} allowFontScaling={false} onPress={() => onAyet(p.sure, a)} suppressHighlighting>
                                <AyetYazisi sure={p.sure} ayet={a} tecvid={tecvid} kagit={kagit} />
                              </Text>
                              {okunus ? (
                                <Text style={[st.okunus, { color: renk.altin, fontSize: mealPunto * 0.94, lineHeight: mealPunto * 1.45 }]}>{okunus}</Text>
                              ) : null}
                              <Text style={{ color: renk.meal, fontFamily: SERIF, fontSize: mealPunto, lineHeight: mealPunto * 1.52 }} onPress={() => onAyet(p.sure, a)} suppressHighlighting>
                                <Text style={{ color: renk.altin, fontWeight: '700' }}>{`${a}. `}</Text>
                                {ayetMeali(p.sure, a)}
                              </Text>
                              {dipnot ? (
                                <Text style={{ color: renk.soluk, fontSize: mealPunto * 0.82, lineHeight: mealPunto * 1.24, marginTop: 4 }}>{dipnot}</Text>
                              ) : null}
                              {yerImiVar(yerImleri, p.sure, a) ? <View style={[st.kurdele, { backgroundColor: renk.durak }]} /> : null}
                            </View>
                          );
                        })
                      )}
                    </View>
                  );
                })}
              </View>

              {mod === 'meal' && (
                <Text style={[st.kaynak, { color: renk.soluk }]}>{`Meal: ${KURAN_KAYNAK.meal}, ${KURAN_KAYNAK.mealSurum}`}</Text>
              )}
              <Text style={[st.sayfaNo, { color: renk.altin }]} maxFontSizeMultiplier={1.1}>{sayfa}</Text>
            </View>
          </View>
          {sagSayfa && <View style={{ flexDirection: 'row', width: KENAR }}>{kenarCizgileri}</View>}
        </View>
      </ScrollView>
    </View>
  );
};

export const KuranSayfasi = memo(KuranSayfasiIc);

const st = StyleSheet.create({
  kagit: { overflow: 'hidden' },
  sagYuvarlak: { borderTopRightRadius: 7, borderBottomRightRadius: 7 },
  solYuvarlak: { borderTopLeftRadius: 7, borderBottomLeftRadius: 7 },
  cilt: { position: 'absolute', top: 0, bottom: 0 },
  ustBilgi: { flexDirection: 'row-reverse', justifyContent: 'space-between', marginTop: 11, gap: 10 },
  ustYazi: { fontSize: 11, fontWeight: '600', flexShrink: 1 },
  ayetBlok: { paddingTop: 6, paddingBottom: 12, gap: 2 },
  okunus: { fontStyle: 'italic', marginBottom: 3 },
  kaynak: { fontSize: 10, textAlign: 'center', marginTop: 8, marginHorizontal: 24 },
  sayfaNo: { textAlign: 'center', fontSize: 12.5, fontWeight: '700', marginBottom: 9, marginTop: 4, fontVariant: ['tabular-nums'] },
  kurdele: { position: 'absolute', left: -9, top: 10, width: 4, height: 26, borderRadius: 2 },
});
