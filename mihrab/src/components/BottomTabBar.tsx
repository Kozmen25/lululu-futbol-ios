import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppTheme } from '../theme/theme';

export type TabKey = 'today' | 'qibla' | 'quran' | 'calendar' | 'zikir';

interface Props {
  activeTab: TabKey;
  onChangeTab: (tab: TabKey) => void;
  theme: AppTheme;
}

const ITEMS: {
  key: TabKey;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    key: 'today',
    label: 'Vakitler',
    icon: 'today-outline',
    activeIcon: 'today',
  },
  {
    key: 'qibla',
    label: 'Kıble',
    icon: 'compass-outline',
    activeIcon: 'compass',
  },
  {
    key: 'quran',
    label: 'Kur’an',
    icon: 'book-outline',
    activeIcon: 'book',
  },
  {
    key: 'calendar',
    label: 'Takvim',
    icon: 'calendar-outline',
    activeIcon: 'calendar',
  },
  {
    key: 'zikir',
    label: 'İbadet',
    icon: 'radio-button-on-outline',
    activeIcon: 'radio-button-on',
  },
];

export const BottomTabBar: React.FC<Props> = ({
  activeTab,
  onChangeTab,
  theme,
}) => {
  const insets = useSafeAreaInsets();

  const handlePress = (key: TabKey) => {
    if (key === activeTab) return;
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    onChangeTab(key);
  };

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.tabBarBg,
          borderTopColor: theme.border,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        return (
          <Pressable
            key={item.key}
            onPress={() => handlePress(item.key)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <View
              style={[
                styles.pill,
                isActive && { backgroundColor: theme.primarySoft },
              ]}
            >
              <Ionicons
                name={isActive ? item.activeIcon : item.icon}
                size={20}
                color={isActive ? theme.primary : theme.textMuted}
              />
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: isActive ? theme.primary : theme.textMuted,
                  fontWeight: isActive ? '700' : '500',
                },
              ]}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
  },
  label: {
    fontSize: 10.5,
  },
});
