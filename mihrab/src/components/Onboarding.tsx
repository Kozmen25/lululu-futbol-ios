import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import {
  getNotificationPermission,
  requestNotificationPermission,
} from '../services/notificationService';
import { NIGHT } from './IntroSplash';

interface Props {
  onOpenCityPicker: () => void;
}

const PAGES = 4;

export const Onboarding: React.FC<Props> = ({ onOpenCityPicker }) => {
  const insets = useSafeAreaInsets();
  const {
    city,
    cityKnown,
    detectLocationCity,
    isLocating,
    completeOnboarding,
    updateNotificationSettings,
    notificationSettings,
  } = useApp();
  const [page, setPage] = useState(0);
  const [width, setWidth] = useState(Dimensions.get('window').width);
  const [notifState, setNotifState] = useState<'idle' | 'ok' | 'denied'>('idle');
  const [locMsg, setLocMsg] = useState<string | null>(null);
  const scroller = useRef<any>(null);

  React.useEffect(() => {
    const id = setInterval(() => {
      getNotificationPermission().then((ok) => ok && setNotifState('ok'));
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const goTo = (i: number) => {
    scroller.current?.scrollTo({ x: i * width, animated: true });
    setPage(i);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const askNotifications = async () => {
    const ok = await requestNotificationPermission();
    setNotifState(ok ? 'ok' : 'denied');
    await updateNotificationSettings((prev) => ({ ...prev, enabled: ok || prev.enabled }));
    if (ok) setTimeout(() => goTo(2), 500);
  };

  const useLocation = async () => {
    const res = await detectLocationCity();
    setLocMsg(res.message);
  };

  const next = () => (page < PAGES - 1 ? goTo(page + 1) : completeOnboarding());

  const mins = notificationSettings.reminderMinutes || 45;

  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      <LinearGradient colors={NIGHT} style={StyleSheet.absoluteFill} />

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.brand}>MİHRAB</Text>
        {page < PAGES - 1 && (
          <Pressable onPress={completeOnboarding} hitSlop={12}>
            <Text style={styles.skip}>Geç</Text>
          </Pressable>
        )}
      </View>

      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {/* 1. Hoş geldin */}
        <View style={[styles.page, { width }]}>
          <Image source={require('../../assets/mosque-night.png')} style={styles.heroArt} resizeMode="contain" />
          <Text style={styles.h1}>Hoş geldin</Text>
          <Text style={styles.p}>
            Namaz vakitleri, kıble pusulası, Kur’an sûreleri ve dinî takvim tek yerde.
            İnternet gerekmez, reklam yok.
          </Text>
          <View style={styles.featureRow}>
            {[
              ['time-outline', 'Vakitler'],
              ['compass-outline', 'Kıble'],
              ['book-outline', 'Kur’an'],
              ['calendar-outline', 'Takvim'],
            ].map(([icon, label]) => (
              <View key={label} style={styles.feature}>
                <View style={styles.featureIcon}>
                  <Ionicons name={icon as any} size={22} color="#FFF4DE" />
                </View>
                <Text style={styles.featureText}>{label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 2. Bildirimler */}
        <View style={[styles.page, { width }]}>
          <View style={styles.bigIcon}>
            <Ionicons name="notifications" size={58} color="#FFF4DE" />
          </View>
          <Text style={styles.h1}>Ezan vaktini kaçırma</Text>
          <Text style={styles.p}>Mihrab vakit yaklaşınca ve girince sana haber verir.</Text>

          <View style={styles.mockNotif}>
            <View style={styles.mockIcon}>
              <Image source={require('../../assets/icon.png')} style={{ width: 34, height: 34, borderRadius: 8 }} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mockTitle}>İkindi vaktine {mins} dk kaldı</Text>
              <Text style={styles.mockBody}>İkindi vaktinin girmesine {mins} dakika var. Ney sesiyle hatırlatılır.</Text>
            </View>
          </View>
          <View style={[styles.mockNotif, { marginTop: 8 }]}>
            <View style={styles.mockIcon}>
              <Image source={require('../../assets/icon.png')} style={{ width: 34, height: 34, borderRadius: 8 }} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mockTitle}>İkindi vakti girdi</Text>
              <Text style={styles.mockBody}>Vakit tam girdiğinde bildirim gelir. Hayırlı vakitler.</Text>
            </View>
          </View>

          {Platform.OS !== 'web' && (
            <Pressable onPress={askNotifications} style={({ pressed }) => [styles.cta, { opacity: pressed ? 0.85 : 1 }]}>
              <Ionicons name={notifState === 'ok' ? 'checkmark-circle' : 'notifications-outline'} size={18} color="#7A1608" />
              <Text style={styles.ctaText}>
                {notifState === 'ok' ? 'Bildirimler açık' : 'Bildirimlere izin ver'}
              </Text>
            </Pressable>
          )}
          {notifState === 'denied' && (
            <Text style={styles.note}>İzin verilmedi. Daha sonra Ayarlar &gt; Mihrab &gt; Bildirimler’den açabilirsin.</Text>
          )}
        </View>

        {/* 3. Şehir */}
        <View style={[styles.page, { width }]}>
          <View style={styles.bigIcon}>
            <Ionicons name="location" size={58} color="#FFF4DE" />
          </View>
          <Text style={styles.h1}>Konumun otomatik</Text>
          <Text style={styles.p}>
            Mihrab bulunduğun yeri GPS ile kendisi bulur, vakitleri ona göre ayarlar. Konum yalnızca vakitler ve ilçe adı için kullanılır.
          </Text>

          <View style={styles.cityCard}>
            <Text style={styles.cityLabel}>SEÇİLİ KONUM</Text>
            <Text style={styles.cityName}>{cityKnown ? city.name : 'Henüz bilinmiyor'}</Text>
            <Text style={styles.cityCountry}>
              {cityKnown ? city.country : 'Konumunu bul ya da listeden seç'}
            </Text>
          </View>

          {Platform.OS !== 'web' && (
            <Pressable onPress={useLocation} style={({ pressed }) => [styles.cta, { opacity: pressed ? 0.85 : 1 }]}>
              {isLocating ? (
                <ActivityIndicator color="#7A1608" />
              ) : (
                <Ionicons name="navigate" size={18} color="#7A1608" />
              )}
              <Text style={styles.ctaText}>Konumumu bul</Text>
            </Pressable>
          )}
          <Pressable onPress={onOpenCityPicker} style={({ pressed }) => [styles.ctaGhost, { opacity: pressed ? 0.8 : 1 }]}>
            <Ionicons name="list" size={18} color="#FFF4DE" />
            <Text style={styles.ctaGhostText}>Ya da listeden seç</Text>
          </Pressable>
          {locMsg && <Text style={styles.note}>{locMsg}</Text>}
        </View>

        {/* 4. Hazır */}
        <View style={[styles.page, { width }]}>
          <View style={styles.bigIcon}>
            <Ionicons name="checkmark-done" size={58} color="#FFF4DE" />
          </View>
          <Text style={styles.h1}>Hazırsın</Text>
          <Text style={styles.p}>
            {cityKnown
              ? `${city.name} için vakitler hazır.`
              : 'Vakitleri görmek için bir sonraki ekranda şehrini seç.'}{' '}
            Ayarları istediğin zaman İbadet &gt; Ayarlar bölümünden değiştirebilirsin.
          </Text>
          <View style={styles.summary}>
            <Text style={styles.summaryRow}>• Vakit girince bildirim</Text>
            <Text style={styles.summaryRow}>• {mins} dakika kala hatırlatma</Text>
            <Text style={styles.summaryRow}>• Kıble pusulası ve günlük takvim yaprağı</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]}>
        <View style={styles.dots}>
          {Array.from({ length: PAGES }).map((_, i) => (
            <View key={i} style={[styles.dot, i === page && styles.dotActive]} />
          ))}
        </View>
        <Pressable onPress={next} style={({ pressed }) => [styles.nextBtn, { opacity: pressed ? 0.85 : 1 }]}>
          <Text style={styles.nextText}>{page === PAGES - 1 ? 'Başla' : 'Devam'}</Text>
          <Ionicons name="arrow-forward" size={18} color="#7A1608" />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  brand: { color: '#FFE7BE', fontWeight: '800', letterSpacing: 4, fontSize: 13 },
  skip: { color: '#FFF4DE', fontSize: 15, fontWeight: '600' },
  page: { flex: 1, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'center' },
  heroArt: { width: 250, height: 250, marginBottom: 8 },
  bigIcon: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: 'rgba(255,240,215,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,240,215,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  h1: {
    color: '#FFF8EC',
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    textShadowColor: 'rgba(80,10,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  p: {
    color: '#FFEBD0',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 10,
    maxWidth: 420,
  },
  featureRow: { flexDirection: 'row', gap: 14, marginTop: 26 },
  feature: { alignItems: 'center', gap: 6 },
  featureIcon: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: 'rgba(255,240,215,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: { color: '#FFF4DE', fontSize: 12, fontWeight: '700' },
  mockNotif: {
    marginTop: 22,
    width: '100%',
    maxWidth: 380,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,250,240,0.95)',
    borderRadius: 18,
    padding: 12,
  },
  mockIcon: { width: 34, height: 34 },
  mockTitle: { color: '#2A1208', fontWeight: '700', fontSize: 14 },
  mockBody: { color: '#5A3A2A', fontSize: 13, marginTop: 1 },
  cta: {
    marginTop: 24,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4DE',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    minWidth: 250,
  },
  ctaText: { color: '#7A1608', fontWeight: '800', fontSize: 16 },
  ctaGhost: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,244,222,0.7)',
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 16,
    minWidth: 250,
  },
  ctaGhostText: { color: '#FFF4DE', fontWeight: '700', fontSize: 15 },
  note: { color: '#FFE2C0', fontSize: 13, textAlign: 'center', marginTop: 12, maxWidth: 340 },
  cityCard: {
    marginTop: 22,
    width: '100%',
    maxWidth: 380,
    backgroundColor: 'rgba(255,240,215,0.14)',
    borderColor: 'rgba(255,240,215,0.35)',
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
  },
  cityLabel: { color: '#FFD9A0', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  cityName: { color: '#FFF8EC', fontSize: 24, fontWeight: '800', marginTop: 4 },
  cityCountry: { color: '#FFE2C0', fontSize: 13, marginTop: 2 },
  summary: {
    marginTop: 22,
    backgroundColor: 'rgba(255,240,215,0.14)',
    borderRadius: 18,
    padding: 16,
    gap: 6,
    width: '100%',
    maxWidth: 380,
  },
  summaryRow: { color: '#FFF4DE', fontSize: 15 },
  bottom: { paddingHorizontal: 24, gap: 16, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,240,215,0.4)' },
  dotActive: { width: 24, backgroundColor: '#FFF4DE' },
  nextBtn: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF4DE',
    borderRadius: 18,
    paddingVertical: 16,
    width: '100%',
    maxWidth: 420,
  },
  nextText: { color: '#7A1608', fontWeight: '800', fontSize: 17 },
});
