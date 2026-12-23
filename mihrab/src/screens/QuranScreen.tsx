import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  DAILY_DUAS,
  ESMAUL_HUSNA,
  QURAN_SURAHS,
  SurahEntry,
} from '../data/quranAndEsma';
import { normalizeTurkish } from '../data/cities';
import { TajweedText } from '../components/TajweedText';
import { TajweedLessons } from '../components/TajweedLessons';

interface Props {
  onOpenZikirWithCustom: () => void;
}

type QuranTab = 'sureler' | 'tecvid' | 'esma' | 'hatim';

export const QuranScreen: React.FC<Props> = ({ onOpenZikirWithCustom }) => {
  const {
    theme,
    completedCuz,
    toggleHatimCuz,
    resetHatim,
    startCustomZikir,
  } = useApp();

  const [subTab, setSubTab] = useState<QuranTab>('sureler');
  const [selectedSurah, setSelectedSurah] = useState<SurahEntry | null>(
    QURAN_SURAHS[0]
  );
  const [fontScale, setFontScale] = useState<number>(1);
  const [showTranslit, setShowTranslit] = useState(true);
  const [tajweedOn, setTajweedOn] = useState(true);
  const [esmaQuery, setEsmaQuery] = useState('');

  const filteredEsma = useMemo(() => {
    const q = normalizeTurkish(esmaQuery);
    if (!q) return ESMAUL_HUSNA;
    return ESMAUL_HUSNA.filter(
      (e) =>
        normalizeTurkish(e.name).includes(q) ||
        normalizeTurkish(e.meaning).includes(q)
    );
  }, [esmaQuery]);

  const hatimPercent = Math.round((completedCuz.length / 30) * 100);

  const handleToggleCuz = (cuz: number) => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    toggleHatimCuz(cuz);
  };

  const handleSendToZikir = (
    name: string,
    arabic: string,
    meaning: string,
    target: number
  ) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    startCustomZikir({ name, arabic, meaning, target });
    onOpenZikirWithCustom();
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.screenBg }]}>
      <View style={styles.headerBlock}>
        <Text style={[styles.eyebrow, { color: theme.gold }]}>
          ÇEVRİMDIŞI KÜTÜPHANE
        </Text>
        <Text style={[styles.screenTitle, { color: theme.text }]}>
          Kur’an, Esmâ & Hatim
        </Text>
      </View>

      {/* Segmented Control */}
      <View
        style={[
          styles.segmented,
          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
        ]}
      >
        {(
          [
            { key: 'sureler', label: 'Sûreler' },
            { key: 'tecvid', label: 'Tecvid' },
            { key: 'esma', label: 'Esmâ' },
            { key: 'hatim', label: 'Hatim & Dua' },
          ] as { key: QuranTab; label: string }[]
        ).map((tab) => {
          const active = subTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setSubTab(tab.key)}
              style={[
                styles.segBtn,
                active && { backgroundColor: theme.primary },
              ]}
            >
              <Text
                style={[
                  styles.segLabel,
                  {
                    color: active ? theme.textOnPrimary : theme.textSecondary,
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {subTab === 'sureler' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Horizontal Surah Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {QURAN_SURAHS.map((s) => {
              const active = selectedSurah?.id === s.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => setSelectedSurah(s)}
                  style={[
                    styles.surahChip,
                    {
                      backgroundColor: active ? theme.primary : theme.surface,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.surahChipText,
                      {
                        color: active
                          ? theme.textOnPrimary
                          : theme.textSecondary,
                      },
                    ]}
                  >
                    {s.name.replace(' Sûresi', '')}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Active Surah Reader Card */}
          {selectedSurah && (
            <View
              style={[
                styles.readerCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.borderStrong,
                },
              ]}
            >
              <View
                style={[
                  styles.readerTop,
                  {
                    backgroundColor: theme.headerBg,
                    borderBottomColor: theme.gold,
                  },
                ]}
              >
                <View>
                  <Text style={styles.readerArabicTitle}>
                    {selectedSurah.arabicName}
                  </Text>
                  <Text style={styles.readerName}>
                    {selectedSurah.name} • {selectedSurah.ayahCount} Ayet
                  </Text>
                </View>

                <View style={styles.readerControls}>
                  <Pressable
                    onPress={() =>
                      setFontScale((v) => Math.max(0.85, +(v - 0.1).toFixed(2)))
                    }
                    style={styles.fontBtn}
                  >
                    <Text style={styles.fontBtnText}>A-</Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setFontScale((v) => Math.min(1.35, +(v + 0.1).toFixed(2)))
                    }
                    style={styles.fontBtn}
                  >
                    <Text style={styles.fontBtnText}>A+</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.readerBody}>
                {/* Arabic Text */}
                <TajweedText
                  arabic={selectedSurah.arabic}
                  colored={tajweedOn}
                  theme={theme}
                  style={{
                    ...styles.arabicPassage,
                    color: theme.text,
                    fontSize: 24 * fontScale,
                    lineHeight: 46 * fontScale,
                  }}
                />

                {/* Toggle Transliteration */}
                <View style={styles.toggleRow}>
                  <Pressable
                    onPress={() => setTajweedOn((v) => !v)}
                    style={[
                      styles.togglePill,
                      { backgroundColor: tajweedOn ? theme.primary : theme.surfaceMuted },
                    ]}
                  >
                    <Ionicons
                      name="color-palette-outline"
                      size={14}
                      color={tajweedOn ? theme.textOnPrimary : theme.primary}
                    />
                    <Text
                      style={[
                        styles.togglePillText,
                        { color: tajweedOn ? theme.textOnPrimary : theme.primary },
                      ]}
                    >
                      {tajweedOn ? 'Tecvidli' : 'Tecvidsiz'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setShowTranslit((v) => !v)}
                    style={[
                      styles.togglePill,
                      { backgroundColor: theme.surfaceMuted },
                    ]}
                  >
                    <Ionicons
                      name={showTranslit ? 'eye-outline' : 'eye-off-outline'}
                      size={14}
                      color={theme.primary}
                    />
                    <Text
                      style={[styles.togglePillText, { color: theme.primary }]}
                    >
                      {showTranslit ? 'Okunuşu Gizle' : 'Okunuşu Göster'}
                    </Text>
                  </Pressable>
                </View>

                {showTranslit && (
                  <View
                    style={[
                      styles.passageBox,
                      {
                        backgroundColor: theme.surfaceMuted,
                        borderColor: theme.border,
                      },
                    ]}
                  >
                    <Text style={[styles.blockLabel, { color: theme.gold }]}>
                      TÜRKÇE OKUNUŞU
                    </Text>
                    <Text
                      style={[
                        styles.translitText,
                        {
                          color: theme.text,
                          fontSize: 14 * fontScale,
                          lineHeight: 22 * fontScale,
                        },
                      ]}
                    >
                      {selectedSurah.transliteration}
                    </Text>
                  </View>
                )}

                <View
                  style={[
                    styles.passageBox,
                    {
                      backgroundColor: theme.primarySoft,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.blockLabel, { color: theme.primary }]}>
                    MEALİ
                  </Text>
                  <Text
                    style={[
                      styles.meaningText,
                      {
                        color: theme.text,
                        fontSize: 14 * fontScale,
                        lineHeight: 22 * fontScale,
                      },
                    ]}
                  >
                    {selectedSurah.meaning}
                  </Text>
                </View>
              </View>
            </View>
          )}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}

      {subTab === 'tecvid' && <TajweedLessons theme={theme} />}

      {subTab === 'esma' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <Ionicons name="search" size={17} color={theme.textMuted} />
            <TextInput
              value={esmaQuery}
              onChangeText={setEsmaQuery}
              placeholder="Esmâ veya anlam ara (örn. Şâfî, Rezzâk, Latîf)"
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
            />
            {esmaQuery.length > 0 && (
              <Pressable onPress={() => setEsmaQuery('')}>
                <Ionicons name="close-circle" size={17} color={theme.textMuted} />
              </Pressable>
            )}
          </View>

          {filteredEsma.map((esma) => (
            <View
              key={esma.number}
              style={[
                styles.esmaCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.esmaTop}>
                <View style={styles.esmaLeft}>
                  <View
                    style={[
                      styles.esmaNumBadge,
                      { backgroundColor: theme.goldSoft },
                    ]}
                  >
                    <Text style={[styles.esmaNumText, { color: theme.gold }]}>
                      {esma.number}
                    </Text>
                  </View>
                  <View>
                    <Text style={[styles.esmaName, { color: theme.text }]}>
                      {esma.name}
                    </Text>
                    <Text
                      style={[
                        styles.esmaRecCount,
                        { color: theme.textMuted },
                      ]}
                    >
                      Önerilen Zikir: {esma.recommendedCount}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.esmaArabic, { color: theme.primary }]}>
                  {esma.arabic}
                </Text>
              </View>

              <Text style={[styles.esmaMeaning, { color: theme.textSecondary }]}>
                {esma.meaning}
              </Text>

              <Pressable
                onPress={() =>
                  handleSendToZikir(
                    `Yâ ${esma.name.replace(/^(El-|Er-|Es-|Eş-|En-)/, '')}`,
                    esma.arabic,
                    esma.meaning,
                    esma.recommendedCount
                  )
                }
                style={({ pressed }) => [
                  styles.esmaZikirBtn,
                  {
                    backgroundColor: theme.primarySoft,
                    opacity: pressed ? 0.75 : 1,
                  },
                ]}
              >
                <Ionicons
                  name="radio-button-on-outline"
                  size={15}
                  color={theme.primary}
                />
                <Text
                  style={[styles.esmaZikirBtnText, { color: theme.primary }]}
                >
                  Zikirmatikte Çek ({esma.recommendedCount})
                </Text>
              </Pressable>
            </View>
          ))}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}

      {subTab === 'hatim' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 30 Cuz Hatim Tracker */}
          <View
            style={[
              styles.hatimCard,
              { backgroundColor: theme.surface, borderColor: theme.borderStrong },
            ]}
          >
            <View style={styles.hatimHeader}>
              <View>
                <Text style={[styles.blockLabel, { color: theme.gold }]}>
                  30 CÜZ HATİM TAKİBİ
                </Text>
                <Text style={[styles.hatimCount, { color: theme.text }]}>
                  {completedCuz.length} / 30 Cüz Tamamlandı (%{hatimPercent})
                </Text>
              </View>
              {completedCuz.length > 0 && (
                <Pressable
                  onPress={resetHatim}
                  style={[
                    styles.resetMini,
                    { backgroundColor: theme.surfaceMuted },
                  ]}
                >
                  <Text
                    style={[
                      styles.resetMiniText,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Sıfırla
                  </Text>
                </Pressable>
              )}
            </View>

            <View
              style={[
                styles.hatimTrack,
                { backgroundColor: theme.surfaceMuted },
              ]}
            >
              <View
                style={[
                  styles.hatimFill,
                  {
                    backgroundColor: theme.primary,
                    width: `${hatimPercent}%`,
                  },
                ]}
              />
            </View>

            <View style={styles.cuzGrid}>
              {Array.from({ length: 30 }, (_, idx) => idx + 1).map((cuz) => {
                const done = completedCuz.includes(cuz);
                return (
                  <Pressable
                    key={cuz}
                    onPress={() => handleToggleCuz(cuz)}
                    style={[
                      styles.cuzCell,
                      {
                        backgroundColor: done
                          ? theme.primary
                          : theme.surfaceMuted,
                        borderColor: done ? theme.gold : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.cuzNum,
                        { color: done ? theme.textOnPrimary : theme.text },
                      ]}
                    >
                      {cuz}
                    </Text>
                    <Text
                      style={[
                        styles.cuzSub,
                        {
                          color: done
                            ? 'rgba(255,255,255,0.8)'
                            : theme.textMuted,
                        },
                      ]}
                    >
                      Cüz
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Daily Duas */}
          <Text style={[styles.sectionHeading, { color: theme.text }]}>
            Seçilmiş Dualar
          </Text>
          {DAILY_DUAS.map((dua) => (
            <View
              key={dua.id}
              style={[
                styles.duaCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.duaTop}>
                <Text style={[styles.duaTitle, { color: theme.text }]}>
                  {dua.title}
                </Text>
                <View
                  style={[styles.duaBadge, { backgroundColor: theme.goldSoft }]}
                >
                  <Text style={[styles.duaBadgeText, { color: theme.gold }]}>
                    {dua.occasion}
                  </Text>
                </View>
              </View>
              <Text style={[styles.duaArabic, { color: theme.primary }]}>
                {dua.arabic}
              </Text>
              <Text style={[styles.duaTranslit, { color: theme.text }]}>
                {dua.transliteration}
              </Text>
              <Text style={[styles.duaMeaning, { color: theme.textSecondary }]}>
                {dua.meaning}
              </Text>
            </View>
          ))}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBlock: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 10,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 2,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  segmented: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  segLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  surahChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  surahChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  readerCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  readerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 2,
  },
  readerArabicTitle: {
    color: '#E5BE67',
    fontSize: 19,
    fontWeight: '700',
  },
  readerName: {
    color: '#FAF7F0',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  readerControls: {
    flexDirection: 'row',
    gap: 6,
  },
  fontBtn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  fontBtnText: {
    color: '#FAF7F0',
    fontSize: 12.5,
    fontWeight: '800',
  },
  readerBody: {
    padding: 16,
    gap: 12,
  },
  arabicPassage: {
    textAlign: 'right',
    fontWeight: '500',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  togglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  togglePillText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  passageBox: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    gap: 5,
  },
  blockLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  translitText: {
    fontStyle: 'italic',
  },
  meaningText: {
    fontFamily: Platform.select({
      ios: 'Georgia',
      android: 'serif',
      default: 'Georgia',
    }),
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  esmaCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  esmaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  esmaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  esmaNumBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  esmaNumText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  esmaName: {
    fontSize: 16,
    fontWeight: '800',
  },
  esmaRecCount: {
    fontSize: 11.5,
    marginTop: 1,
  },
  esmaArabic: {
    fontSize: 24,
    fontWeight: '600',
  },
  esmaMeaning: {
    fontSize: 13,
    lineHeight: 19,
  },
  esmaZikirBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    marginTop: 2,
  },
  esmaZikirBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  hatimCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  hatimHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hatimCount: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 3,
  },
  resetMini: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  resetMiniText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  hatimTrack: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
  },
  hatimFill: {
    height: '100%',
    borderRadius: 99,
  },
  cuzGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    justifyContent: 'space-between',
  },
  cuzCell: {
    width: '17.6%',
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
  },
  cuzNum: {
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  cuzSub: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 4,
  },
  duaCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 8,
  },
  duaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  duaTitle: {
    fontSize: 15,
    fontWeight: '800',
    flex: 1,
  },
  duaBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  duaBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  duaArabic: {
    fontSize: 20,
    lineHeight: 34,
    textAlign: 'right',
  },
  duaTranslit: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  duaMeaning: {
    fontSize: 13,
    lineHeight: 19,
  },
});
