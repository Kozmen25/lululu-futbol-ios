import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { AppTheme } from '../theme/theme';
import {
  DayPrayerSchedule,
  formatTimeHHMM,
  PrayerKey,
} from '../services/prayerService';

interface Props {
  schedule: DayPrayerSchedule;
  activeKey: PrayerKey | null;
  nextKey: PrayerKey | null;
  completedKeys: PrayerKey[];
  onToggleComplete: (key: PrayerKey) => void;
  theme: AppTheme;
}

export const PrayerListCard: React.FC<Props> = ({
  schedule,
  activeKey,
  nextKey,
  completedKeys,
  onToggleComplete,
  theme,
}) => {
  const handleToggle = (key: PrayerKey, trackable: boolean) => {
    if (!trackable) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onToggleComplete(key);
  };

  const completedCount = schedule.prayers.filter(
    (p) => p.isTrackable && completedKeys.includes(p.key)
  ).length;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: theme.shadowColor,
        },
      ]}
    >
      <View style={[styles.headerRow, { borderBottomColor: theme.border }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Namaz Vakitleri
        </Text>
        <View style={[styles.trackerPill, { backgroundColor: theme.primarySoft }]}>
          <Ionicons
            name="checkmark-done-outline"
            size={13}
            color={theme.primary}
          />
          <Text style={[styles.trackerText, { color: theme.primary }]}>
            {completedCount}/5 Kılındı
          </Text>
        </View>
      </View>

      {schedule.prayers.map((item, idx) => {
        const isCurrent = activeKey === item.key;
        const isNext = nextKey === item.key;
        const isCompleted = completedKeys.includes(item.key);
        const isLast = idx === schedule.prayers.length - 1;

        return (
          <Pressable
            key={item.key}
            onPress={() => handleToggle(item.key, item.isTrackable)}
            style={({ pressed }) => [
              styles.row,
              !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border },
              isCurrent && {
                backgroundColor: theme.primarySoft,
              },
              pressed && item.isTrackable && { opacity: 0.78 },
            ]}
          >
            <View style={styles.leftPart}>
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor: isCurrent
                      ? theme.primary
                      : theme.surfaceMuted,
                  },
                ]}
              >
                <Ionicons
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={16}
                  color={isCurrent ? theme.textOnPrimary : theme.primary}
                />
              </View>
              <View>
                <View style={styles.labelLine}>
                  <Text
                    style={[
                      styles.prayerLabel,
                      {
                        color: isCurrent ? theme.primary : theme.text,
                        fontWeight: isCurrent ? '800' : '600',
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                  {isCurrent && (
                    <View
                      style={[
                        styles.stateBadge,
                        { backgroundColor: theme.primary },
                      ]}
                    >
                      <Text
                        style={[
                          styles.stateBadgeText,
                          { color: theme.textOnPrimary },
                        ]}
                      >
                        AKTİF
                      </Text>
                    </View>
                  )}
                  {!isCurrent && isNext && (
                    <View
                      style={[
                        styles.stateBadge,
                        { backgroundColor: theme.goldSoft },
                      ]}
                    >
                      <Text
                        style={[styles.stateBadgeText, { color: theme.gold }]}
                      >
                        SIRADAKİ
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.rightPart}>
              <Text
                style={[
                  styles.timeText,
                  {
                    color: isCurrent ? theme.primary : theme.text,
                    fontWeight: isCurrent ? '800' : '700',
                  },
                ]}
              >
                {item.formatted}
              </Text>

              {item.isTrackable ? (
                <View
                  style={[
                    styles.checkCircle,
                    {
                      borderColor: isCompleted
                        ? theme.success
                        : theme.borderStrong,
                      backgroundColor: isCompleted
                        ? theme.success
                        : 'transparent',
                    },
                  ]}
                >
                  {isCompleted && (
                    <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                  )}
                </View>
              ) : (
                <View style={styles.checkSpacer} />
              )}
            </View>
          </Pressable>
        );
      })}

      {/* Sunnah / Night Times subtle footer */}
      <View
        style={[
          styles.sunnahRow,
          {
            backgroundColor: theme.surfaceMuted,
            borderTopColor: theme.border,
          },
        ]}
      >
        <View style={styles.sunnahItem}>
          <Text style={[styles.sunnahLabel, { color: theme.textMuted }]}>
            Gece Yarısı
          </Text>
          <Text style={[styles.sunnahValue, { color: theme.textSecondary }]}>
            {formatTimeHHMM(schedule.middleOfTheNight)}
          </Text>
        </View>
        <View
          style={[styles.sunnahDivider, { backgroundColor: theme.borderStrong }]}
        />
        <View style={styles.sunnahItem}>
          <Text style={[styles.sunnahLabel, { color: theme.textMuted }]}>
            Teheccüd (Son Üçte Bir)
          </Text>
          <Text style={[styles.sunnahValue, { color: theme.textSecondary }]}>
            {formatTimeHHMM(schedule.lastThirdOfTheNight)}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  trackerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  trackerText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  leftPart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  prayerLabel: {
    fontSize: 15.5,
  },
  stateBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  stateBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  rightPart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  timeText: {
    fontSize: 17,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkSpacer: {
    width: 22,
    height: 22,
  },
  sunnahRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
  },
  sunnahItem: {
    flex: 1,
    alignItems: 'center',
  },
  sunnahLabel: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  sunnahValue: {
    fontSize: 13.5,
    fontWeight: '700',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  sunnahDivider: {
    width: 1,
    height: 24,
  },
});
