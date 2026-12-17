import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { AppTheme } from '../theme/theme';
import { getGregorianMeta } from '../services/prayerService';

interface Props {
  baseDate: Date;
  selectedOffset: number;
  onSelectOffset: (offset: number) => void;
  theme: AppTheme;
}

const OFFSETS = [-3, -2, -1, 0, 1, 2, 3];

export const WeekDateStrip: React.FC<Props> = ({
  baseDate,
  selectedOffset,
  onSelectOffset,
  theme,
}) => {
  const handleSelect = (offset: number) => {
    if (offset === selectedOffset) return;
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    onSelectOffset(offset);
  };

  return (
    <View
      style={[
        styles.strip,
        {
          backgroundColor: theme.goldSoft,
          borderColor: theme.borderStrong,
        },
      ]}
    >
      {OFFSETS.map((offset) => {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() + offset);
        const greg = getGregorianMeta(d);
        const isSelected = offset === selectedOffset;
        const isTodayCell = offset === 0;

        return (
          <Pressable
            key={offset}
            onPress={() => handleSelect(offset)}
            style={({ pressed }) => [
              styles.cell,
              isSelected && {
                backgroundColor: theme.primary,
              },
              !isSelected &&
                isTodayCell && {
                  borderColor: theme.gold,
                  borderWidth: 1,
                },
              pressed && { opacity: 0.78 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${greg.day} ${greg.monthName}`}
          >
            <Text
              style={[
                styles.dayNum,
                {
                  color: isSelected ? theme.textOnPrimary : theme.text,
                },
              ]}
            >
              {greg.day}
            </Text>
            <Text
              style={[
                styles.monthShort,
                {
                  color: isSelected
                    ? 'rgba(250,247,240,0.85)'
                    : theme.textSecondary,
                },
              ]}
            >
              {greg.monthName.slice(0, 3)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 5,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 11,
  },
  dayNum: {
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  monthShort: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1,
  },
});
