import React, { useMemo, useState } from 'react';
import { FlatList, ImageBackground, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../../theme/theme';
import { ayetinSayfasi, CUZLER, kuranAra, KURAN_KAYNAK, SURELER } from '../../data/kuran';
import { KAGITLAR, KURAN_FONT, kuranAyariDegistir, useKuranAyarlari, useKuranFontu } from './gorunum';
import { YildizNo } from './Susleme';
import { KuranOkuyucu, OkumaYeri } from './KuranOkuyucu';

type Gorunum = 'sure' | 'cuz' | 'yerimi';
interface Satir {
  anahtar: string;
  no: number;
  ad: string;
  alt: string;
  arapca?: string;
  yer: OkumaYeri;
  sil?: () => void;
}

const SIK_OKUNAN: [string, number, number][] = [
  ['Âyetel Kürsî', 2, 255], ['Yâsîn', 36, 1], ['Mülk', 67, 1], ['Nebe’', 78, 1], ['Kehf', 18, 1], ['Fetih', 48, 1], ['Rahmân', 55, 1], ['Vâkıa', 56, 1], ['Cum’a', 62, 1],
];

const ayetYeri = (sure: number, ayet: number): OkumaYeri => ({ sayfa: ayetinSayfasi(sure, ayet), hedef: { sure, ayet } });

export const KuranKutuphane: React.FC<{ theme: AppTheme; baslangic?: OkumaYeri | null }> = ({ theme, baslangic }) => {
  const fontHazir = useKuranFontu();
  const { ayar, hazir } = useKuranAyarlari();
  const [sorgu, setSorgu] = useState('');
  const [gorunum, setGorunum] = useState<Gorunum>('sure');
  const [yer, setYer] = useState<OkumaYeri | null>(baslangic ?? null);

  const sonuc = useMemo(() => kuranAra(sorgu), [sorgu]);
  const ariyor = sorgu.trim().length > 0;
  const satirlar = useMemo<Satir[]>(() => {
    if (ariyor || gorunum === 'sure') {
      return sonuc.sureler.map((s) => ({
        anahtar: `s${s.no}`, no: s.no, ad: s.ad, alt: `${s.ayetSayisi} ayet · ${s.sayfa}. sayfa`, arapca: s.arapca, yer: ayetYeri(s.no, 1),
      }));
    }
    if (gorunum === 'cuz') {
      return CUZLER.map((c) => ({
        anahtar: `c${c.no}`, no: c.no, ad: `${c.no}. cüz`, alt: `${SURELER[c.sure - 1].ad} ${c.ayet}. ayetten başlar · ${c.sayfa}. sayfa`, yer: ayetYeri(c.sure, c.ayet),
      }));
    }
    return ayar.yerImleri.map((y) => ({
      anahtar: `y${y.sure}:${y.ayet}`, no: y.sure, ad: `${SURELER[y.sure - 1].ad} ${y.ayet}. ayet`, alt: `${ayetinSayfasi(y.sure, y.ayet)}. sayfa`,
      arapca: SURELER[y.sure - 1].arapca, yer: ayetYeri(y.sure, y.ayet),
      sil: () => kuranAyariDegistir((a) => ({ yerImleri: a.yerImleri.filter((x) => !(x.sure === y.sure && x.ayet === y.ayet)) })),
    }));
  }, [ariyor, sonuc, gorunum, ayar.yerImleri]);

  const krem = KAGITLAR.krem;
  const sonSayfa = ayar.sonSayfa ?? 1;
  const sonSure = SURELER[(ayar.sonSure ?? 1) - 1];

  const baslik = (
    <View style={{ gap: 12, paddingBottom: 4 }}>
      {!ariyor && hazir && (
        <Pressable accessibilityRole="button" onPress={() => setYer({ sayfa: sonSayfa })} style={({ pressed }) => [st.devam, { opacity: pressed ? 0.85 : 1, backgroundColor: krem.zemin }]}>
          <ImageBackground source={krem.doku} resizeMode="repeat" style={StyleSheet.absoluteFill} />
          <View style={[st.devamSirt, { backgroundColor: krem.serit }]} />
          <View style={{ flex: 1 }}>
            <Text style={st.devamUst}>{ayar.sonSayfa ? 'KALDIĞIN YERDEN DEVAM ET' : 'KUR’ÂN-I KERÎM'}</Text>
            <Text style={st.devamAd}>{ayar.sonSayfa ? `${sonSure.ad} Sûresi` : 'Baştan okumaya başla'}</Text>
            <Text style={st.devamAlt}>{ayar.sonSayfa ? `${sonSayfa}. sayfa` : '114 sûre, 604 sayfa, Türkçe mealiyle'}</Text>
          </View>
          {fontHazir && <Text style={st.devamArapca}>{ayar.sonSayfa ? sonSure.arapca : 'القرآن'}</Text>}
          <Ionicons name="chevron-forward" size={18} color={krem.altin} />
        </Pressable>
      )}

      <View style={[st.ara, { backgroundColor: theme.surface, borderColor: theme.borderStrong }]}>
        <Ionicons name="search" size={17} color={theme.textMuted} />
        <TextInput
          value={sorgu}
          onChangeText={setSorgu}
          placeholder="Sûre ara ya da ayete git: Bakara 255"
          placeholderTextColor={theme.textMuted}
          autoCorrect={false}
          returnKeyType="search"
          style={[st.araYazi, { color: theme.text }]}
        />
        {sorgu.length > 0 && (
          <Pressable accessibilityLabel="Aramayı temizle" hitSlop={8} onPress={() => setSorgu('')}>
            <Ionicons name="close-circle" size={18} color={theme.textMuted} />
          </Pressable>
        )}
      </View>

      {sonuc.git && (
        <Pressable onPress={() => setYer({ sayfa: sonuc.git!.sayfa, hedef: { sure: sonuc.git!.sure, ayet: sonuc.git!.ayet } })} style={[st.git, { backgroundColor: theme.primary }]}>
          <Ionicons name="arrow-forward-circle" size={18} color={theme.textOnPrimary} />
          <Text style={{ color: theme.textOnPrimary, fontSize: 14, fontWeight: '800' }}>{`Git: ${sonuc.git.etiket}`}</Text>
        </Pressable>
      )}

      {!ariyor && (
        <>
          <View style={st.sikSatir}>
            {SIK_OKUNAN.map(([ad, s, a]) => (
              <Pressable key={ad} onPress={() => setYer(ayetYeri(s, a))} style={[st.sik, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={{ color: theme.textSecondary, fontSize: 12.5, fontWeight: '700' }}>{ad}</Text>
              </Pressable>
            ))}
          </View>
          <View style={st.gorunumler}>
            {([['sure', 'Sûreler'], ['cuz', 'Cüzler'], ['yerimi', `Yer imleri${ayar.yerImleri.length ? ` (${ayar.yerImleri.length})` : ''}`]] as [Gorunum, string][]).map(([k, e]) => (
              <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: gorunum === k }} onPress={() => setGorunum(k)} style={[st.gorunum, { borderBottomColor: gorunum === k ? theme.gold : 'transparent' }]}>
                <Text style={{ color: gorunum === k ? theme.text : theme.textMuted, fontSize: 14, fontWeight: '800' }}>{e}</Text>
              </Pressable>
            ))}
          </View>
        </>
      )}
    </View>
  );

  return (
    <>
      <FlatList
        data={satirlar}
        keyExtractor={(s) => s.anahtar}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        ListHeaderComponent={baslik}
        ListEmptyComponent={
          <Text style={[st.bos, { color: theme.textMuted }]}>
            {ariyor ? (sonuc.git ? '' : 'Bu adla bir sûre bulunamadı.') : 'Henüz yer imi yok. Okurken bir ayete dokun, “Yer imi koy”u seç.'}
          </Text>
        }
        ListFooterComponent={ariyor ? undefined : <Kaynaklar theme={theme} />}
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => setYer(item.yer)} style={({ pressed }) => [st.satir, { borderBottomColor: theme.border, opacity: pressed ? 0.6 : 1 }]}>
            <YildizNo no={item.no} renk={theme.gold} yazi={theme.text} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>{item.ad}</Text>
              <Text style={{ color: theme.textMuted, fontSize: 12.5, marginTop: 2 }}>{item.alt}</Text>
            </View>
            {item.arapca && fontHazir ? <Text style={[st.satirArapca, { color: theme.gold }]}>{item.arapca}</Text> : null}
            {item.sil ? (
              <Pressable accessibilityLabel="Yer imini kaldır" hitSlop={10} onPress={item.sil}><Ionicons name="trash-outline" size={18} color={theme.textMuted} /></Pressable>
            ) : null}
          </Pressable>
        )}
      />
      {fontHazir && hazir && <KuranOkuyucu yer={yer} theme={theme} onKapat={() => { setYer(null); setSorgu(''); }} />}
    </>
  );
};

