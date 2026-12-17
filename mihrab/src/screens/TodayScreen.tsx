import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  calculatePrayerSchedule,
  getGregorianMeta,
  getNextPrayerInfo,
  toDateKey,
} from '../services/prayerService';
import { getDailyLeafContent } from '../data/dailyContent';
import { CalendarLeafHeader } from '../components/CalendarLeafHeader';
import { WeekDateStrip } from '../components/WeekDateStrip';
import { CountdownBanner } from '../components/CountdownBanner';
import { PrayerListCard } from '../components/PrayerListCard';
import { DailyWisdomCard } from '../components/DailyWisdomCard';

interface Props {
  onOpenCityPicker: () => void;
  onOpenQibla: () => void;
  onOpenKaza: () => void;
}

export const TodayScreen: React.FC<Props> = ({
  onOpenCityPicker,
  onOpenQibla,
  onOpenKaza,
}) => {
  const {
    city,
    theme,
    toggleTheme,
    completedPrayers,
    togglePrayerCompleted,
  } = useApp();

  const [now, setNow] = useState(() => new Date());
  const [dayOffset, setDayOffset] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const selectedDate = useMemo(() => {
    const d = new Date(now);
    d.setDate(now.getDate() + dayOffset);
    return d;
  }, [now, dayOffset]);

  const isToday = dayOffset === 0;
  const dateKey = toDateKey(selectedDate);

  const schedule = useMemo(
    () => calculatePrayerSchedule(city, selectedDate),
    [city, dateKey]
  );

  const nextInfo = useMemo(() => getNextPrayerInfo(city, now), [city, now]);

  const leafContent = useMemo(
    () => getDailyLeafContent(selectedDate),
    [dateKey]
  );

  const gregMeta = useMemo(() => getGregorianMeta(selectedDate), [dateKey]);

  const completedForDay = completedPrayers[dateKey] ?? [];

  const handleOpenNearbyMosques = () => {
    const q = encodeURIComponent('Cami');
    const url =
      Platform.OS === 'ios'
        ? `maps://?q=${q}&sll=${city.latitude},${city.longitude}`
        : `https://www.google.com/maps/search/?api=1&query=${q}&center=${city.latitude},${city.longitude}`;
    Linking.openURL(url).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${q}`
      ).catch(() => {});
    });
  };

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: theme.bg }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <CalendarLeafHeader
        date={selectedDate}
        isToday={isToday}
        city={city}
        theme={theme}
        onPrevDay={() => setDayOffset((d) => d - 1)}
        onNextDay={() => setDayOffset((d) => d + 1)}
        onResetToday={() => setDayOffset(0)}
        onOpenCityPicker={onOpenCityPicker}
        onToggleTheme={toggleTheme}
      />

      {/* Serhend-style 7-day quick date strip */}
      <WeekDateStrip
        baseDate={now}
        selectedOffset={dayOffset}
        onSelectOffset={setDayOffset}
        theme={theme}
      />

      {isToday && (
        <CountdownBanner
          nextInfo={nextInfo}
          city={city}
          theme={theme}
          onOpenQibla={onOpenQibla}
        />
      )}

      <PrayerListCard
        schedule={schedule}
        activeKey={isToday ? nextInfo.currentKey : null}
        nextKey={isToday ? nextInfo.nextKey : null}
        completedKeys={completedForDay}
        onToggleComplete={(key) => togglePrayerCompleted(dateKey, key)}
        theme={theme}
      />

      <DailyWisdomCard
        content={leafContent}
        dateLabel={gregMeta.formattedFull}
        theme={theme}
      />

      {/* Quick Utility Shortcuts: Nearby Mosques + Kaza Tracker */}
      <View style={styles.quickRow}>
        <Pressable
          onPress={handleOpenNearbyMosques}
          style={({ pressed }) => [
            styles.quickBtn,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <View
            style={[styles.quickIcon, { backgroundColor: theme.primarySoft }]}
          >
            <Ionicons name="map-outline" size={18} color={theme.primary} />
          </View>
          <View style={styles.quickTextWrap}>
            <Text style={[styles.quickTitle, { color: theme.text }]}>
              Yakındaki Camiler
            </Text>
            <Text style={[styles.quickSub, { color: theme.textMuted }]}>
              Haritada göster
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={onOpenKaza}
          style={({ pressed }) => [
            styles.quickBtn,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.78 : 1,
            },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: theme.goldSoft }]}>
            <Ionicons
              name="checkbox-outline"
              size={18}
              color={theme.gold}
            />
          </View>
          <View style={styles.quickTextWrap}>
            <Text style={[styles.quickTitle, { color: theme.text }]}>
              Kaza & Seri
            </Text>
            <Text style={[styles.quickSub, { color: theme.textMuted }]}>
              İbadet takibi
            </Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTextWrap: {
    flex: 1,
  },
  quickTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  quickSub: {
    fontSize: 11,
    marginTop: 1,
  },
  bottomSpacer: {
    height: 20,
  },
});
