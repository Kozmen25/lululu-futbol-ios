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
  onOpenNotifications: () => void;
}

export const TodayScreen: React.FC<Props> = ({
  onOpenCityPicker,
  onOpenQibla,
  onOpenKaza,
  onOpenNotifications,
}) => {
  const {
    city,
    theme,
    toggleTheme,
    completedPrayers,
    togglePrayerCompleted,
    notificationSettings,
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
      style={[styles.scroll, { backgroundColor: theme.screenBg }]}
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

      {/* Hızlı erişim */}
      <View style={styles.quickGrid}>
        {[
          {
            key: 'notif',
            icon: 'notifications-outline' as const,
            title: 'Ezan Bildirimi',
            sub: notificationSettings.enabled
              ? `Açık • ${notificationSettings.reminderMinutes ? notificationSettings.reminderMinutes + ' dk kala' : 'vaktinde'}`
              : 'Kapalı • Aç',
            tint: theme.accentRed,
            bg: theme.goldSoft,
            onPress: onOpenNotifications,
          },
          {
            key: 'qibla',
            icon: 'compass-outline' as const,
            title: 'Kıble Pusulası',
            sub: 'Canlı yön bul',
            tint: theme.primary,
            bg: theme.primarySoft,
            onPress: onOpenQibla,
          },
          {
            key: 'mosque',
            icon: 'map-outline' as const,
            title: 'Yakındaki Camiler',
            sub: 'Haritada göster',
            tint: theme.primary,
            bg: theme.primarySoft,
            onPress: handleOpenNearbyMosques,
          },
          {
            key: 'kaza',
            icon: 'checkbox-outline' as const,
            title: 'Kaza & Seri',
            sub: 'İbadet takibi',
            tint: theme.gold,
            bg: theme.goldSoft,
            onPress: onOpenKaza,
          },
        ].map((item) => (
          <Pressable
            key={item.key}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.quickBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={20} color={item.tint} />
            </View>
            <View style={styles.quickTextWrap}>
              <Text style={[styles.quickTitle, { color: theme.text }]}>
                {item.title}
              </Text>
              <Text style={[styles.quickSub, { color: theme.textMuted }]} numberOfLines={1}>
                {item.sub}
              </Text>
            </View>
          </Pressable>
        ))}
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
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickBtn: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTextWrap: {
    flex: 1,
  },
  quickTitle: {
    fontSize: 14,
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
