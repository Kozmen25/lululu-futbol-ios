import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTheme } from '../../theme/theme';
import { RULE_LABEL, TAJWEED_LESSONS } from '../../data/tajweedLessons';
import { TAJWEED_COLORS, TajweedRule } from '../../services/tajweed';
import {
  ayetDipnotu, ayetinCuzu, ayetinSayfasi, ayetMeali, ayetOkunusu, KURAN_KAYNAK, SAYFA_SAYISI, sayfaParcalari, SURELER,
} from '../../data/kuran';
import {
  KAGITLAR, KURAN_FONT, kuranAyariDegistir, OLCEK_MAX, OLCEK_MIN, useKuranAyarlari, YerImi, yerImiVar,
} from './gorunum';
import { KuranSayfasi } from './KuranSayfasi';

export interface OkumaYeri {
  sayfa: number;
  hedef?: YerImi;
}

interface Props {
  yer: OkumaYeri | null;
  theme: AppTheme;
  onKapat: () => void;
}

const SAYFALAR = Array.from({ length: SAYFA_SAYISI }, (_, i) => i + 1);
const DURAKLAR: [string, string][] = [
  ['\u06D8', 'Mutlaka durulur'],
  ['\u06D7', 'Durmak daha iyidir'],
  ['\u06DA', 'Durulur da geçilir de'],
  ['\u06D6', 'Geçmek daha iyidir'],
  ['\u06D9', 'Burada durulmaz'],
  ['\u06DB', 'İkisinden yalnız birinde durulur'],
  ['\u06DC', 'Nefes almadan kısa ara (sekte)'],
  ['\u06E9', 'Secde ayeti'],
];

const dokun = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

export const KuranOkuyucu: React.FC<Props> = ({ yer, theme, onKapat }) => (
  <Modal visible={!!yer} animationType="slide" onRequestClose={onKapat} statusBarTranslucent navigationBarTranslucent>
    {yer ? <Okuyucu key={`${yer.sayfa}-${yer.hedef?.sure}-${yer.hedef?.ayet}`} yer={yer} theme={theme} onKapat={onKapat} /> : null}
  </Modal>
);