const Kaynaklar: React.FC<{ theme: AppTheme }> = ({ theme }) => (
  <View style={[st.kaynak, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
    <Text style={{ color: theme.text, fontSize: 13, fontWeight: '800' }}>Kaynaklar</Text>
    <Text style={[st.kaynakYazi, { color: theme.textSecondary }]}>
      {`Arapça metin: ${KURAN_KAYNAK.arapca}. `}
      <Text accessibilityRole="link" style={{ color: theme.gold, fontWeight: '700' }} onPress={() => Linking.openURL(KURAN_KAYNAK.arapcaUrl)}>tanzil.net</Text>
    </Text>
    <Text style={[st.kaynakYazi, { color: theme.textSecondary }]}>
      {`Türkçe meal: ${KURAN_KAYNAK.meal} (${KURAN_KAYNAK.mealSurum}). `}
      <Text accessibilityRole="link" style={{ color: theme.gold, fontWeight: '700' }} onPress={() => Linking.openURL(KURAN_KAYNAK.mealUrl)}>quranenc.com</Text>
    </Text>
    <Text style={[st.kaynakYazi, { color: theme.textSecondary }]}>Yazı tipi: Scheherazade New, SIL Global (OFL 1.1). Arapça, kolay okunan imlâ ile yazılmıştır.</Text>
  </View>
);

const st = StyleSheet.create({
  devam: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingVertical: 14, paddingRight: 12, paddingLeft: 24, overflow: 'hidden' },
  devamSirt: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 11 },
  devamUst: { color: '#9C6F1E', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.1 },
  devamAd: { color: '#1E1710', fontSize: 18, fontWeight: '800', marginTop: 3 },
  devamAlt: { color: '#6B5A40', fontSize: 13, marginTop: 2 },
  devamArapca: { fontFamily: KURAN_FONT, fontSize: 28, lineHeight: 58, color: '#1B3264', marginVertical: -10 },
  ara: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 12, borderWidth: 1 },
  araYazi: { flex: 1, fontSize: 14.5, paddingVertical: 0 },
  git: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, padding: 12 },
  sikSatir: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  sik: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, borderWidth: 1 },
  gorunumler: { flexDirection: 'row', gap: 18, marginTop: 2 },
  gorunum: { paddingVertical: 8, borderBottomWidth: 2.5 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth },
  satirArapca: { fontFamily: KURAN_FONT, fontSize: 24, lineHeight: 50, marginVertical: -6, writingDirection: 'rtl' },
  bos: { textAlign: 'center', fontSize: 13.5, lineHeight: 20, paddingVertical: 26, paddingHorizontal: 20 },
  kaynak: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 6, marginTop: 18 },
  kaynakYazi: { fontSize: 12, lineHeight: 18 },
});
