import React, { useEffect, useMemo, useState } from 'react';
import {
  AppState,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { SoundPickerModal } from '../components/SoundPickerModal';
import { ZikirCounter } from '../components/ZikirCounter';
import { soundInfo } from '../data/notificationSounds';
import { WidgetLocationState, widgetLocationState } from '../services/widgetCityService';
import { getLiveEnabled, liveSupported, setLiveEnabled } from '../services/liveActivityService';
import { KazaKey, useApp } from '../context/AppContext';
import { ZIKIR_PRESETS } from '../data/dailyContent';
import { PrayerKey, toDateKey } from '../services/prayerService';
import {
  ReminderMinutes,
  effectiveAtTimeSound,
  sendTestNotification,
} from '../services/notificationService';

interface Props {
  onOpenCityPicker: () => void;
  initialSubTab?: SubTab;
  subTabSignal?: number;
  onSubTabChange?: (t: SubTab) => void;
}

export type SubTab = 'zikir' | 'kaza' | 'ayarlar';

const TARGET_OPTIONS = [33, 99, 100, 0];
const MINUTES_OPTIONS: ReminderMinutes[] = [0, 15, 30, 45, 60];
function bumpDaily(daily: Record<string, number> | undefined, delta: number) {
  const key = toDateKey(new Date());
  const next: Record<string, number> = { ...(daily || {}) };
  next[key] = Math.max(0, (next[key] ?? 0) + delta);
  const keys = Object.keys(next).sort();
  while (keys.length > 40) delete next[keys.shift() as string];
  return next;
}

function soundLabel(id: string): string {
  if (id === 'varsayilan') return 'Telefon Sesi';
  if (id === 'sessiz') return 'Sessiz';
  return soundInfo(id)?.label ?? id;
}
const PRAYER_NOTIF_ROWS: { key: PrayerKey; label: string }[] = [
  { key: 'fajr', label: 'İmsak' },
  { key: 'sunrise', label: 'Güneş' },
  { key: 'dhuhr', label: 'Öğle' },
  { key: 'asr', label: 'İkindi' },
  { key: 'maghrib', label: 'Akşam' },
  { key: 'isha', label: 'Yatsı' },
];
const KAZA_ROWS: { key: KazaKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'sabah', label: 'Sabah Namazı', icon: 'moon-outline' },
  { key: 'ogle', label: 'Öğle Namazı', icon: 'sunny' },
  { key: 'ikindi', label: 'İkindi Namazı', icon: 'partly-sunny-outline' },
  { key: 'aksam', label: 'Akşam Namazı', icon: 'cloudy-night-outline' },
  { key: 'yatsi', label: 'Yatsı Namazı', icon: 'moon' },
  { key: 'vitir', label: 'Vitir Namazı', icon: 'star-outline' },
  { key: 'oruc', label: 'Kaza Orucu (Gün)', icon: 'calendar-outline' },
];