const Okuyucu: React.FC<{ yer: OkumaYeri; theme: AppTheme; onKapat: () => void }> = ({ yer, theme, onKapat }) => {
  const { width } = useWindowDimensions();
  const ic = useSafeAreaInsets();
  const { ayar } = useKuranAyarlari();
  const koyu = theme.mode === 'dark';
  const kapak = koyu ? (['#13224B', '#0A1430'] as const) : (['#155443', '#0B352A'] as const);
  const [sayfa, setSayfa] = useState(yer.sayfa);
  const [hedef, setHedef] = useState<YerImi | null>(yer.hedef ?? null);
  const [secili, setSecili] = useState<YerImi | null>(null);
  const [panel, setPanel] = useState(false);
  const [alan, setAlan] = useState(0);
  const liste = useRef<FlatList<number>>(null);
  const sayfaRef = useRef(sayfa);

  const parcalar = sayfaParcalari(sayfa);
  useEffect(() => {
    kuranAyariDegistir(() => ({ sonSayfa: sayfa, sonSure: parcalar[0].sure }));
  }, [sayfa]);

  const git = useCallback((n: number, animated = true) => {
    const h = Math.min(SAYFA_SAYISI, Math.max(1, n));
    if (h === sayfaRef.current) return;
    sayfaRef.current = h;
    setSayfa(h);
    setSecili(null);
    liste.current?.scrollToIndex({ index: h - 1, animated });
  }, []);

  const ayetSec = useCallback((sure: number, ayet: number) => {
    dokun();
    setPanel(false);
    setSecili((s) => (s && s.sure === sure && s.ayet === ayet ? null : { sure, ayet }));
  }, []);

  const ayeteGec = (yon: 1 | -1) => {
    if (!secili) return;
    let { sure, ayet } = secili;
    ayet += yon;
    if (ayet < 1) { sure -= 1; if (sure < 1) return; ayet = SURELER[sure - 1].ayetSayisi; }
    else if (ayet > SURELER[sure - 1].ayetSayisi) { sure += 1; if (sure > 114) return; ayet = 1; }
    const s = ayetinSayfasi(sure, ayet);
    if (s !== sayfaRef.current) git(s);
    setHedef({ sure, ayet });
    setSecili({ sure, ayet });
  };

  const boyut = (d: number) => {
    dokun();
    kuranAyariDegistir((a) => ({ olcek: Math.min(OLCEK_MAX, Math.max(OLCEK_MIN, +(a.olcek + d).toFixed(2))) }));
  };

  const ad = parcalar.length > 1
    ? `${SURELER[parcalar[0].sure - 1].ad} – ${SURELER[parcalar[parcalar.length - 1].sure - 1].ad}`
    : `${SURELER[parcalar[0].sure - 1].ad} Sûresi`;

  return (
    <LinearGradient colors={kapak} style={{ flex: 1, paddingTop: ic.top }}>
      <StatusBar style="light" />
      <View style={st.ust}>
        <Dugme ikon="chevron-down" etiket="Kitabı kapat" onPress={onKapat} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={st.baslik} numberOfLines={1}>{ad}</Text>
          <Text style={st.altBaslik}>{`${ayetinCuzu(parcalar[0].sure, parcalar[0].ilk)}. cüz · ${sayfa}. sayfa`}</Text>
        </View>
        <Dugme ikon="options-outline" etiket="Okuma ayarları" acik={panel} onPress={() => { setSecili(null); setPanel((v) => !v); }} />
      </View>

      <View style={st.araclar}>
        <View style={st.secenek}>
          {([['arapca', 'Arapça'], ['meal', 'Arapça + Meal']] as const).map(([k, e]) => {
            const acik = ayar.mod === k;
            return (
              <Pressable
                key={k}
                accessibilityRole="button"
                accessibilityState={{ selected: acik }}
                onPress={() => {
                  dokun();
                  if (secili) setHedef(secili);
                  setSecili(null);
                  kuranAyariDegistir(() => ({ mod: k }));
                }}
                style={[st.secenekDugme, acik && { backgroundColor: ALTIN }]}
              >
                <Text style={[st.secenekYazi, acik && { color: '#0B1636' }]}>{e}</Text>
              </Pressable>
            );
          })}
        </View>
        <Pressable accessibilityLabel="Yazıyı küçült" onPress={() => boyut(-0.1)} style={[st.boyut, ayar.olcek <= OLCEK_MIN && st.soluk]}><Text style={st.boyutYazi}>A-</Text></Pressable>
        <Pressable accessibilityLabel="Yazıyı büyüt" onPress={() => boyut(0.1)} style={[st.boyut, ayar.olcek >= OLCEK_MAX && st.soluk]}><Text style={st.boyutYazi}>A+</Text></Pressable>
      </View>

      <View style={{ flex: 1 }} onLayout={(e) => setAlan(Math.round(e.nativeEvent.layout.height))}>
        {alan > 0 && (
          <FlatList
            ref={liste}
            data={SAYFALAR}
            keyExtractor={String}
            horizontal
            inverted // mushaf gibi: sonraki sayfa soldadır
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={sayfaRef.current - 1}
            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={3}
            extraData={[ayar, secili, hedef, alan, width]}
            onMomentumScrollEnd={(e) => {
              const n = Math.round(e.nativeEvent.contentOffset.x / width) + 1;
              if (n !== sayfaRef.current && n >= 1 && n <= SAYFA_SAYISI) {
                sayfaRef.current = n;
                setSayfa(n);
                setSecili(null);
                setHedef(null);
              }
            }}
            renderItem={({ item }) => (
              <KuranSayfasi
                sayfa={item}
                genislik={width}
                yukseklik={alan}
                altBosluk={secili ? 250 : 10}
                mod={ayar.mod}
                olcek={ayar.olcek}
                tecvid={ayar.tecvid}
                kagit={ayar.kagit}
                secili={secili}
                hedef={hedef && ayetinSayfasi(hedef.sure, hedef.ayet) === item ? hedef : null}
                yerImleri={ayar.yerImleri}
                onAyet={ayetSec}
              />
            )}
          />
        )}
        {panel && <AyarPaneli onKapat={() => setPanel(false)} />}
        {secili && <AyetKarti secili={secili} yerImleri={ayar.yerImleri} mealGoster={ayar.mod === 'arapca'} onKapat={() => setSecili(null)} onGec={ayeteGec} />}
      </View>

      <View style={[st.alt, { paddingBottom: Math.max(ic.bottom - 6, 8) }]}>
        <Pressable accessibilityRole="button" onPress={() => git(sayfaRef.current + 1)} disabled={sayfa === SAYFA_SAYISI} style={[st.altDugme, sayfa === SAYFA_SAYISI && st.soluk]}>
          <Ionicons name="chevron-back" size={18} color={KREM} />
          <Text style={st.altYazi}>Sonraki</Text>
        </Pressable>
        <Text style={st.altSayfa}>{`${sayfa} / ${SAYFA_SAYISI}`}</Text>
        <Pressable accessibilityRole="button" onPress={() => git(sayfaRef.current - 1)} disabled={sayfa === 1} style={[st.altDugme, sayfa === 1 && st.soluk]}>
          <Text style={st.altYazi}>Önceki</Text>
          <Ionicons name="chevron-forward" size={18} color={KREM} />
        </Pressable>
      </View>
    </LinearGradient>
  );
};

