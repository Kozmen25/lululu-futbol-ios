import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/theme';
import {
  getGregorianMeta,
  getHijriDate,
  getRumiDate,
} from '../services/prayerService';
import { City } from '../data/cities';

interface Props {
  date: Date;
  isToday: boolean;
  city: City;
  theme: AppTheme;
  onPrevDay: () => void;
  onNextDay: () => void;
  onResetToday: () => void;
  onOpenCityPicker: () => void;
  onToggleTheme: () => void;
}

export const CalendarLeafHeader: React.FC<Props> = ({
  date,
  isToday,
  city,
  theme,
  onPrevDay,
  onNextDay,
  onResetToday,
  onOpenCityPicker,
  onToggleTheme,
}) => {
  const greg = getGregorianMeta(date);
  const hijri = getHijriDate(date);
  const rumi = getRumiDate(date);
  const isFriday = date.getDay() === 5;

  return (
    <View
      style={[
        styles.leafCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.borderStrong,
          shadowColor: theme.shadowColor,
        },
      ]}
    >
      {/* Classic wall calendar top binding strip */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: theme.headerBg, borderBottomColor: theme.gold },
        ]}
      >
        <Pressable
          onPress={onOpenCityPicker}
          style={({ pressed }) => [
            styles.cityButton,
            { opacity: pressed ? 0.78 : 1 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Şehir seç"
        >
          <Ionicons name="location-sharp" size={15} color={theme.gold} />
          <View style={styles.cityTextStack}>
            <Text style={[styles.brandLabel, { color: theme.gold }]}>
              MİHRAB TAKVİMİ
            </Text>
            <View style={styles.cityNameRow}>
              <Text
                style={[styles.cityText, { color: theme.textOnPrimary }]}
                numberOfLines={1}
              >
                {city.name}
              </Text>
              <Ionicons
                name="chevron-down"
                size={14}
                color="rgba(250,247,240,0.75)"
              />
            </View>
          </View>
        </Pressable>

        <Pressable
          onPress={onToggleTheme}
          style={({ pressed }) => [
            styles.iconCircle,
            { opacity: pressed ? 0.7 : 1 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Temayı değiştir"
        >
          <Ionicons
            name={theme.mode === 'dark' ? 'sunny-outline' : 'moon-outline'}
            size={16}
            color={theme.textOnPrimary}
          />
        </Pressable>
      </View>

      {/* Tear-off perforation line aesthetic */}
      <View style={styles.ornamentRow}>
        <Svg width="100%" height={18} viewBox="0 0 320 18">
          <Line
            x1="12"
            y1="9"
            x2="132"
            y2="9"
            stroke={theme.borderStrong}
            strokeWidth="1"
            strokeDasharray="3,3"
          />
          <Path
            d="M148 9 L160 2 L172 9 L160 16 Z"
            fill="none"
            stroke={theme.gold}
            strokeWidth="1.2"
          />
          <Circle cx="160" cy="9" r="2.2" fill={theme.gold} />
          <Line
            x1="188"
            y1="9"
            x2="308"
            y2="9"
            stroke={theme.borderStrong}
            strokeWidth="1"
            strokeDasharray="3,3"
          />
        </Svg>
      </View>

      {/* Main Calendar Leaf Date Block */}
      <View style={styles.leafBody}>
        {/* Left: Gregorian Month & Year */}
        <View style={styles.sideCol}>
          <Text style={[styles.sideMicro, { color: theme.textMuted }]}>
            MİLADİ
          </Text>
          <Text style={[styles.sidePrimary, { color: theme.text }]}>
            {greg.monthName}
          </Text>
          <Text style={[styles.sideSecondary, { color: theme.textSecondary }]}>
            {greg.year}
          </Text>
        </View>

        {/* Center: Iconic Big Day Number + Prev/Next controls */}
        <View style={styles.centerCol}>
          <View style={styles.dayStepperRow}>
            <Pressable
              onPress={onPrevDay}
              hitSlop={12}
              style={({ pressed }) => [
                styles.arrowBtn,
                {
                  backgroundColor: theme.surfaceMuted,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
              accessibilityLabel="Önceki gün"
            >
              <Ionicons
                name="chevron-back"
                size={16}
                color={theme.textSecondary}
              />
            </Pressable>

            <Text
              style={[
                styles.bigDayNumber,
                {
                  color: isFriday ? theme.primary : theme.text,
                },
              ]}
            >
              {greg.day}
            </Text>

            <Pressable
              onPress={onNextDay}
              hitSlop={12}
              style={({ pressed }) => [
                styles.arrowBtn,
                {
                  backgroundColor: theme.surfaceMuted,
                  opacity: pressed ? 0.6 : 1,
                },
              ]}
              accessibilityLabel="Sonraki gün"
            >
              <Ionicons
                name="chevron-forward"
                size={16}
                color={theme.textSecondary}
              />
            </Pressable>
          </View>

          <View style={styles.weekdayRow}>
            <Text
              style={[
                styles.weekdayText,
                {
                  color: isFriday ? theme.gold : theme.primary,
                },
              ]}
            >
              {greg.weekdayName.toLocaleUpperCase('tr-TR')}
            </Text>
            {isFriday && (
              <View
                style={[styles.fridayBadge, { backgroundColor: theme.goldSoft }]}
              >
                <Text style={[styles.fridayBadgeText, { color: theme.gold }]}>
                  MÜBAREK CUMA
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Right: Hijri Date */}
        <View style={[styles.sideCol, styles.sideColRight]}>
          <Text style={[styles.sideMicro, { color: theme.textMuted }]}>
            HİCRİ
          </Text>
          <Text
            style={[
              styles.sidePrimary,
              styles.alignRight,
              { color: theme.text },
            ]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {hijri.day} {hijri.month}
          </Text>
          <Text
            style={[
              styles.sideSecondary,
              styles.alignRight,
              { color: theme.textSecondary },
            ]}
          >
            {hijri.year}
          </Text>
        </View>
      </View>

      {/* Footer Strip: Rumi Date + Day of year + Return to Today button */}
      <View
        style={[
          styles.leafFooter,
          {
            borderTopColor: theme.border,
            backgroundColor: theme.surfaceMuted,
          },
        ]}
      >
        <View style={styles.footerLeft}>
          <Text style={[styles.rumiMeta, { color: theme.text }]}>
            Rumi: {rumi.formatted}
          </Text>
          <Text style={[styles.footerMeta, { color: theme.textSecondary }]}>
            Yılın {greg.dayOfYear}. günü • {greg.daysLeft} gün kaldı
          </Text>
        </View>

        {!isToday ? (
          <Pressable
            onPress={onResetToday}
            style={[styles.todayPill, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.todayPillText, { color: theme.textOnPrimary }]}>
              Bugüne Dön
            </Text>
          </Pressable>
        ) : (
          <Text style={[styles.methodBadge, { color: theme.gold }]}>
            Diyanet Uyumlu
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  leafCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 2,
  },
  cityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 10,
  },
  cityTextStack: {
    flex: 1,
  },
  cityNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  cityText: {
    fontSize: 14.5,
    fontWeight: '700',
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  brandLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ornamentRow: {
    paddingTop: 6,
    paddingHorizontal: 10,
  },
  leafBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 2,
    paddingBottom: 14,
  },
  sideCol: {
    flex: 1,
  },
  sideColRight: {
    alignItems: 'flex-end',
  },
  sideMicro: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  sidePrimary: {
    fontSize: 14,
    fontWeight: '700',
  },
  sideSecondary: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  alignRight: {
    textAlign: 'right',
  },
  centerCol: {
    flex: 1.35,
    alignItems: 'center',
  },
  dayStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  arrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigDayNumber: {
    fontSize: 50,
    fontWeight: '800',
    lineHeight: 54,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
    letterSpacing: -1,
  },
  weekdayRow: {
    alignItems: 'center',
    marginTop: 2,
    gap: 4,
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  fridayBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 99,
  },
  fridayBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  leafFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderTopWidth: 1,
  },
  footerLeft: {
    flex: 1,
    gap: 1,
  },
  rumiMeta: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  footerMeta: {
    fontSize: 11,
    fontWeight: '500',
  },
  methodBadge: {
    fontSize: 11,
    fontWeight: '700',
  },
  todayPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  todayPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
