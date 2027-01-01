import React, { useState } from 'react';
import {
  ActivityIndicator,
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

interface Props {
  onOpenCityPicker: () => void;
}

/** Şehir bilinmiyorken vakit ekranlarının yerine gelir; yanlış şehrin vakti gösterilmez. */
export const CityNeeded: React.FC<Props> = ({ onOpenCityPicker }) => {
  const { theme, detectLocationCity, isLocating, locationDenied } = useApp();
  const [msg, setMsg] = useState<string | null>(null);

  const find = async () => {
    setMsg(null);
    const res = await detectLocationCity();
    if (!res.ok) setMsg(res.message);
  };
  const openSettings = locationDenied && Platform.OS !== 'web';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.screenBg }}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={[styles.icon, { backgroundColor: theme.goldSoft }]}>
          <Ionicons name="location-outline" size={34} color={theme.gold} />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>Hangi şehirdesin?</Text>
        <Text style={[styles.text, { color: theme.textSecondary }]}>
          Namaz vakitleri şehre göre değişir. Konumunu bulalım ya da şehrini listeden seç.
          Konumun yalnızca vakitler ve ilçe adı için kullanılır.
        </Text>

        <Pressable
          onPress={openSettings ? () => Linking.openSettings() : find}
          disabled={isLocating}
          style={({ pressed }) => [
            styles.btn,
            { backgroundColor: theme.primary, opacity: pressed || isLocating ? 0.8 : 1 },
          ]}
        >
          {isLocating ? (
            <ActivityIndicator size="small" color={theme.textOnPrimary} />
          ) : (
            <Ionicons
              name={openSettings ? 'settings-outline' : 'navigate'}
              size={18}
              color={theme.textOnPrimary}
            />
          )}
          <Text style={[styles.btnText, { color: theme.textOnPrimary }]}>
            {openSettings ? 'Konum iznini aç' : isLocating ? 'Konumun aranıyor' : 'Konumumu bul'}
          </Text>
        </Pressable>
        <Pressable
          onPress={onOpenCityPicker}
          style={({ pressed }) => [
            styles.btn,
            styles.ghost,
            { borderColor: theme.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="list" size={18} color={theme.primary} />
          <Text style={[styles.btnText, { color: theme.primary }]}>Listeden seç</Text>
        </Pressable>

        {(msg || openSettings) && (
          <Text style={[styles.note, { color: theme.textMuted }]}>
            {openSettings
              ? 'Konum izni kapalı. Açılan sayfada Konum bölümünden “Uygulamayı Kullanırken” seç.'
              : msg}
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: { borderRadius: 22, borderWidth: 1, padding: 22, alignItems: 'center' },
  icon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 8, marginBottom: 6 },
  btn: {
    marginTop: 12,
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
  },
  ghost: { borderWidth: 1.5 },
  btnText: { fontSize: 15.5, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 14 },
});