const Dugme: React.FC<{ ikon: React.ComponentProps<typeof Ionicons>['name']; etiket: string; acik?: boolean; onPress: () => void }> = ({ ikon, etiket, acik, onPress }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={etiket} hitSlop={8} onPress={onPress} style={[st.yuvarlak, acik && { backgroundColor: ALTIN }]}>
    <Ionicons name={ikon} size={20} color={acik ? '#0B1636' : KREM} />
  </Pressable>
);

/** Dokunulan ayetin meali, dipnotu ve yer imi */
const AyetKarti: React.FC<{
  secili: YerImi; yerImleri: YerImi[]; mealGoster: boolean; onKapat: () => void; onGec: (yon: 1 | -1) => void;
}> = ({ secili, yerImleri, mealGoster, onKapat, onGec }) => {
  const { sure, ayet } = secili;
  const isaretli = yerImiVar(yerImleri, sure, ayet);
  const okunus = ayetOkunusu(sure, ayet);
  const dipnot = ayetDipnotu(sure, ayet);
  return (
    <View style={st.kart}>
      <View style={st.kartUst}>
        <Text style={st.kartBaslik}>{`${SURELER[sure - 1].ad} ${ayet}`}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            dokun();
            kuranAyariDegistir((a) => ({
              yerImleri: yerImiVar(a.yerImleri, sure, ayet)
                ? a.yerImleri.filter((y) => !(y.sure === sure && y.ayet === ayet))
                : [{ sure, ayet }, ...a.yerImleri],
            }));
          }}
          style={[st.yerImi, isaretli && { backgroundColor: ALTIN }]}
        >
          <Ionicons name={isaretli ? 'bookmark' : 'bookmark-outline'} size={15} color={isaretli ? '#0B1636' : ALTIN} />
          <Text style={[st.yerImiYazi, isaretli && { color: '#0B1636' }]}>{isaretli ? 'Yer iminde' : 'Yer imi koy'}</Text>
        </Pressable>
        <Dugme ikon="close" etiket="Kapat" onPress={onKapat} />
      </View>
      {mealGoster && (
        <ScrollView style={{ maxHeight: 190 }} contentContainerStyle={{ paddingBottom: 4 }}>
          <Text style={st.kartMeal}>{ayetMeali(sure, ayet)}</Text>
          {okunus ? <Text style={st.kartOkunus}>{`Okunuşu: ${okunus}`}</Text> : null}
          {dipnot ? <Text style={st.kartDipnot}>{dipnot}</Text> : null}
          <Text style={st.kartDipnot}>{`Meal: ${KURAN_KAYNAK.meal} (QuranEnc.com)`}</Text>
        </ScrollView>
      )}
      <View style={st.kartAlt}>
        <Pressable onPress={() => onGec(1)} hitSlop={6}><Text style={st.kartGec}>‹ Sonraki ayet</Text></Pressable>
        <Pressable onPress={() => onGec(-1)} hitSlop={6}><Text style={st.kartGec}>Önceki ayet ›</Text></Pressable>
      </View>
    </View>
  );
};

