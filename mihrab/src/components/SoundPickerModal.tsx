import React, { useEffect, useRef, useState } from 'react';
import { FlatList, Modal, Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { AppTheme } from '../theme/theme';
import { EZAN, NOTIFICATION_SOUNDS, SoundInfo } from '../data/notificationSounds';

interface Props {
  visible: boolean;
  title: string;
  subtitle: string;
  value: string;
  /** Ezan seçeneği gösterilsin mi (yalnızca vakit girince) */
  allowEzan: boolean;
  theme: AppTheme;
  onClose: () => void;
  onSelect: (id: string) => void;
}

interface Row {
  id: string;
  label: string;
  group: string;
  hint: string;
  source?: number;
}

export const SoundPickerModal: React.FC<Props> = ({
  visible,
  title,
  subtitle,
  value,
  allowEzan,
  theme,
  onClose,
  onSelect,
}) => {
  const playerRef = useRef<AudioPlayer | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const rows: Row[] = [
    ...(allowEzan && EZAN
      ? [{ id: 'ezan', label: EZAN.label, group: 'Ezan', hint: EZAN.hint, source: EZAN.source }]
      : []),
    ...NOTIFICATION_SOUNDS.map((s: SoundInfo) => ({ id: s.id, label: s.label, group: s.group, hint: s.hint, source: s.source })),
    { id: 'varsayilan', label: 'Telefon Sesi', group: 'Diğer', hint: Platform.OS === 'android' ? 'Telefonun kendi bildirim sesi' : 'iPhone’un kendi bildirim sesi' },
    { id: 'sessiz', label: 'Sessiz', group: 'Diğer', hint: 'Ses yok, titreşim var' },
  ];

  const stop = () => {
    try {
      playerRef.current?.pause();
    } catch {}
    setPlaying(null);
  };

  useEffect(() => {
    if (!visible) stop();
    return () => {
      try {
        playerRef.current?.remove();
      } catch {}
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const preview = async (row: Row) => {
    if (!row.source) return;
    if (playing === row.id) {
      stop();
      return;
    }
    try {
      await setAudioModeAsync({ playsInSilentMode: true });
      if (!playerRef.current) playerRef.current = createAudioPlayer(row.source);
      else playerRef.current.replace(row.source);
      playerRef.current.seekTo(0);
      playerRef.current.play();
      setPlaying(row.id);
    } catch {
      setPlaying(null);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
            <Text style={[styles.sub, { color: theme.textSecondary }]}>{subtitle}</Text>
          </View>
          <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Kapat">
            <Ionicons name="close-circle" size={30} color={theme.textMuted} />
          </Pressable>
        </View>
        <FlatList
          data={rows}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          renderItem={({ item, index }) => {
            const active = item.id === value;
            const header = index === 0 || rows[index - 1].group !== item.group;
            return (
              <View>
              {header && (
                <Text style={[styles.groupHeader, { color: theme.gold }]}>{item.group.toLocaleUpperCase('tr-TR')}</Text>
              )}
              <Pressable
                onPress={() => onSelect(item.id)}
                style={[
                  styles.row,
                  {
                    backgroundColor: active ? theme.primary + '1F' : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                {item.source ? (
                  <Pressable
                    onPress={() => preview(item)}
                    hitSlop={8}
                    style={[styles.play, { backgroundColor: theme.surfaceMuted }]}
                    accessibilityLabel={`${item.label} sesini dinle`}
                  >
                    <Ionicons name={playing === item.id ? 'stop' : 'play'} size={18} color={theme.primary} />
                  </Pressable>
                ) : (
                  <View style={[styles.play, { backgroundColor: theme.surfaceMuted }]}>
                    <Ionicons
                      name={item.id === 'sessiz' ? 'volume-mute' : 'phone-portrait-outline'}
                      size={18}
                      color={theme.textMuted}
                    />
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: theme.text }]}>{item.label}</Text>
                  <Text style={[styles.hint, { color: theme.textMuted }]}>{item.hint}</Text>
                </View>
                {active && <Ionicons name="checkmark-circle" size={24} color={theme.primary} />}
              </Pressable>
              </View>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-start', padding: 20, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  sub: { fontSize: 14, marginTop: 4, lineHeight: 19 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  play: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '600' },
  groupHeader: { fontSize: 11.5, fontWeight: '700', letterSpacing: 2, marginTop: 14, marginBottom: 8, marginLeft: 4 },
  hint: { fontSize: 13, marginTop: 2 },
});
