import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  generateDateRangeSchedule,
  getGregorianMeta,
  getHijriDate,
  toDateKey,
} from '../services/prayerService';
import { RELIGIOUS_DAYS } from '../data/dailyContent';

type CalendarTab = 'imsakiye' | 'dini';
type RangeDays = 7 | 30;

export const CalendarScreen: React.FC = () => {
  const { city, theme } = useApp();
  const [subTab, setSubTab] = useState<CalendarTab>('imsakiye');
  const [rangeDays, setRangeDays] = useState<RangeDays>(7);

  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const todayKey = toDateKey(today);

  const schedules = useMemo(
    () => generateDateRangeSchedule(city, today, rangeDays),
    [city, today, rangeDays]
  );

  const upcomingReligiousDays = useMemo(() => {
    const msPerDay = 1000 * 60 * 60 * 24;
    return RELIGIOUS_DAYS.map((item) => {
      const [y, m, d] = item.date.split('-').map(Number);
      const target = new Date(y, m - 1, d);
      const diffDays = Math.round(
        (target.getTime() - today.getTime()) / msPerDay
      );
      const greg = getGregorianMeta(target);
      return {
        ...item,
        diffDays,
        formattedGreg: `${greg.day} ${greg.monthName} ${greg.year}`,
        weekday: greg.weekdayName,
      };
    }).filter((item) => item.diffDays >= 0);
  }, [today]);

  const nextHighlight = upcomingReligiousDays[0];

  return (
    <View style={[styles.root, { backgroundColor: theme.screenBg }]}>
      {/* Screen Header */}
      <View style={styles.headerBlock}>
        <View>
          <Text style={[styles.eyebrow, { color: theme.gold }]}>
            {city.name.toLocaleUpperCase('tr-TR')} • DİYANET METODU
          </Text>
          <Text style={[styles.screenTitle, { color: theme.text }]}>
            Takvim & Dini Günler
          </Text>
        </View>
      </View>

      {/* Sub-tab Switcher */}
      <View
        style={[
          styles.segmented,
          {
            backgroundColor: theme.surfaceMuted,
            borderColor: theme.border,
          },
        ]}
      >
        <Pressable
          onPress={() => setSubTab('imsakiye')}
          style={[
            styles.segBtn,
            subTab === 'imsakiye' && {
              backgroundColor: theme.primary,
            },
          ]}
        >
          <Text
            style={[
              styles.segLabel,
              {
                color:
                  subTab === 'imsakiye'
                    ? theme.textOnPrimary
                    : theme.textSecondary,
              },
            ]}
          >
            Vakit Çizelgesi
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setSubTab('dini')}
          style={[
            styles.segBtn,
            subTab === 'dini' && {
              backgroundColor: theme.primary,
            },
          ]}
        >
          <Text
            style={[
              styles.segLabel,
              {
                color:
                  subTab === 'dini' ? theme.textOnPrimary : theme.textSecondary,
              },
            ]}
          >
            Dini Günler ({upcomingReligiousDays.length})
          </Text>
        </Pressable>
      </View>

      {subTab === 'imsakiye' ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Range Toggle */}
          <View style={styles.rangeRow}>
            <Text style={[styles.rangeInfo, { color: theme.textSecondary }]}>
              Önümüzdeki {rangeDays} günlük vakitler
            </Text>
            <View style={styles.rangePills}>
              {([7, 30] as RangeDays[]).map((n) => {
                const active = rangeDays === n;
                return (
                  <Pressable
                    key={n}
                    onPress={() => setRangeDays(n)}
                    style={[
                      styles.rangePill,
                      {
                        backgroundColor: active
                          ? theme.primarySoft
                          : theme.surface,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.rangePillText,
                        { color: active ? theme.primary : theme.textSecondary },
                      ]}
                    >
                      {n} Gün
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Table Card */}
          <View
            style={[
              styles.tableCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {/* Column Header */}
            <View
              style={[
                styles.tableHeader,
                {
                  backgroundColor: theme.primary,
                  borderBottomColor: theme.gold,
                },
              ]}
            >
              <Text style={[styles.colDate, styles.headerText]}>Tarih</Text>
              <Text style={[styles.colTime, styles.headerText]}>İms</Text>
              <Text style={[styles.colTime, styles.headerText]}>Gün</Text>
              <Text style={[styles.colTime, styles.headerText]}>Öğl</Text>
              <Text style={[styles.colTime, styles.headerText]}>İki</Text>
              <Text style={[styles.colTime, styles.headerText]}>Akş</Text>
              <Text style={[styles.colTime, styles.headerText]}>Yat</Text>
            </View>

            {schedules.map((day, idx) => {
              const isCurrentDay = day.dateKey === todayKey;
              const greg = getGregorianMeta(day.date);
              const hijri = getHijriDate(day.date);
              const isFriday = day.date.getDay() === 5;
              const isLast = idx === schedules.length - 1;

              return (
                <View
                  key={day.dateKey}
                  style={[
                    styles.tableRow,
                    !isLast && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.border,
                    },
                    isCurrentDay && { backgroundColor: theme.primarySoft },
                    !isCurrentDay &&
                      isFriday && { backgroundColor: theme.goldSoft },
                  ]}
                >
                  <View style={styles.colDate}>
                    <Text
                      style={[
                        styles.cellDateMain,
                        {
                          color: isCurrentDay ? theme.primary : theme.text,
                          fontWeight: isCurrentDay ? '800' : '700',
                        },
                      ]}
                    >
                      {greg.day} {greg.monthName.slice(0, 3)}
                    </Text>
                    <Text
                      style={[styles.cellDateSub, { color: theme.textMuted }]}
                      numberOfLines={1}
                    >
                      {hijri.day} {hijri.month.length <= 6 ? hijri.month : `${hijri.month.slice(0, 5)}.`}
                    </Text>
                  </View>

                  {day.prayers.map((p) => (
                    <Text
                      key={p.key}
                      style={[
                        styles.colTime,
                        styles.cellTime,
                        {
                          color: isCurrentDay
                            ? theme.primary
                            : theme.textSecondary,
                          fontWeight: isCurrentDay ? '700' : '500',
                        },
                      ]}
                    >
                      {p.formatted}
                    </Text>
                  ))}
                </View>
              );
            })}
          </View>
          <View style={{ height: 24 }} />
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Next Religious Day Spotlight */}
          {nextHighlight && (
            <View
              style={[
                styles.spotlightCard,
                {
                  backgroundColor: theme.primary,
                  borderColor: theme.gold,
                },
              ]}
            >
              <View style={styles.spotlightTop}>
                <Ionicons name="sparkles" size={16} color="#E5BE67" />
                <Text style={styles.spotlightEyebrow}>
                  YAKLAŞAN MÜBAREK GÜN
                </Text>
              </View>
              <Text style={styles.spotlightTitle}>{nextHighlight.title}</Text>
              <Text style={styles.spotlightDesc}>
                {nextHighlight.description}
              </Text>
              <View style={styles.spotlightFooter}>
                <Text style={styles.spotlightDate}>
                  {nextHighlight.formattedGreg} • {nextHighlight.hijriDate}
                </Text>
                <View style={styles.spotlightBadge}>
                  <Text style={styles.spotlightBadgeText}>
                    {nextHighlight.diffDays === 0
                      ? 'BUGÜN'
                      : `${nextHighlight.diffDays} GÜN KALDI`}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Full Upcoming List */}
          {upcomingReligiousDays.map((item) => {
            const badgeColor =
              item.category === 'bayram'
                ? theme.accentRed
                : item.category === 'kandil'
                ? theme.gold
                : theme.primary;

            return (
              <View
                key={item.id}
                style={[
                  styles.dayCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.dayCardLeft}>
                  <View
                    style={[
                      styles.categoryDot,
                      { backgroundColor: badgeColor },
                    ]}
                  />
                  <View style={styles.dayTextWrap}>
                    <Text style={[styles.dayTitle, { color: theme.text }]}>
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.dayMeta,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {item.formattedGreg} ({item.weekday})
                    </Text>
                    <Text style={[styles.dayHijri, { color: theme.gold }]}>
                      {item.hijriDate}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.countdownPill,
                    { backgroundColor: theme.surfaceMuted },
                  ]}
                >
                  <Text
                    style={[
                      styles.countdownNum,
                      { color: theme.primary },
                    ]}
                  >
                    {item.diffDays === 0 ? 'Bugün' : item.diffDays}
                  </Text>
                  {item.diffDays > 0 && (
                    <Text
                      style={[styles.countdownUnit, { color: theme.textMuted }]}
                    >
                      gün
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
          <View style={{ height: 24 }} />
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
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
    fontSize: 13,
    fontWeight: '700',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  rangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  rangeInfo: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  rangePills: {
    flexDirection: 'row',
    gap: 6,
  },
  rangePill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1,
  },
  rangePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tableCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 2,
  },
  headerText: {
    color: '#FAF7F0',
    fontSize: 11,
    fontWeight: '800',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  colDate: {
    flex: 1.45,
  },
  colTime: {
    flex: 1,
    textAlign: 'center',
  },
  cellDateMain: {
    fontSize: 12,
  },
  cellDateSub: {
    fontSize: 9.5,
    marginTop: 1,
  },
  cellTime: {
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  spotlightCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 4,
  },
  spotlightTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  spotlightEyebrow: {
    color: '#E5BE67',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  spotlightTitle: {
    color: '#FAF7F0',
    fontSize: 20,
    fontWeight: '800',
  },
  spotlightDesc: {
    color: 'rgba(250,247,240,0.82)',
    fontSize: 13,
    marginTop: 4,
    lineHeight: 19,
  },
  spotlightFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.14)',
  },
  spotlightDate: {
    color: 'rgba(250,247,240,0.9)',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  spotlightBadge: {
    backgroundColor: '#E5BE67',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  spotlightBadgeText: {
    color: '#0B352A',
    fontSize: 10.5,
    fontWeight: '800',
  },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  dayCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 10,
  },
  categoryDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  dayTextWrap: {
    flex: 1,
  },
  dayTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  dayMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  dayHijri: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  countdownPill: {
    minWidth: 58,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  countdownNum: {
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  countdownUnit: {
    fontSize: 10,
    fontWeight: '600',
  },
});