/** Kâğıt, tecvid renkleri ve işaretlerin anlamı */
const AyarPaneli: React.FC<{ onKapat: () => void }> = ({ onKapat }) => {
  const { ayar } = useKuranAyarlari();
  const [acikKural, setAcikKural] = useState<TajweedRule | null>(null);
  const ders = acikKural ? TAJWEED_LESSONS.find((l) => l.rule === acikKural) : null;
  return (
    <View style={st.panel}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={st.satir}>
          <Text style={st.panelBaslik}>Kâğıt</Text>
          {(['krem', 'gece'] as const).map((k) => (
            <Pressable
              key={k}
              accessibilityRole="button"
              accessibilityState={{ selected: ayar.kagit === k }}
              onPress={() => { dokun(); kuranAyariDegistir(() => ({ kagit: k })); }}
              style={[st.kagitSec, { backgroundColor: KAGITLAR[k].zemin, borderColor: ayar.kagit === k ? ALTIN : 'rgba(255,255,255,0.25)' }]}
            >
              <Text style={{ color: KAGITLAR[k].murekkep, fontSize: 13, fontWeight: '700' }}>{k === 'krem' ? 'Krem' : 'Gece'}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={st.satir} accessibilityRole="switch" accessibilityState={{ checked: ayar.tecvid }} onPress={() => { dokun(); kuranAyariDegistir((a) => ({ tecvid: !a.tecvid })); }}>
          <Text style={st.panelBaslik}>Tecvid renkleri</Text>
          <View style={[st.anahtar, ayar.tecvid && { backgroundColor: ALTIN }]}>
            <Text style={[st.secenekYazi, ayar.tecvid && { color: '#0B1636' }]}>{ayar.tecvid ? 'Açık' : 'Kapalı'}</Text>
          </View>
        </Pressable>
        {ayar.tecvid && (
          <>
            <View style={st.renkler}>
              {(Object.keys(TAJWEED_COLORS) as TajweedRule[]).map((r) => {
                const c = TAJWEED_COLORS[r].dark;
                const acik = acikKural === r;
                return (
                  <Pressable key={r} onPress={() => setAcikKural(acik ? null : r)} style={[st.renk, { borderColor: c }, acik && { backgroundColor: c }]}>
                    <View style={[st.nokta, { backgroundColor: acik ? '#0B1636' : c }]} />
                    <Text style={[st.renkYazi, acik && { color: '#0B1636' }]}>{RULE_LABEL[r]}</Text>
                  </Pressable>
                );
              })}
            </View>
            {ders && <Text style={st.ders}>{`${ders.summary} ${ders.how}`}</Text>}
          </>
        )}
        <Text style={st.panelBaslik}>Durak işaretleri</Text>
        <View style={{ gap: 2 }}>
          {DURAKLAR.map(([i, a]) => (
            <View key={i} style={st.durak}>
              <Text style={st.durakIsaret}>{`\u00A0${i}`}</Text>
              <Text style={st.durakYazi}>{a}</Text>
            </View>
          ))}
        </View>
        <Pressable onPress={onKapat} style={st.tamam}><Text style={{ color: '#0B1636', fontWeight: '800', fontSize: 14 }}>Tamam</Text></Pressable>
      </ScrollView>
    </View>
  );
};

const ALTIN = '#E2C27A';
const KREM = '#F5EFE1';
const KART = '#15244F';

const st = StyleSheet.create({
  ust: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 6, paddingBottom: 4 },
  baslik: { color: KREM, fontSize: 17, fontWeight: '800' },
  altBaslik: { color: ALTIN, fontSize: 12, fontWeight: '600', marginTop: 1, fontVariant: ['tabular-nums'] },
  yuvarlak: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.10)' },
  araclar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  secenek: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.22)', borderRadius: 12, padding: 3 },
  secenekDugme: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 9 },
  secenekYazi: { color: KREM, fontSize: 13, fontWeight: '700' },
  boyut: { width: 42, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  boyutYazi: { color: KREM, fontSize: 14, fontWeight: '800' },
  soluk: { opacity: 0.35 },
  alt: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingTop: 6 },
  altDugme: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 10, minWidth: 92 },
  altYazi: { color: KREM, fontSize: 13.5, fontWeight: '700' },
  altSayfa: { color: ALTIN, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  kart: {
    position: 'absolute', left: 8, right: 8, bottom: 6, backgroundColor: KART, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(226,194,122,0.45)',
    padding: 14, gap: 8, maxWidth: 700, alignSelf: 'center',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 10,
  },
  kartUst: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kartBaslik: { flex: 1, color: KREM, fontSize: 16, fontWeight: '800' },
  yerImi: { flexDirection: 'row', alignItems: 'center', gap: 5, borderWidth: 1, borderColor: ALTIN, borderRadius: 99, paddingHorizontal: 11, paddingVertical: 8 },
  yerImiYazi: { color: ALTIN, fontSize: 12.5, fontWeight: '700' },
  kartMeal: { color: KREM, fontSize: 15.5, lineHeight: 23.5, fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' }) },
  kartOkunus: { color: ALTIN, fontSize: 14, lineHeight: 21, fontStyle: 'italic', marginTop: 8 },
  kartDipnot: { color: '#A9B2CF', fontSize: 11.5, lineHeight: 17, marginTop: 6 },
  kartAlt: { flexDirection: 'row', justifyContent: 'space-between' },
  kartGec: { color: ALTIN, fontSize: 13, fontWeight: '700', paddingVertical: 4 },
  panel: {
    position: 'absolute', left: 8, right: 8, top: 0, maxHeight: '96%', backgroundColor: KART, borderRadius: 18, borderWidth: 1,
    borderColor: 'rgba(226,194,122,0.45)', overflow: 'hidden', maxWidth: 560, alignSelf: 'center',
    shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 12,
  },
  panelBaslik: { flex: 1, color: KREM, fontSize: 14.5, fontWeight: '800' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kagitSec: { paddingHorizontal: 18, paddingVertical: 9, borderRadius: 10, borderWidth: 2 },
  anahtar: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.12)' },
  renkler: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  renk: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.2, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 },
  nokta: { width: 8, height: 8, borderRadius: 4 },
  renkYazi: { color: KREM, fontSize: 12, fontWeight: '700' },
  ders: { color: '#D9DCE8', fontSize: 13, lineHeight: 19.5 },
  durak: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  durakIsaret: { width: 44, textAlign: 'center', color: '#F0A58F', fontFamily: KURAN_FONT, fontSize: 24, lineHeight: 46 },
  durakYazi: { flex: 1, color: '#D9DCE8', fontSize: 13 },
  tamam: { backgroundColor: ALTIN, borderRadius: 12, alignItems: 'center', paddingVertical: 11, marginTop: 4 },
});
