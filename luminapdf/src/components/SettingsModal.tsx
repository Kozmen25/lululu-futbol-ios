import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IOSThemeColors, READING_THEME_META } from '../theme/iosTheme';
import { AppColorScheme, ReaderSettings, ReadingTheme, ScrollMode } from '../types/pdf';
import { formatBytes } from '../utils/formatters';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  theme: IOSThemeColors;
  settings: ReaderSettings;
  totalDocuments: number;
  totalBytes: number;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
  onRestoreSamples: () => Promise<void>;
}

export function SettingsModal({
  visible,
  onClose,
  theme,
  settings,
  totalDocuments,
  totalBytes,
  onUpdateSettings,
  onRestoreSamples,
}: SettingsModalProps) {
  const appThemes: Array<{ key: AppColorScheme; label: string }> = [
    { key: 'system', label: 'Sistem' },
    { key: 'light', label: 'Açık' },
    { key: 'dark', label: 'Koyu' },
  ];

  const readingThemes: ReadingTheme[] = ['day', 'sepia', 'night', 'contrast'];

  const scrollModes: Array<{ key: ScrollMode; label: string }> = [
    { key: 'vertical', label: 'Dikey' },
    { key: 'horizontal', label: 'Yatay' },
    { key: 'book', label: 'Kitap' },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: theme.groupedBg }]}>
        <View style={[styles.header, { borderBottomColor: theme.separator }]}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>Ayarlar</Text>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.doneBtn, { backgroundColor: theme.tintSoft }]}
          >
            <Text style={[styles.doneText, { color: theme.tint }]}>Bitti</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* App Appearance */}
          <Text style={[styles.sectionHeader, { color: theme.secondaryText }]}>
            UYGULAMA GÖRÜNÜMÜ
          </Text>
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <View style={styles.segmentRow}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Arayüz Teması</Text>
              <View style={[styles.segmented, { backgroundColor: theme.searchBg }]}>
                {appThemes.map((opt) => {
                  const active = settings.appTheme === opt.key;
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        onUpdateSettings({ appTheme: opt.key });
                      }}
                      style={[
                        styles.segBtn,
                        active && { backgroundColor: theme.elevatedSurface },
                      ]}
                    >
                      <Text
                        style={[
                          styles.segText,
                          {
                            color: active ? theme.text : theme.secondaryText,
                            fontWeight: active ? '600' : '500',
                          },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Default Reader Preferences */}
          <Text style={[styles.sectionHeader, { color: theme.secondaryText }]}>
            VARSAYILAN OKUYUCU AYARLARI
          </Text>
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <View style={[styles.colRow, { borderBottomColor: theme.separator }]}>
              <Text style={[styles.rowLabel, { color: theme.text, marginBottom: 10 }]}>
                Okuma Teması
              </Text>
              <View style={styles.pillsRow}>
                {readingThemes.map((rt) => {
                  const active = settings.readingTheme === rt;
                  return (
                    <TouchableOpacity
                      key={rt}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        onUpdateSettings({ readingTheme: rt });
                      }}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active ? theme.tint : theme.searchBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          { color: active ? '#FFFFFF' : theme.text },
                        ]}
                      >
                        {READING_THEME_META[rt].shortLabel}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={[styles.colRow, { borderBottomColor: theme.separator }]}>
              <Text style={[styles.rowLabel, { color: theme.text, marginBottom: 10 }]}>
                Kaydırma Düzeni
              </Text>
              <View style={styles.pillsRow}>
                {scrollModes.map((sm) => {
                  const active = settings.scrollMode === sm.key;
                  return (
                    <TouchableOpacity
                      key={sm.key}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        onUpdateSettings({ scrollMode: sm.key });
                      }}
                      style={[
                        styles.pill,
                        { backgroundColor: active ? theme.tint : theme.searchBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          { color: active ? '#FFFFFF' : theme.text },
                        ]}
                      >
                        {sm.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={[styles.switchRow, { borderBottomColor: theme.separator }]}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Okurken Ekranı Açık Tut</Text>
              <Switch
                value={settings.keepAwake}
                onValueChange={(v) => onUpdateSettings({ keepAwake: v })}
                trackColor={{ false: theme.separator, true: theme.tint }}
              />
            </View>

            <View style={[styles.switchRow, { borderBottomColor: theme.separator }]}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>
                Tek Dokunuşla Menüleri Gizle
              </Text>
              <Switch
                value={settings.autoHideChrome}
                onValueChange={(v) => onUpdateSettings({ autoHideChrome: v })}
                trackColor={{ false: theme.separator, true: theme.tint }}
              />
            </View>

            <View style={[styles.switchRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Sayfa Numarası Rozeti</Text>
              <Switch
                value={settings.showPageBadge}
                onValueChange={(v) => onUpdateSettings({ showPageBadge: v })}
                trackColor={{ false: theme.separator, true: theme.tint }}
              />
            </View>
          </View>

          {/* Storage & Library */}
          <Text style={[styles.sectionHeader, { color: theme.secondaryText }]}>
            DEPOLAMA VE KÜTÜPHANE
          </Text>
          <View style={[styles.card, { backgroundColor: theme.card }]}>
            <View style={[styles.infoRow, { borderBottomColor: theme.separator }]}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Toplam Belge</Text>
              <Text style={[styles.infoVal, { color: theme.secondaryText }]}>
                {totalDocuments} PDF
              </Text>
            </View>
            <View style={[styles.infoRow, { borderBottomColor: theme.separator }]}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Kullanılan Alan</Text>
              <Text style={[styles.infoVal, { color: theme.secondaryText }]}>
                {formatBytes(totalBytes)}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  'Örnek Belgeleri Geri Yükle',
                  'Dahili kılavuz ve örnek PDF belgeleri kütüphaneye yeniden eklensin mi?',
                  [
                    { text: 'İptal', style: 'cancel' },
                    {
                      text: 'Geri Yükle',
                      onPress: async () => {
                        await onRestoreSamples();
                        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
                          () => {}
                        );
                      },
                    },
                  ]
                );
              }}
              style={[styles.infoRow, { borderBottomWidth: 0 }]}
            >
              <Text style={[styles.rowLabel, { color: theme.tint }]}>
                Örnek Belgeleri Geri Yükle
              </Text>
              <Ionicons name="refresh-outline" size={18} color={theme.tint} />
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerTitle, { color: theme.secondaryText }]}>
              PDF Reader • iOS Sürüm 1.0
            </Text>
            <Text style={[styles.footerSub, { color: theme.tertiaryText }]}>
              Hızlı okuma, akıllı temalar, vektör işaretleme ve şifreli PDF desteği
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  doneBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  doneText: { fontSize: 14, fontWeight: '600' },
  content: { padding: 16, paddingBottom: 44 },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginLeft: 10,
    marginBottom: 8,
    marginTop: 14,
  },
  card: { borderRadius: 16, overflow: 'hidden' },
  segmentRow: {
    padding: 14,
    gap: 10,
  },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
  },
  segBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 7,
    borderRadius: 8,
  },
  segText: { fontSize: 13 },
  colRow: {
    padding: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 10,
  },
  pillText: { fontSize: 13, fontWeight: '600' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: { fontSize: 15, fontWeight: '500' },
  infoVal: { fontSize: 14.5 },
  footer: {
    alignItems: 'center',
    marginTop: 28,
    gap: 4,
  },
  footerTitle: { fontSize: 13.5, fontWeight: '600' },
  footerSub: { fontSize: 12, textAlign: 'center' },
});