export const ZikirSettingsScreen: React.FC<Props> = ({
  onOpenCityPicker,
  initialSubTab = 'zikir',
  subTabSignal = 0,
  onSubTabChange,
}) => {
  const {
    city,
    cityKnown,
    autoLocation,
    locationDenied,
    theme,
    themeMode,
    setThemeMode,
    detectLocationCity,
    isLocating,
    zikir,
    updateZikir,
    notificationSettings,
    updateNotificationSettings,
    completedPrayers,
    kazaCounts,
    adjustKaza,
    addKazaYears,
    resetKaza,
  } = useApp();
  const [testNotifMsg, setTestNotifMsg] = useState<string | null>(null);
  const [soundPicker, setSoundPicker] = useState<'atTime' | 'reminder' | PrayerKey | null>(null);
  const [liveOn, setLiveOn] = useState(false);
  const [liveOk] = useState(() => liveSupported());
  const [widgetHelp, setWidgetHelp] = useState(false);
  useEffect(() => {
    getLiveEnabled().then(setLiveOn).catch(() => {});
  }, []);
  /** Eklenmiş widget'ın konum durumu (iOS) */
  const [widgetState, setWidgetState] = useState<WidgetLocationState>('yok');
  const widgetLoc = widgetState === 'acik';
  useEffect(() => {
    const read = () => {
      widgetLocationState().then(setWidgetState);
    };
    read();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && read());
    return () => sub.remove();
  }, [locationDenied]);

  const [subTab, setSubTab] = useState<SubTab>(initialSubTab);

  useEffect(() => {
    if (subTabSignal > 0) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab, subTabSignal]);
  useEffect(() => {
    onSubTabChange?.(subTab);
  }, [subTab]);

  const activeZikirDisplay = useMemo(() => {
    if (zikir.presetId === 'custom' && zikir.customName) {
      return {
        id: 'custom',
        name: zikir.customName,
        arabic: zikir.customArabic ?? 'ذِكْرُ اللَّهِ',
        meaning: zikir.customMeaning ?? 'Özel Esmâ / Zikir',
      };
    }
    return (
      ZIKIR_PRESETS.find((p) => p.id === zikir.presetId) ?? ZIKIR_PRESETS[0]
    );
  }, [zikir.presetId, zikir.customName, zikir.customArabic, zikir.customMeaning]);

  const handleTapZikir = () => {
    const reachedTarget =
      zikir.target > 0 && zikir.count + 1 >= zikir.target;

    if (zikir.hapticsEnabled && Platform.OS !== 'web') {
      if (reachedTarget) {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        ).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    }

    updateZikir((prev) => {
      const nextCount = prev.count + 1;
      const daily = bumpDaily(prev.daily, 1);
      if (prev.target > 0 && nextCount >= prev.target) {
        return {
          ...prev,
          daily,
          count: 0,
          laps: prev.laps + 1,
          totalLifetime: prev.totalLifetime + 1,
        };
      }
      return {
        ...prev,
        daily,
        count: nextCount,
        totalLifetime: prev.totalLifetime + 1,
      };
    });
  };

  /** Geri al: son dokunuşu geri çevirir (tur tamamlandıysa turu da). */
  const handleUndoZikir = () => {
    if (zikir.count === 0 && zikir.laps === 0) return;
    if (zikir.hapticsEnabled && Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    updateZikir((prev) => {
      if (prev.count === 0 && prev.laps === 0) return prev;
      const base = {
        ...prev,
        daily: bumpDaily(prev.daily, -1),
        totalLifetime: Math.max(0, prev.totalLifetime - 1),
      };
      if (prev.count > 0) return { ...base, count: prev.count - 1 };
      return { ...base, laps: prev.laps - 1, count: Math.max(0, prev.target - 1) };
    });
  };

  const todayKey = toDateKey(new Date());
  const yesterdayKey = toDateKey(new Date(Date.now() - 86400000));
  const zikirToday = zikir.daily?.[todayKey] ?? 0;
  const zikirYesterday = zikir.daily?.[yesterdayKey] ?? 0;

  const handleResetZikir = () => {
    if (zikir.hapticsEnabled && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    updateZikir((prev) => ({ ...prev, count: 0, laps: 0 }));
  };

  const handleSelectPreset = (presetId: string, defaultTarget: number) => {
    updateZikir((prev) => ({
      ...prev,
      presetId,
      target: defaultTarget,
      count: 0,
      laps: 0,
    }));
  };

  // Last 7 days prayer completion history
  const last7Days = useMemo(() => {
    const shortDaysTr = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cts'];
    const today = new Date();
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - idx));
      const key = toDateKey(d);
      const count = (completedPrayers[key] ?? []).filter(
        (k) => k !== 'sunrise'
      ).length;
      return {
        key,
        dayShort: shortDaysTr[d.getDay()],
        dayNum: d.getDate(),
        count,
        isToday: idx === 6,
      };
    });
  }, [completedPrayers]);

  const totalKazaPrayers =
    kazaCounts.sabah +
    kazaCounts.ogle +
    kazaCounts.ikindi +
    kazaCounts.aksam +
    kazaCounts.yatsi +
    kazaCounts.vitir;

  // SVG Ring math
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const progress =
    zikir.target > 0 ? Math.min(1, zikir.count / zikir.target) : 0;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <View style={[styles.root, { backgroundColor: theme.screenBg }]}>
      <View style={styles.headerBlock}>
        <Text style={[styles.eyebrow, { color: theme.gold }]}>
          İBADET & TERCİHLER
        </Text>
        <Text style={[styles.screenTitle, { color: theme.text }]}>
          {subTab === 'zikir'
            ? 'Zikirmatik'
            : subTab === 'kaza'
            ? 'Kaza & İbadet Serisi'
            : 'Ayarlar'}
        </Text>
      </View>

      {/* 3-way Segmented Switcher */}
      <View
        style={[
          styles.segmented,
          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
        ]}
      >
        {(
          [
            { key: 'zikir', label: 'Zikirmatik' },
            { key: 'kaza', label: 'Kaza & Seri' },
            { key: 'ayarlar', label: 'Ayarlar' },
          ] as { key: SubTab; label: string }[]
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

      {subTab === 'zikir' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Preset Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetRow}
          >
            {zikir.presetId === 'custom' && zikir.customName && (
              <View
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: theme.gold,
                    borderColor: theme.gold,
                  },
                ]}
              >
                <Text style={[styles.presetChipText, { color: '#1B2420' }]}>
                  ★ {zikir.customName}
                </Text>
              </View>
            )}
            {ZIKIR_PRESETS.map((preset) => {
              const selected = preset.id === activeZikirDisplay.id;
              return (
                <Pressable
                  key={preset.id}
                  onPress={() =>
                    handleSelectPreset(preset.id, preset.defaultTarget)
                  }
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: selected ? theme.primary : theme.surface,
                      borderColor: selected ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.presetChipText,
                      {
                        color: selected
                          ? theme.textOnPrimary
                          : theme.textSecondary,
                      },
                    ]}
                  >
                    {preset.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Active Zikir Display Card */}
          <View
            style={[
              styles.zikirCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <Text style={[styles.arabicText, { color: theme.gold }]}>
              {activeZikirDisplay.arabic}
            </Text>
            <Text style={[styles.zikirName, { color: theme.text }]}>
              {activeZikirDisplay.name}
            </Text>
            <Text style={[styles.zikirMeaning, { color: theme.textSecondary }]}>
              {activeZikirDisplay.meaning}
            </Text>

            <View style={styles.ornament}>
              <View style={[styles.ornLine, { backgroundColor: theme.gold }]} />
              <View style={[styles.ornDiamond, { borderColor: theme.gold }]} />
              <View style={[styles.ornLine, { backgroundColor: theme.gold }]} />
            </View>

            <View style={[styles.triple, { borderColor: theme.border }]}>
              {[
                { icon: 'sunny-outline', label: 'BUGÜN', value: zikirToday },
                { icon: 'moon-outline', label: 'DÜN', value: zikirYesterday },
                { icon: 'star-outline', label: 'TOPLAM', value: zikir.totalLifetime },
              ].map((it, i) => (
                <View
                  key={it.label}
                  style={[styles.tripleCell, i > 0 && { borderLeftWidth: 1, borderLeftColor: theme.border }]}
                >
                  <Ionicons name={it.icon as any} size={15} color={theme.gold} />
                  <Text style={[styles.tripleLabel, { color: theme.textMuted }]}>{it.label}</Text>
                  <Text style={[styles.tripleValue, { color: theme.text }]}>{it.value}</Text>
                  <Text style={[styles.tripleUnit, { color: theme.textMuted }]}>adet</Text>
                </View>
              ))}
            </View>

            <View style={styles.undoRow}>
              <Pressable
                onPress={handleUndoZikir}
                style={[styles.outlineBtn, { borderColor: theme.borderStrong }]}
                accessibilityLabel="Son zikri geri al"
              >
                <Ionicons name="arrow-undo-outline" size={15} color={theme.gold} />
                <Text style={[styles.outlineBtnText, { color: theme.text }]}>Geri Al</Text>
              </Pressable>
              <Pressable
                onPress={handleResetZikir}
                style={[styles.outlineBtn, { borderColor: theme.borderStrong }]}
                accessibilityLabel="Sayacı sıfırla"
              >
                <Ionicons name="refresh-outline" size={15} color={theme.gold} />
                <Text style={[styles.outlineBtnText, { color: theme.text }]}>Sıfırla</Text>
              </Pressable>
            </View>

            <View style={{ marginTop: 18, marginBottom: 6 }}>
              <ZikirCounter
                count={zikir.count}
                target={zikir.target}
                laps={zikir.laps}
                onTap={handleTapZikir}
              />
            </View>

            <View style={styles.controlsRow}>
              <View style={styles.targetPills}>
                {TARGET_OPTIONS.map((t) => {
                  const active = zikir.target === t;
                  return (
                    <Pressable
                      key={t}
                      onPress={() =>
                        updateZikir((prev) => ({
                          ...prev,
                          target: t,
                          count: 0,
                        }))
                      }
                      style={[
                        styles.targetPill,
                        {
                          backgroundColor: active
                            ? theme.primarySoft
                            : theme.surfaceMuted,
                          borderColor: active ? theme.primary : 'transparent',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.targetPillText,
                          {
                            color: active ? theme.primary : theme.textSecondary,
                          },
                        ]}
                      >
                        {t === 0 ? '∞' : t}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

            </View>
          </View>

          <View
            style={[
              styles.settingRowCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.settingRowLeft}>
              <Ionicons name="pulse-outline" size={20} color={theme.primary} />
              <Text style={[styles.settingTitle, { color: theme.text }]}>
                Dokunsal Titreşim
              </Text>
            </View>
            <Switch
              value={zikir.hapticsEnabled}
              onValueChange={(v) =>
                updateZikir((prev) => ({ ...prev, hapticsEnabled: v }))
              }
              trackColor={{ false: theme.borderStrong, true: theme.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={{ height: 24 }} />
        </ScrollView>
      )}

      {subTab === 'kaza' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Weekly 5-Prayer Streak Card */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardEyebrow, { color: theme.gold }]}>
              SON 7 GÜN NAMAZ ÇETELESİ
            </Text>
            <View style={styles.streakRow}>
              {last7Days.map((day) => {
                const full = day.count >= 5;
                return (
                  <View key={day.key} style={styles.streakCol}>
                    <View
                      style={[
                        styles.streakCircle,
                        {
                          backgroundColor: full
                            ? theme.success
                            : day.count > 0
                            ? theme.primarySoft
                            : theme.surfaceMuted,
                          borderColor: day.isToday
                            ? theme.gold
                            : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.streakNum,
                          {
                            color: full
                              ? '#FFFFFF'
                              : day.count > 0
                              ? theme.primary
                              : theme.textMuted,
                          },
                        ]}
                      >
                        {day.count}/5
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.streakDay,
                        {
                          color: day.isToday
                            ? theme.primary
                            : theme.textSecondary,
                          fontWeight: day.isToday ? '800' : '600',
                        },
                      ]}
                    >
                      {day.dayShort}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Kaza Namazı & Oruç Tracker */}
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <View style={styles.kazaTopRow}>
              <View>
                <Text style={[styles.cardEyebrow, { color: theme.gold }]}>
                  KAZA NAMAZI & ORUÇ TAKİBİ
                </Text>
                <Text style={[styles.kazaTotal, { color: theme.text }]}>
                  Toplam {totalKazaPrayers} vakit • {kazaCounts.oruc} gün oruç
                </Text>
              </View>
              {totalKazaPrayers + kazaCounts.oruc > 0 && (
                <Pressable
                  onPress={resetKaza}
                  style={[
                    styles.miniBtn,
                    { backgroundColor: theme.surfaceMuted },
                  ]}
                >
                  <Text
                    style={[styles.miniBtnText, { color: theme.textSecondary }]}
                  >
                    Sıfırla
                  </Text>
                </Pressable>
              )}
            </View>

            {/* Quick Year Helper */}
            <View style={styles.yearHelperRow}>
              <Text style={[styles.yearHelperLabel, { color: theme.textMuted }]}>
                Hızlı Kaza Ekle:
              </Text>
              <Pressable
                onPress={() => addKazaYears(1)}
                style={[
                  styles.yearChip,
                  { backgroundColor: theme.primarySoft },
                ]}
              >
                <Text style={[styles.yearChipText, { color: theme.primary }]}>
                  +1 Yıl (365)
                </Text>
              </Pressable>
              <Pressable
                onPress={() => adjustKaza('oruc', 30)}
                style={[styles.yearChip, { backgroundColor: theme.goldSoft }]}
              >
                <Text style={[styles.yearChipText, { color: theme.gold }]}>
                  +30 Oruç
                </Text>
              </Pressable>
            </View>

            {KAZA_ROWS.map((row, idx) => {
              const count = kazaCounts[row.key];
              const isLast = idx === KAZA_ROWS.length - 1;
              return (
                <View
                  key={row.key}
                  style={[
                    styles.kazaRow,
                    !isLast && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.border,
                    },
                  ]}
                >
                  <View style={styles.kazaRowLeft}>
                    <View
                      style={[
                        styles.kazaIcon,
                        { backgroundColor: theme.surfaceMuted },
                      ]}
                    >
                      <Ionicons
                        name={row.icon}
                        size={16}
                        color={theme.primary}
                      />
                    </View>
                    <Text style={[styles.kazaLabel, { color: theme.text }]}>
                      {row.label}
                    </Text>
                  </View>

                  <View style={styles.kazaControls}>
                    <Pressable
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          Haptics.impactAsync(
                            Haptics.ImpactFeedbackStyle.Light
                          ).catch(() => {});
                        }
                        adjustKaza(row.key, -1);
                      }}
                      disabled={count === 0}
                      style={[
                        styles.kazaStepBtn,
                        {
                          backgroundColor:
                            count > 0 ? theme.primary : theme.surfaceMuted,
                          opacity: count > 0 ? 1 : 0.45,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.kazaStepText,
                          {
                            color:
                              count > 0
                                ? theme.textOnPrimary
                                : theme.textMuted,
                          },
                        ]}
                      >
                        -1
                      </Text>
                    </Pressable>

                    <Text style={[styles.kazaCountVal, { color: theme.text }]}>
                      {count}
                    </Text>

                    <Pressable
                      onPress={() => adjustKaza(row.key, 1)}
                      style={[
                        styles.kazaStepBtn,
                        { backgroundColor: theme.surfaceMuted },
                      ]}
                    >
                      <Text style={[styles.kazaStepText, { color: theme.text }]}>
                        +1
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
          <View style={{ height: 24 }} />
        </ScrollView>
      )}

      {subTab === 'ayarlar' && (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Location Card */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardEyebrow, { color: theme.gold }]}>
              KONUM & İLÇE
            </Text>
            <View style={styles.locRow}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[styles.locCity, { color: theme.text }]}>
                  {cityKnown ? city.name : 'Şehir seçilmedi'}
                </Text>
                <Text style={[styles.locSub, { color: theme.textMuted }]}>
                  {cityKnown
                    ? `${city.country} • ${city.latitude.toFixed(2)}°, ${city.longitude.toFixed(2)}°`
                    : 'Vakitler ve bildirimler için şehrini seç'}
                </Text>
              </View>
              <View style={styles.locBtns}>
                <Pressable
                  onPress={() => detectLocationCity()}
                  disabled={isLocating}
                  style={[
                    styles.miniBtn,
                    { backgroundColor: theme.primarySoft },
                  ]}
                >
                  <Text style={[styles.miniBtnText, { color: theme.primary }]}>
                    {isLocating ? '...' : 'GPS'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={onOpenCityPicker}
                  style={[styles.miniBtn, { backgroundColor: theme.primary }]}
                >
                  <Text
                    style={[styles.miniBtnText, { color: theme.textOnPrimary }]}
                  >
                    Değiştir
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Theme Card */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardEyebrow, { color: theme.gold }]}>
              GÖRÜNÜM TEMASI
            </Text>
            <View style={styles.themeChoiceRow}>
              <Pressable
                onPress={() => setThemeMode('light')}
                style={[
                  styles.themeChoice,
                  {
                    backgroundColor:
                      themeMode === 'light'
                        ? theme.primarySoft
                        : theme.surfaceMuted,
                    borderColor:
                      themeMode === 'light' ? theme.primary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="sunny-outline"
                  size={20}
                  color={themeMode === 'light' ? theme.primary : theme.textMuted}
                />
                <Text
                  style={[
                    styles.themeChoiceText,
                    {
                      color:
                        themeMode === 'light'
                          ? theme.primary
                          : theme.textSecondary,
                    },
                  ]}
                >
                  Klasik Kağıt
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setThemeMode('dark')}
                style={[
                  styles.themeChoice,
                  {
                    backgroundColor:
                      themeMode === 'dark'
                        ? theme.primarySoft
                        : theme.surfaceMuted,
                    borderColor:
                      themeMode === 'dark' ? theme.primary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="moon-outline"
                  size={20}
                  color={themeMode === 'dark' ? theme.primary : theme.textMuted}
                />
                <Text
                  style={[
                    styles.themeChoiceText,
                    {
                      color:
                        themeMode === 'dark'
                          ? theme.primary
                          : theme.textSecondary,
                    },
                  ]}
                >
                  Gece Sükûnu
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Notifications & Ezan Sound Card */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.notifHeader}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[styles.cardEyebrow, { color: theme.gold }]}>
                  VAKİT BİLDİRİMLERİ & EZAN SESİ
                </Text>
                <Text style={[styles.notifSub, { color: theme.textSecondary }]}>
                  Vakit girince seçtiğin sesle bildirim, vakitten önce ney sesiyle hatırlatma
                </Text>
              </View>
              <Switch
                value={notificationSettings.enabled}
                onValueChange={(v) =>
                  updateNotificationSettings((prev) => ({
                    ...prev,
                    enabled: v,
                  }))
                }
                trackColor={{ false: theme.borderStrong, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {notificationSettings.enabled && (
              <>
                <View style={[styles.prayerSwitchRow, { marginTop: 10 }]}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={[styles.prayerSwitchLabel, { color: theme.text }]}>
                      Vakit girince ezan sesi
                    </Text>
                    <Text style={[styles.soundRowSub, { color: theme.textMuted }]}>
                      Ezan yalnızca vakit tam girdiğinde çalar
                    </Text>
                  </View>
                  <Switch
                    value={notificationSettings.ezanSound}
                    onValueChange={(v) =>
                      updateNotificationSettings((prev) => ({ ...prev, ezanSound: v }))
                    }
                    trackColor={{ false: theme.borderStrong, true: theme.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>
                <Pressable
                  onPress={() => setSoundPicker('atTime')}
                  style={[styles.soundRow, { borderColor: theme.border, backgroundColor: theme.surfaceMuted }]}
                >
                  <Ionicons name="moon-outline" size={20} color={theme.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.soundRowTitle, { color: theme.text }]}>Vakit girince çalacak ses</Text>
                    <Text style={[styles.soundRowSub, { color: theme.textMuted }]}>
                      {soundLabel(effectiveAtTimeSound({ ...notificationSettings, prayerSounds: {} }, 'dhuhr'))}
                      {' · tüm vakitler'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                </Pressable>
                <Pressable
                  onPress={() => setSoundPicker('reminder')}
                  style={[styles.soundRow, { borderColor: theme.border, backgroundColor: theme.surfaceMuted }]}
                >
                  <Ionicons name="musical-notes-outline" size={20} color={theme.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.soundRowTitle, { color: theme.text }]}>Hatırlatma sesi</Text>
                    <Text style={[styles.soundRowSub, { color: theme.textMuted }]}>
                      {soundLabel(notificationSettings.reminderSound)} · ezan sesi değil
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                </Pressable>
                <SoundPickerModal
                  visible={soundPicker !== null}
                  title={
                    soundPicker === 'atTime'
                      ? 'Vakit girince'
                      : soundPicker === 'reminder'
                      ? 'Hatırlatma sesi'
                      : `${PRAYER_NOTIF_ROWS.find((r) => r.key === soundPicker)?.label ?? ''} sesi`
                  }
                  subtitle={
                    soundPicker === 'reminder'
                      ? 'Vakitten önceki hatırlatmada çalar. Ezan sesi burada kullanılmaz, böylece vakit girmeden ezan duyulmaz.'
                      : soundPicker === 'sunrise'
                      ? 'Güneş doğuşu ezan vakti değildir, ezan seçilse bile hatırlatma sesi çalar.'
                      : 'Vakit tam girdiğinde çalar. Dinlemek için ▶ simgesine dokun.'
                  }
                  value={
                    soundPicker === 'reminder'
                      ? notificationSettings.reminderSound
                      : soundPicker === 'atTime' || soundPicker === null
                      ? notificationSettings.atTimeSound
                      : notificationSettings.prayerSounds?.[soundPicker] ?? notificationSettings.atTimeSound
                  }
                  allowEzan={soundPicker !== 'reminder' && soundPicker !== 'sunrise'}
                  theme={theme}
                  onClose={() => setSoundPicker(null)}
                  onSelect={(id) => {
                    const which = soundPicker;
                    updateNotificationSettings((prev) => {
                      if (which === 'reminder') return { ...prev, reminderSound: id as any };
                      if (which === 'atTime') return { ...prev, atTimeSound: id as any, prayerSounds: {} };
                      if (which) {
                        const ps = { ...(prev.prayerSounds || {}) } as any;
                        if (id === prev.atTimeSound) delete ps[which];
                        else ps[which] = id;
                        return { ...prev, prayerSounds: ps, ...(id === 'ezan' ? { ezanSound: true } : {}) };
                      }
                      return prev;
                    });
                    setSoundPicker(null);
                  }}
                />

                <View style={[styles.prayerSwitchRow, { marginTop: 10 }]}>
                  <Text style={[styles.prayerSwitchLabel, { color: theme.text }]}>
                    Vakit girince bildir
                  </Text>
                  <Switch
                    value={notificationSettings.atTime}
                    onValueChange={(v) =>
                      updateNotificationSettings((prev) => ({ ...prev, atTime: v }))
                    }
                    trackColor={{ false: theme.borderStrong, true: theme.primary }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View style={styles.minutesWrap}>
                  <Text
                    style={[styles.minutesLabel, { color: theme.textMuted }]}
                  >
                    Vakitten Önce Hatırlat
                  </Text>
                  <View style={styles.minutesPills}>
                    {MINUTES_OPTIONS.map((m) => {
                      const active = notificationSettings.reminderMinutes === m;
                      return (
                        <Pressable
                          key={m}
                          onPress={() =>
                            updateNotificationSettings((prev) => ({
                              ...prev,
                              reminderMinutes: m,
                            }))
                          }
                          style={[
                            styles.minutePill,
                            {
                              backgroundColor: active
                                ? theme.primary
                                : theme.surfaceMuted,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.minutePillText,
                              {
                                color: active
                                  ? theme.textOnPrimary
                                  : theme.textSecondary,
                              },
                            ]}
                          >
                            {m === 0 ? 'Kapalı' : `${m} dk`}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  {notificationSettings.reminderMinutes > 0 && (
                    <Text style={[styles.notifSub, { color: theme.textMuted, marginTop: 8 }]}>
                      Örnek: “İkindi vaktinin girmesine {notificationSettings.reminderMinutes} dakika var.” Hatırlatmada ezan okunmaz.
                    </Text>
                  )}
                </View>

                <Pressable
                  onPress={async () => {
                    const ok = await sendTestNotification(
                      notificationSettings,
                      cityKnown ? city.name : 'şehir seçilmedi'
                    );
                    setTestNotifMsg(
                      ok
                        ? '5 saniye içinde örnek bildirim gelecek.'
                        : 'Bildirim izni yok. Ayarlar > Mihrab > Bildirimler bölümünden izin verebilirsin.'
                    );
                  }}
                  style={({ pressed }) => [
                    styles.testNotifBtn,
                    { borderColor: theme.primary, opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <Ionicons name="notifications-outline" size={16} color={theme.primary} />
                  <Text style={[styles.testNotifText, { color: theme.primary }]}>
                    Bildirimi Dene
                  </Text>
                </Pressable>
                {testNotifMsg ? (
                  <Text style={[styles.notifSub, { color: theme.textSecondary, marginTop: 6 }]}>
                    {testNotifMsg}
                  </Text>
                ) : null}

                <View
                  style={[
                    styles.prayerSwitchList,
                    { borderTopColor: theme.border },
                  ]}
                >
                  {PRAYER_NOTIF_ROWS.map((row) => (
                    <View key={row.key} style={styles.prayerSwitchRow}>
                      <Text
                        style={[styles.prayerSwitchLabel, { color: theme.text }]}
                      >
                        {row.label}
                      </Text>
                      {notificationSettings.prayers[row.key] && notificationSettings.atTime && (
                        <Pressable
                          onPress={() => setSoundPicker(row.key)}
                          style={[styles.prayerSoundChip, { backgroundColor: theme.surfaceMuted }]}
                          accessibilityLabel={`${row.label} bildirim sesi`}
                        >
                          <Ionicons name="musical-note" size={12} color={theme.primary} />
                          <Text style={[styles.prayerSoundChipText, { color: theme.textSecondary }]} numberOfLines={1}>
                            {soundLabel(effectiveAtTimeSound(notificationSettings, row.key))}
                          </Text>
                        </Pressable>
                      )}
                      <Switch
                        value={notificationSettings.prayers[row.key]}
                        onValueChange={(v) =>
                          updateNotificationSettings((prev) => ({
                            ...prev,
                            prayers: { ...prev.prayers, [row.key]: v },
                          }))
                        }
                        trackColor={{
                          false: theme.borderStrong,
                          true: theme.primary,
                        }}
                        thumbColor="#FFFFFF"
                      />
                    </View>
                  ))}
                  <Text style={[styles.vibrateNote, { color: theme.textMuted }]}>
                    Telefon sessizdeyken ses çalmaz, bildirim titreşimle gelir. Titreşim
                    iPhone Ayarlar › Ses ve Dokunuş bölümündeki sessiz mod titreşimi
                    ayarına bağlıdır. "Sessiz" seçeneği sesi kapatır, titreşimi bırakır.
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Lock screen & widget card */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardEyebrow, { color: theme.gold }]}>
              KİLİT EKRANI & WIDGET
            </Text>
            <View style={[styles.prayerSwitchRow, { marginTop: 6 }]}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={[styles.prayerSwitchLabel, { color: theme.text }]}>
                  Kilit ekranında vakitler
                </Text>
                <Text style={[styles.soundRowSub, { color: theme.textMuted }]}>
                  Ekranı yukarıdan aşağı çekince altı vakit ve sıradaki vakte kalan süre görünür.
                </Text>
              </View>
              <Switch
                value={liveOn}
                disabled={!liveOk}
                onValueChange={async (v) => {
                  setLiveOn(v);
                  const ok = await setLiveEnabled(v, cityKnown ? city : null);
                  if (v && !ok) setLiveOn(false);
                }}
                trackColor={{ false: theme.borderStrong, true: theme.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
            <Text style={[styles.vibrateNote, { color: theme.textMuted }]}>
              {liveOk
                ? 'iOS bu görünümü en fazla 8 saat tutar; Mihrab’ı her açtığında yeniden başlar. Sürekli görmek için kilit ekranına “Tüm Vakitler” widget’ını ekleyebilirsin.'
                : 'Bu iPhone’da Canlı Etkinlikler kapalı. iPhone Ayarlar › Mihrab › Canlı Etkinlikler’den açabilirsin.'}
            </Text>

            {widgetState !== 'yok' && (
              <Pressable
                onPress={() => Linking.openSettings()}
                style={[styles.soundRow, { borderColor: theme.border, backgroundColor: theme.surfaceMuted }]}
              >
                <Ionicons
                  name={!autoLocation || widgetLoc ? 'location' : 'location-outline'}
                  size={20}
                  color={!autoLocation || widgetLoc ? theme.primary : theme.gold}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.soundRowTitle, { color: theme.text }]}>
                    {!cityKnown
                      ? 'Widget şehir bekliyor'
                      : !autoLocation
                      ? `Widget şehri: ${city.name}`
                      : widgetLoc
                      ? 'Widget konumu: kendiliğinden'
                      : 'Widget konumu: Mihrab’ı açınca'}
                  </Text>
                  <Text style={[styles.soundRowSub, { color: theme.textMuted }]}>
                    {!cityKnown
                      ? 'Şehrini seçince widget’lar da onu gösterir.'
                      : !autoLocation
                      ? 'Widget’lar burada seçtiğin şehri gösterir.'
                      : widgetLoc
                      ? 'Başka şehre gidince widget’lar kendiliğinden güncellenebilir. Bildirimler için Mihrab’ı bir kez aç.'
                      : 'Başka şehre gidince Mihrab’ı bir kez aç. Kendiliğinden değişsin istersen dokun, Konum bölümünde widget’ları da kapsayan “Kullanırken” seçeneğini seç.'}
                  </Text>
                </View>
                {autoLocation && !widgetLoc && (
                  <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                )}
              </Pressable>
            )}

            <Pressable
              onPress={() => setWidgetHelp((v) => !v)}
              style={[styles.soundRow, { borderColor: theme.border, backgroundColor: theme.surfaceMuted }]}
            >
              <Ionicons name="apps-outline" size={20} color={theme.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.soundRowTitle, { color: theme.text }]}>Widget nasıl eklenir?</Text>
                <Text style={[styles.soundRowSub, { color: theme.textMuted }]}>Ana ekran ve kilit ekranı</Text>
              </View>
              <Ionicons name={widgetHelp ? 'chevron-up' : 'chevron-down'} size={18} color={theme.textMuted} />
            </Pressable>
            {widgetHelp && (
              <View style={{ marginTop: 10, gap: 6 }}>
                <Text style={[styles.helpHead, { color: theme.gold }]}>Ana ekran</Text>
                <Text style={[styles.helpText, { color: theme.textSecondary }]}>1. Ana ekranda boş bir yere basılı tut.{'\n'}2. Sol üstteki Düzenle › Widget Ekle’ye dokun.{'\n'}3. “Mihrab”ı ara, küçük ya da orta boyu seç.</Text>
                <Text style={[styles.helpHead, { color: theme.gold }]}>Kilit ekranı</Text>
                <Text style={[styles.helpText, { color: theme.textSecondary }]}>1. Kilit ekranına basılı tut, Özelleştir › Kilit Ekranı’na dokun.{'\n'}2. Saatin altındaki widget alanına dokun.{'\n'}3. Mihrab › “Tüm Vakitler”i seç.</Text>
                <Text style={[styles.helpText, { color: theme.textMuted }]}>Widget’lar Mihrab’daki şehri gösterir. Başka bir şehir için widget’a basılı tutup Widget’ı Düzenle’yi seç.</Text>
              </View>
            )}
          </View>

          {/* About Card */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.cardEyebrow, { color: theme.gold }]}>
              MİHRAB HAKKINDA
            </Text>
            <Text style={[styles.aboutText, { color: theme.textSecondary }]}>
              Mihrab: Ezan Vakti & Takvim; Diyanet uyumlu çevrimdışı vakit
              hesaplama, canlı kıble pusulası, Hicri/Rumi/Miladi takvim
              yaprağı, Kur’an namaz sûreleri, Esmâü’l-Hüsnâ, 30 cüz hatim ve
              kaza namazı takibini tek çatı altında, tamamen reklamsız sunar.
            </Text>
            <Text style={[styles.versionText, { color: theme.textMuted }]}>
              Sürüm 1.0.8 • Reklamsız & Çevrimdışı
            </Text>
          </View>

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
  presetRow: {
    gap: 8,
    paddingVertical: 2,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  zikirCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
  },
  arabicText: {
    fontSize: 26,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  zikirName: {
    fontSize: 18,
    fontWeight: '800',
  },
  zikirMeaning: {
    fontSize: 12.5,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  ringTapArea: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countNumber: {
    fontSize: 56,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    lineHeight: 62,
  },
  targetSub: {
    fontSize: 14,
    fontWeight: '700',
  },
  tapHint: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginTop: 6,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 18,
  },
  targetPills: {
    flexDirection: 'row',
    gap: 6,
  },
  targetPill: {
    minWidth: 42,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  targetPillText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  resetBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  settingRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  settingRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  settingTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardEyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  streakRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  streakCol: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  streakCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakNum: {
    fontSize: 11,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  streakDay: {
    fontSize: 11,
  },
  kazaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kazaTotal: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  yearHelperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  yearHelperLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  yearChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  yearChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  kazaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
  },
  kazaRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  kazaIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kazaLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  kazaControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  kazaStepBtn: {
    width: 34,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kazaStepText: {
    fontSize: 13,
    fontWeight: '800',
  },
  kazaCountVal: {
    minWidth: 36,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locCity: {
    fontSize: 17,
    fontWeight: '800',
  },
  locSub: {
    fontSize: 12,
    marginTop: 2,
  },
  locBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  miniBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  miniBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  themeChoiceRow: {
    flexDirection: 'row',
    gap: 10,
  },
  themeChoice: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  themeChoiceText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notifSub: {
    fontSize: 12.5,
    marginTop: 3,
  },
  minutesWrap: {
    gap: 8,
  },
  minutesLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  minutesPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  minutePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  ornament: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12 },
  ornLine: { width: 46, height: 1, opacity: 0.7 },
  ornDiamond: { width: 8, height: 8, borderWidth: 1.2, transform: [{ rotate: '45deg' }] },
  triple: { flexDirection: 'row', borderWidth: 1, borderRadius: 16, marginTop: 16, paddingVertical: 10, alignSelf: 'stretch' },
  tripleCell: { flex: 1, alignItems: 'center', gap: 2 },
  tripleLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginTop: 2 },
  tripleValue: { fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  tripleUnit: { fontSize: 10.5 },
  undoRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 14 },
  outlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  outlineBtnText: { fontSize: 13.5, fontWeight: '600' },
  soundRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 10,
  },
  soundRowTitle: { fontSize: 15, fontWeight: '600' },
  prayerSoundChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 10,
    maxWidth: 130,
  },
  prayerSoundChipText: { fontSize: 12, fontWeight: '600' },
  vibrateNote: { fontSize: 12, lineHeight: 17, marginTop: 12 },
  helpHead: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginTop: 4 },
  helpText: { fontSize: 13.5, lineHeight: 20 },
  soundRowSub: { fontSize: 13, marginTop: 2 },
  minutePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  prayerSwitchList: {
    borderTopWidth: 1,
    paddingTop: 8,
    gap: 4,
  },
  prayerSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  prayerSwitchLabel: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '600',
  },
  aboutText: {
    fontSize: 13,
    lineHeight: 20,
  },
  versionText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  testNotifBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
  },
  testNotifText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
