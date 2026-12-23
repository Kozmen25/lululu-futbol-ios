import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/theme';

interface Props {
  theme: AppTheme;
  settingsActive: boolean;
  onOpenSettings: () => void;
}

/** Tüm ekranlarda sabit duran üst çubuk: sağ üstte Ayarlar. */
export const TopBar: React.FC<Props> = ({ theme, settingsActive, onOpenSettings }) => (
  <View style={styles.bar}>
    <View style={styles.brand}>
      <Ionicons name="moon" size={14} color={theme.gold} />
      <Text style={[styles.brandText, { color: theme.gold }]}>MİHRAB</Text>
    </View>
    <Pressable
      onPress={onOpenSettings}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel="Ayarlar"
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: settingsActive ? theme.primary : theme.surface,
          borderColor: theme.border,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Ionicons
        name="settings-outline"
        size={17}
        color={settingsActive ? theme.textOnPrimary : theme.text}
      />
      <Text style={[styles.btnText, { color: settingsActive ? theme.textOnPrimary : theme.text }]}>
        Ayarlar
      </Text>
    </Pressable>
  </View>
);

const styles = StyleSheet.create({
  bar: {
    height: 44,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandText: { fontSize: 12.5, fontWeight: '700', letterSpacing: 3 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
  },
  btnText: { fontSize: 13.5, fontWeight: '600' },
});
