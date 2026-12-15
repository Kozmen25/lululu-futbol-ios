import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { IOSThemeColors, READING_THEME_META } from '../theme/iosTheme';
import { ReaderSettings, ReadingTheme, ScrollMode } from '../types/pdf';

interface AppearanceSheetProps {
  visible: boolean;
  onClose: () => void;
  theme: IOSThemeColors;
  settings: ReaderSettings;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
}

const READING_THEMES: ReadingTheme[] = ['day', 'sepia', 'night', 'contrast'];

const SCROLL_MODES: Array<{
  mode: ScrollMode;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  { mode: 'vertical', label: 'Dikey Akış', subtitle: 'Kesintisiz kaydır', icon: 'swap-vertical' },
  { mode: 'horizontal', label: 'Yatay Sayfa', subtitle: 'Tek sayfa kaydır', icon: 'swap-horizontal' },
  { mode: 'book', label: 'Kitap', subtitle: 'Çift sayfa açılımı', icon: 'book-outline' },
];

function LayoutWireframe({ mode, color }: { mode: ScrollMode; color: string }) {
  if (mode === 'vertical') {
    return (
      <View style={styles.wireWrapCol}>
        <View style={[styles.wirePage, { borderColor: color, width: 22, height: 13 }]} />
        <View style={[styles.wirePage, { borderColor: color, width: 22, height: 13 }]} />
      </View>
    );
  }
  if (mode === 'horizontal') {
    return (
      <View style={styles.wireWrapRow}>
        <View style={[styles.wirePage, { borderColor: color, width: 8, height: 22, opacity: 0.45 }]} />
        <View style={[styles.wirePage, { borderColor: color, width: 20, height: 26, borderWidth: 1.8 }]} />
        <View style={[styles.wirePage, { borderColor: color, width: 8, height: 22, opacity: 0.45 }]} />
      </View>
    );
  }
  return (
    <View style={[styles.wireWrapRow, { gap: 2 }]}>
      <View style={[styles.wirePage, { borderColor: color, width: 17, height: 24 }]} />
      <View style={[styles.wirePage, { borderColor: color, width: 17, height: 24 }]} />
    </View>
  );
}

export function AppearanceSheet({
  visible,
  onClose,
  theme,
  settings,
  onUpdateSettings,
}: AppearanceSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { backgroundColor: theme.elevatedSurface }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>Görünüm ve Okuma Modu</Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.doneBtn, { backgroundColor: theme.tintSoft }]}
            >
              <Text style={[styles.doneText, { color: theme.tint }]}>Bitti</Text>
            </TouchableOpacity>
          </View>

          {/* Reading Themes */}
          <Text style={[styles.sectionLabel, { color: theme.secondaryText }]}>OKUMA TEMASI</Text>
          <View style={styles.themeGrid}>
            {READING_THEMES.map((key) => {
              const meta = READING_THEME_META[key];
              const active = settings.readingTheme === key;
              return (
                <TouchableOpacity
                  key={key}
                  activeOpacity={0.78}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    onUpdateSettings({ readingTheme: key });
                  }}
                  style={[
                    styles.themeCard,
                    {
                      backgroundColor: meta.paperPreview,
                      borderColor: active ? theme.tint : theme.separator,
                      borderWidth: active ? 2.5 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.themeAa, { color: meta.textPreview }]}>Aa</Text>
                  <Text
                    style={[styles.themeName, { color: meta.textPreview }]}
                    numberOfLines={1}
                  >
                    {meta.shortLabel}
                  </Text>
                  {active && (
                    <View style={[styles.checkDot, { backgroundColor: theme.tint }]}>
                      <Ionicons name="checkmark" size={11} color="#FFF" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Scroll Modes */}
          <Text style={[styles.sectionLabel, { color: theme.secondaryText, marginTop: 18 }]}>
            SAYFA DÜZENİ VE KAYDIRMA
          </Text>
          <View style={styles.modeRow}>
            {SCROLL_MODES.map((item) => {
              const active = settings.scrollMode === item.mode;
              return (
                <TouchableOpacity
                  key={item.mode}
                  activeOpacity={0.78}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    onUpdateSettings({ scrollMode: item.mode });
                  }}
                  style={[
                    styles.modeCard,
                    {
                      backgroundColor: active ? theme.tintSoft : theme.searchBg,
                      borderColor: active ? theme.tint : 'transparent',
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  <LayoutWireframe
                    mode={item.mode}
                    color={active ? theme.tint : theme.secondaryText}
                  />
                  <Text
                    style={[
                      styles.modeLabel,
                      { color: active ? theme.tint : theme.text },
                    ]}
                  >
                    {item.label}
                  </Text>
                  <Text
                    style={[styles.modeSub, { color: theme.secondaryText }]}
                    numberOfLines={1}
                  >
                    {item.subtitle}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Toggles */}
          <View style={[styles.togglesBox, { backgroundColor: theme.searchBg }]}>
            <View style={[styles.toggleRow, { borderBottomColor: theme.separator }]}>
              <View style={styles.toggleInfo}>
                <Ionicons name="sunny-outline" size={18} color={theme.tint} />
                <Text style={[styles.toggleLabel, { color: theme.text }]}>
                  Okurken Ekranı Açık Tut
                </Text>
              </View>
              <Switch
                value={settings.keepAwake}
                onValueChange={(v) => onUpdateSettings({ keepAwake: v })}
                trackColor={{ false: theme.separator, true: theme.tint }}
              />
            </View>

            <View style={[styles.toggleRow, { borderBottomWidth: 0 }]}>
              <View style={styles.toggleInfo}>
                <Ionicons name="pricetag-outline" size={18} color={theme.tint} />
                <Text style={[styles.toggleLabel, { color: theme.text }]}>
                  Sayfa Numarası Rozeti
                </Text>
              </View>
              <Switch
                value={settings.showPageBadge}
                onValueChange={(v) => onUpdateSettings({ showPageBadge: v })}
                trackColor={{ false: theme.separator, true: theme.tint }}
              />
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.42)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 34,
  },
  grabber: {
    alignSelf: 'center',
    width: 38,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(142,142,147,0.38)',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  doneBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  doneText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginBottom: 9,
  },
  themeGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  themeCard: {
    flex: 1,
    height: 74,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  themeAa: {
    fontSize: 22,
    fontWeight: '700',
  },
  themeName: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  checkDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modeCard: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 5,
  },
  wireWrapCol: {
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  wireWrapRow: {
    height: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  wirePage: {
    borderWidth: 1.5,
    borderRadius: 3.5,
  },
  modeLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  modeSub: {
    fontSize: 10.5,
  },
  togglesBox: {
    marginTop: 18,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  toggleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toggleLabel: {
    fontSize: 14.5,
    fontWeight: '500',
  },
});
