import React, { useState } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import { AppProvider, useApp } from './src/context/AppContext';
import { TodayScreen } from './src/screens/TodayScreen';
import { QiblaScreen } from './src/screens/QiblaScreen';
import { QuranScreen } from './src/screens/QuranScreen';
import { CalendarScreen } from './src/screens/CalendarScreen';
import {
  SubTab as ZikirSubTab,
  ZikirSettingsScreen,
} from './src/screens/ZikirSettingsScreen';
import { BottomTabBar, TabKey } from './src/components/BottomTabBar';
import { CityPickerModal } from './src/components/CityPickerModal';
import { StarryBackground } from './src/components/StarryBackground';
import { TopBar } from './src/components/TopBar';
import { IntroSplash } from './src/components/IntroSplash';
import { Onboarding } from './src/components/Onboarding';
import { autoRequestNotificationPermission } from './src/services/notificationService';
import { syncLiveActivity } from './src/services/liveActivityService';

const AppShell: React.FC = () => {
  const { city, setCity, detectLocationCity, isLocating, theme, hydrated, hasOnboarded } =
    useApp();
  const [introDone, setIntroDone] = useState(false);
  const { refreshNotifications, autoLocation, autoDetectLocation } = useApp();
  const lastLocate = React.useRef(0);

  // Uygulama ilk açıldığında (açılış animasyonu biter bitmez) bildirim
  // iznini kendiliğinden ister; izin verilince vakit bildirimleri kurulur.
  React.useEffect(() => {
    if (!introDone || !hydrated) return;
    (async () => {
      // 1) Konum: bulunduğun yere göre vakitler kendiliğinden ayarlanır
      if (autoLocation) {
        lastLocate.current = Date.now();
        await autoDetectLocation();
      }
      // 2) Bildirim izni
      const granted = await autoRequestNotificationPermission();
      if (granted) refreshNotifications();
    })();
  }, [introDone, hydrated]);

  // Kilit ekranındaki vakit görünümü: açılışta, şehir değişince ve uygulamaya dönünce tazelenir
  React.useEffect(() => {
    if (!introDone || !hydrated) return;
    syncLiveActivity(city);
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') syncLiveActivity(city);
    });
    return () => sub.remove();
  }, [introDone, hydrated, city]);

  // Uygulamaya geri dönüldüğünde (30 dk'da bir) konumu tazele
  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active' || !autoLocation) return;
      if (Date.now() - lastLocate.current < 30 * 60 * 1000) return;
      lastLocate.current = Date.now();
      autoDetectLocation();
    });
    return () => sub.remove();
  }, [autoLocation, autoDetectLocation]);
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const [zikirTargetSubTab, setZikirTargetSubTab] =
    useState<ZikirSubTab>('zikir');
  const [subTabSignal, setSubTabSignal] = useState(0);
  const [cityModalVisible, setCityModalVisible] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const openZikirSubTab = (sub: ZikirSubTab) => {
    setSettingsOpen(sub === 'ayarlar');
    setZikirTargetSubTab(sub);
    setSubTabSignal((s) => s + 1);
    setActiveTab('zikir');
  };

  return (
    <View
      style={[
        styles.outerFrame,
        { backgroundColor: Platform.OS === 'web' ? theme.surfaceMuted : theme.bg },
      ]}
    >
      <SafeAreaView
        edges={['top']}
        style={[
          styles.phoneFrame,
          {
            backgroundColor: theme.bg,
            borderColor: theme.borderStrong,
          },
        ]}
      >
        {theme.mode === 'dark' && <StarryBackground />}
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />

        <TopBar
          theme={theme}
          settingsActive={activeTab === 'zikir' && settingsOpen}
          onOpenSettings={() => openZikirSubTab('ayarlar')}
        />
        <View style={styles.screenArea}>
          {activeTab === 'today' && (
            <TodayScreen
              onOpenCityPicker={() => setCityModalVisible(true)}
              onOpenQibla={() => setActiveTab('qibla')}
              onOpenKaza={() => openZikirSubTab('kaza')}
              onOpenNotifications={() => openZikirSubTab('ayarlar')}
            />
          )}
          {activeTab === 'qibla' && (
            <QiblaScreen
              onOpenCityPicker={() => setCityModalVisible(true)}
            />
          )}
          {activeTab === 'quran' && (
            <QuranScreen
              onOpenZikirWithCustom={() => openZikirSubTab('zikir')}
            />
          )}
          {activeTab === 'calendar' && <CalendarScreen />}
          {activeTab === 'zikir' && (
            <ZikirSettingsScreen
              onOpenCityPicker={() => setCityModalVisible(true)}
              initialSubTab={zikirTargetSubTab}
              subTabSignal={subTabSignal}
              onSubTabChange={(t) => setSettingsOpen(t === 'ayarlar')}
            />
          )}
        </View>

        <BottomTabBar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          theme={theme}
        />

      </SafeAreaView>

      {hydrated && !hasOnboarded && (
        <Onboarding onOpenCityPicker={() => setCityModalVisible(true)} />
      )}

      <CityPickerModal
        visible={cityModalVisible}
        selectedCity={city}
        isLocating={isLocating}
        theme={theme}
        onClose={() => setCityModalVisible(false)}
        onSelectCity={setCity}
        onUseGPS={detectLocationCity}
        />

      {!introDone && (
        <IntroSplash ready={hydrated} onDone={() => setIntroDone(true)} />
      )}
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerFrame: {
    flex: 1,
    alignItems: 'center',
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    borderLeftWidth: Platform.OS === 'web' ? 1 : 0,
    borderRightWidth: Platform.OS === 'web' ? 1 : 0,
  },
  screenArea: {
    flex: 1,
  },
});
