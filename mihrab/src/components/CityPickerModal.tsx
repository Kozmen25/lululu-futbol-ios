import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CITIES, City, normalizeTurkish } from '../data/cities';
import { AppTheme } from '../theme/theme';

interface Props {
  visible: boolean;
  /** null: henüz şehir bilinmiyor */
  selectedCity: City | null;
  isLocating: boolean;
  theme: AppTheme;
  onClose: () => void;
  onSelectCity: (city: City) => void;
  onUseGPS: () => Promise<{ ok: boolean; message: string }>;
}

export const CityPickerModal: React.FC<Props> = ({
  visible,
  selectedCity,
  isLocating,
  theme,
  onClose,
  onSelectCity,
  onUseGPS,
}) => {
  const [query, setQuery] = useState('');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = normalizeTurkish(query);
    if (!q) return CITIES;
    return CITIES.filter(
      (c) =>
        normalizeTurkish(c.name).includes(q) ||
        normalizeTurkish(c.country).includes(q) ||
        (c.plate && c.plate.includes(q))
    );
  }, [query]);

  const handleGPS = async () => {
    setGpsStatus(null);
    const res = await onUseGPS();
    setGpsStatus(res.message);
    if (res.ok) {
      setTimeout(() => {
        setGpsStatus(null);
        onClose();
      }, 650);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.root, { backgroundColor: theme.bg }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Text style={[styles.title, { color: theme.text }]}>Şehir Seçimi</Text>
          <Pressable
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: theme.surfaceMuted }]}
          >
            <Ionicons name="close" size={20} color={theme.text} />
          </Pressable>
        </View>

        <View style={styles.controls}>
          {/* GPS Button */}
          <Pressable
            onPress={handleGPS}
            disabled={isLocating}
            style={({ pressed }) => [
              styles.gpsBtn,
              {
                backgroundColor: theme.primary,
                opacity: pressed || isLocating ? 0.8 : 1,
              },
            ]}
          >
            {isLocating ? (
              <ActivityIndicator size="small" color={theme.textOnPrimary} />
            ) : (
              <Ionicons
                name="navigate-circle-outline"
                size={20}
                color={theme.gold}
              />
            )}
            <Text style={[styles.gpsText, { color: theme.textOnPrimary }]}>
              {isLocating
                ? 'Konumunuz belirleniyor...'
                : selectedCity?.id === 'gps' ? 'Konumu Şimdi Yenile' : 'GPS ile Otomatik Konum Bul'}
            </Text>
          </Pressable>

          {!gpsStatus && (
            <Text style={[styles.gpsFeedback, { color: theme.textMuted }]}>
              {!selectedCity
                ? 'Konumun henüz bilinmiyor. Düğmeye bas ya da listeden şehrini seç.'
                : selectedCity.id === 'gps'
                ? `Konum otomatik: ${selectedCity.name}. Listeden seçersen otomatik konum kapanır.`
                : 'Otomatik konum kapalı. Açmak için yukarıdaki düğmeye bas.'}
            </Text>
          )}

          {gpsStatus && (
            <Text style={[styles.gpsFeedback, { color: theme.primary }]}>
              {gpsStatus}
            </Text>
          )}

          {/* Search box */}
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <Ionicons name="search" size={18} color={theme.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="İl, plaka veya ülke ara (örn. İstanbul, 06)"
              placeholderTextColor={theme.textMuted}
              style={[styles.searchInput, { color: theme.text }]}
              autoCorrect={false}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={theme.textMuted} />
              </Pressable>
            )}
          </View>
        </View>

        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const isSelected = item.id === selectedCity?.id;
            return (
              <Pressable
                onPress={() => {
                  onSelectCity(item);
                  setQuery('');
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.cityRow,
                  {
                    backgroundColor: isSelected
                      ? theme.primarySoft
                      : theme.surface,
                    borderColor: isSelected ? theme.primary : theme.border,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}
              >
                <View style={styles.cityRowLeft}>
                  {item.plate ? (
                    <View
                      style={[
                        styles.plateBadge,
                        {
                          backgroundColor: isSelected
                            ? theme.primary
                            : theme.surfaceMuted,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.plateText,
                          {
                            color: isSelected
                              ? theme.textOnPrimary
                              : theme.textSecondary,
                          },
                        ]}
                      >
                        {item.plate}
                      </Text>
                    </View>
                  ) : (
                    <View
                      style={[
                        styles.plateBadge,
                        { backgroundColor: theme.goldSoft },
                      ]}
                    >
                      <Ionicons name="globe-outline" size={14} color={theme.gold} />
                    </View>
                  )}
                  <View>
                    <Text
                      style={[
                        styles.cityName,
                        {
                          color: isSelected ? theme.primary : theme.text,
                          fontWeight: isSelected ? '700' : '600',
                        },
                      ]}
                    >
                      {item.name}
                    </Text>
                    <Text style={[styles.countryName, { color: theme.textMuted }]}>
                      {item.country}
                    </Text>
                  </View>
                </View>

                {isSelected && (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={theme.primary}
                  />
                )}
              </Pressable>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
    gap: 10,
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
  },
  gpsText: {
    fontSize: 14,
    fontWeight: '700',
  },
  gpsFeedback: {
    fontSize: 12.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
    gap: 8,
  },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  cityRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  plateBadge: {
    width: 34,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plateText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  cityName: {
    fontSize: 15,
  },
  countryName: {
    fontSize: 11.5,
    marginTop: 1,
  },
});
