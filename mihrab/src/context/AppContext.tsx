import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { City, CITIES, DEFAULT_CITY } from '../data/cities';
import { AppTheme, getTheme, ThemeMode } from '../theme/theme';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  migrateNotificationSettings,
  NotificationSettings,
  requestNotificationPermission,
  reschedulePrayerNotifications,
} from '../services/notificationService';
import { PrayerKey } from '../services/prayerService';
import { syncWidgetCity } from '../services/widgetCityService';

const STORAGE_KEYS = {
  CITY: '@mihrab/city_v1',
  THEME: '@mihrab/theme_v1',
  NOTIFICATIONS: '@mihrab/notifications_v1',
  COMPLETED_PRAYERS: '@mihrab/completed_prayers_v1',
  ZIKIR: '@mihrab/zikir_v1',
  KAZA: '@mihrab/kaza_v1',
  HATIM: '@mihrab/hatim_v1',
  ONBOARDED: '@mihrab/onboarded_v1',
  AUTO_LOCATION: '@mihrab/auto_location_v1',
};

export interface ZikirState {
  presetId: string;
  customName?: string;
  customArabic?: string;
  customMeaning?: string;
  count: number;
  target: number; // 0 = unlimited
  laps: number;
  totalLifetime: number;
  hapticsEnabled: boolean;
  /** Gün gün zikir sayısı (YYYY-AA-GG → adet), son 40 gün */
  daily?: Record<string, number>;
}

export type KazaKey =
  | 'sabah'
  | 'ogle'
  | 'ikindi'
  | 'aksam'
  | 'yatsi'
  | 'vitir'
  | 'oruc';

export type KazaCounts = Record<KazaKey, number>;

const DEFAULT_ZIKIR_STATE: ZikirState = {
  presetId: 'subhanallah',
  count: 0,
  target: 33,
  laps: 0,
  totalLifetime: 0,
  hapticsEnabled: true,
};

const DEFAULT_KAZA_COUNTS: KazaCounts = {
  sabah: 0,
  ogle: 0,
  ikindi: 0,
  aksam: 0,
  yatsi: 0,
  vitir: 0,
  oruc: 0,
};

interface AppContextValue {
  hydrated: boolean;
  hasOnboarded: boolean;
  completeOnboarding: () => void;
  /** İzin sonrası bildirimleri yeniden planlar */
  refreshNotifications: () => void;
  /**
   * Gerçek bir şehir biliniyor mu (GPS ile bulundu ya da listeden seçildi).
   * false iken `city` yalnızca yer tutucudur; vakit, bildirim ve widget gösterilmez.
   */
  cityKnown: boolean;
  /** Telefon konum izni vermiyor (kullanıcı reddetti ya da kapattı) */
  locationDenied: boolean;
  /** Konum GPS ile kendiliğinden güncellensin mi (elle seçim kapatır) */
  autoLocation: boolean;
  /** Sessizce konumu bulur; izin hiç sorulmadıysa sorar. */
  autoDetectLocation: () => Promise<boolean>;
  city: City;
  setCity: (city: City) => void;
  detectLocationCity: () => Promise<{ ok: boolean; message: string }>;
  isLocating: boolean;

  themeMode: ThemeMode;
  theme: AppTheme;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;

  notificationSettings: NotificationSettings;
  updateNotificationSettings: (
    updater: (prev: NotificationSettings) => NotificationSettings
  ) => Promise<void>;

  completedPrayers: Record<string, PrayerKey[]>;
  togglePrayerCompleted: (dateKey: string, prayer: PrayerKey) => void;

  zikir: ZikirState;
  updateZikir: (updater: (prev: ZikirState) => ZikirState) => void;
  startCustomZikir: (opts: {
    name: string;
    arabic: string;
    meaning: string;
    target: number;
  }) => void;

  kazaCounts: KazaCounts;
  adjustKaza: (key: KazaKey, delta: number) => void;
  addKazaYears: (years: number) => void;
  resetKaza: () => void;

  completedCuz: number[];
  toggleHatimCuz: (cuz: number) => void;
  resetHatim: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function findNearestCity(lat: number, lon: number): City {
  let nearest = DEFAULT_CITY;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const c of CITIES) {
    const dLat = c.latitude - lat;
    const dLon = c.longitude - lon;
    const distSq = dLat * dLat + dLon * dLon;
    if (distSq < bestDist) {
      bestDist = distSq;
      nearest = c;
    }
  }
  return nearest;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [city, setCityState] = useState<City>(DEFAULT_CITY);
  const [cityKnown, setCityKnown] = useState(false);
  const cityKnownRef = useRef(false);
  const [locationDenied, setLocationDenied] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS);
  const [completedPrayers, setCompletedPrayers] = useState<
    Record<string, PrayerKey[]>
  >({});
  const [zikir, setZikirState] = useState<ZikirState>(DEFAULT_ZIKIR_STATE);
  const [kazaCounts, setKazaCounts] = useState<KazaCounts>(DEFAULT_KAZA_COUNTS);
  const [completedCuz, setCompletedCuz] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(true);
  const [notifTick, setNotifTick] = useState(0);
  const [autoLocation, setAutoLocation] = useState(true);
  const notifRef = useRef<NotificationSettings>(DEFAULT_NOTIFICATION_SETTINGS);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [
          savedCity,
          savedTheme,
          savedNotif,
          savedCompleted,
          savedZikir,
          savedKaza,
          savedHatim,
          savedOnboarded,
          savedAutoLoc,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.CITY),
          AsyncStorage.getItem(STORAGE_KEYS.THEME),
          AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
          AsyncStorage.getItem(STORAGE_KEYS.COMPLETED_PRAYERS),
          AsyncStorage.getItem(STORAGE_KEYS.ZIKIR),
          AsyncStorage.getItem(STORAGE_KEYS.KAZA),
          AsyncStorage.getItem(STORAGE_KEYS.HATIM),
          AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED),
          AsyncStorage.getItem(STORAGE_KEYS.AUTO_LOCATION),
        ]);

        if (!active) return;

        if (savedCity) {
          const parsed = JSON.parse(savedCity) as City;
          if (parsed && typeof parsed.latitude === 'number') {
            setCityState(parsed);
            cityKnownRef.current = true;
            setCityKnown(true);
          }
        }
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeModeState(savedTheme);
        }
        {
          const migrated = migrateNotificationSettings(
            savedNotif ? JSON.parse(savedNotif) : null
          );
          notifRef.current = migrated;
          setNotificationSettings(migrated);
        }
        // Daha önce şehir seçmiş (eski sürüm) kullanıcıya tanıtımı gösterme
        setHasOnboarded(savedOnboarded === '1' || !!savedCity);
        setAutoLocation(savedAutoLoc !== '0');
        if (savedCompleted) {
          setCompletedPrayers(JSON.parse(savedCompleted));
        }
        if (savedZikir) {
          setZikirState({
            ...DEFAULT_ZIKIR_STATE,
            ...JSON.parse(savedZikir),
          });
        }
        if (savedKaza) {
          setKazaCounts({
            ...DEFAULT_KAZA_COUNTS,
            ...JSON.parse(savedKaza),
          });
        }
        if (savedHatim) {
          const parsed = JSON.parse(savedHatim);
          if (Array.isArray(parsed)) {
            setCompletedCuz(parsed);
          }
        }
      } catch (e) {
        console.warn('Ayarlar yüklenemedi:', e);
      } finally {
        if (active) setHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    // Şehir bilinmiyorsa eski planı siler, yanlış şehrin vaktiyle bildirim kurmaz
    reschedulePrayerNotifications(cityKnown ? city : null, notificationSettings);
  }, [hydrated, city, cityKnown, notificationSettings, notifTick]);

  // Widget'lar uygulamadaki şehri kullanır; şehir değişince hemen yenilenir
  useEffect(() => {
    if (!hydrated) return;
    syncWidgetCity(cityKnown ? city : null);
  }, [hydrated, city, cityKnown]);

  const refreshNotifications = useCallback(() => {
    setNotifTick((t) => t + 1);
  }, []);

  const completeOnboarding = useCallback(() => {
    setHasOnboarded(true);
    AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, '1').catch(() => {});
  }, []);

  const storeCity = useCallback((nextCity: City) => {
    setCityState(nextCity);
    cityKnownRef.current = true;
    setCityKnown(true);
    AsyncStorage.setItem(STORAGE_KEYS.CITY, JSON.stringify(nextCity)).catch(
      () => {}
    );
  }, []);

  const setAutoLocationStored = useCallback((v: boolean) => {
    setAutoLocation(v);
    AsyncStorage.setItem(STORAGE_KEYS.AUTO_LOCATION, v ? '1' : '0').catch(
      () => {}
    );
  }, []);

  /** Listeden elle seçim: otomatik konumu kapatır. */
  const setCity = useCallback(
    (nextCity: City) => {
      storeCity(nextCity);
      setAutoLocationStored(nextCity.id === 'gps');
    },
    [storeCity, setAutoLocationStored]
  );

  const resolveGpsCity = useCallback(async (): Promise<City | null> => {
    let pos: Location.LocationObject | null = null;
    try {
      // Kapalı alanda konum çok gecikebilir; 15 sn sonra son bilinen konuma bakılır
      pos = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        new Promise<null>((r) => setTimeout(() => r(null), 15000)),
      ]);
    } catch {
      pos = null;
    }
    if (!pos) {
      // Kayıtlı bir şehir varken eski bir konum onun yerine geçmesin
      pos = await Location.getLastKnownPositionAsync(
        cityKnownRef.current ? { maxAge: 60 * 60 * 1000 } : {}
      ).catch(() => null);
    }
    if (!pos) return null;
    const { latitude, longitude } = pos.coords;
    let resolvedName: string | null = null;
    let resolvedCountry = 'Türkiye';
    try {
      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geocode.length > 0) {
        const place = geocode[0];
        const cityPart = place.city || place.region;
        const districtPart = place.subregion || place.district;
        if (cityPart && districtPart && cityPart !== districtPart) {
          resolvedName = `${cityPart} / ${districtPart}`;
        } else {
          resolvedName = cityPart || districtPart || null;
        }
        resolvedCountry = place.country || 'Konumunuz';
      }
    } catch {
      // en yakın kayıtlı şehrin adı kullanılır
    }
    const nearest = findNearestCity(latitude, longitude);
    return {
      id: 'gps',
      name: resolvedName || nearest.name,
      country: `${resolvedCountry} (GPS)`,
      latitude,
      longitude,
      fixedAt: pos.timestamp || Date.now(),
    };
  }, []);

  const autoDetectLocation = useCallback(async () => {
    try {
      let perm = await Location.getForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        if (!perm.canAskAgain || perm.status === 'denied') {
          setLocationDenied(true);
          return false;
        }
        perm = await Location.requestForegroundPermissionsAsync();
        setLocationDenied(perm.status === 'denied');
        if (perm.status !== 'granted') return false;
      }
      setLocationDenied(false);
      const c = await resolveGpsCity();
      if (!c) return false;
      storeCity(c);
      return true;
    } catch {
      return false;
    }
  }, [resolveGpsCity, storeCity]);

  const detectLocationCity = useCallback(async () => {
    setIsLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationDenied(status === 'denied');
      if (status !== 'granted') {
        return {
          ok: false,
          message:
            'Konum izni kapalı. Listeden şehrini seç ya da telefon ayarlarından Mihrab’a konum izni ver.',
        };
      }

      const gpsCity = await resolveGpsCity();
      if (!gpsCity) {
        return { ok: false, message: 'Konum alınamadı. Lütfen şehir listesinden seçin.' };
      }
      storeCity(gpsCity);
      setAutoLocationStored(true);
      return { ok: true, message: `${gpsCity.name} konumuna güncellendi.` };
    } catch {
      return {
        ok: false,
        message: 'Konum alınamadı. Lütfen şehir listesinden seçin.',
      };
    } finally {
      setIsLocating(false);
    }
  }, [resolveGpsCity, storeCity, setAutoLocationStored]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    AsyncStorage.setItem(STORAGE_KEYS.THEME, mode).catch(() => {});
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeModeState((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem(STORAGE_KEYS.THEME, next).catch(() => {});
      return next;
    });
  }, []);

  const updateNotificationSettings = useCallback(
    async (updater: (prev: NotificationSettings) => NotificationSettings) => {
      // Önceki sürümde durum güncelleyicinin içinde hesaplanan değer
      // kaydedilmeden önce okunuyordu; ayarlar varsayılana dönüyordu.
      const nextState = updater(notifRef.current);
      notifRef.current = nextState;
      setNotificationSettings(nextState);
      if (nextState.enabled) {
        const ok = await requestNotificationPermission();
        if (ok) setNotifTick((t) => t + 1);
      }
      await AsyncStorage.setItem(
        STORAGE_KEYS.NOTIFICATIONS,
        JSON.stringify(nextState)
      ).catch(() => {});
    },
    []
  );

  const togglePrayerCompleted = useCallback(
    (dateKey: string, prayer: PrayerKey) => {
      setCompletedPrayers((prev) => {
        const current = prev[dateKey] ?? [];
        const exists = current.includes(prayer);
        const updatedDay = exists
          ? current.filter((p) => p !== prayer)
          : [...current, prayer];
        const next = { ...prev, [dateKey]: updatedDay };
        AsyncStorage.setItem(
          STORAGE_KEYS.COMPLETED_PRAYERS,
          JSON.stringify(next)
        ).catch(() => {});
        return next;
      });
    },
    []
  );

  const updateZikir = useCallback(
    (updater: (prev: ZikirState) => ZikirState) => {
      setZikirState((prev) => {
        const next = updater(prev);
        AsyncStorage.setItem(STORAGE_KEYS.ZIKIR, JSON.stringify(next)).catch(
          () => {}
        );
        return next;
      });
    },
    []
  );

  const startCustomZikir = useCallback(
    (opts: {
      name: string;
      arabic: string;
      meaning: string;
      target: number;
    }) => {
      setZikirState((prev) => {
        const next: ZikirState = {
          ...prev,
          presetId: 'custom',
          customName: opts.name,
          customArabic: opts.arabic,
          customMeaning: opts.meaning,
          target: opts.target,
          count: 0,
          laps: 0,
        };
        AsyncStorage.setItem(STORAGE_KEYS.ZIKIR, JSON.stringify(next)).catch(
          () => {}
        );
        return next;
      });
    },
    []
  );

  const adjustKaza = useCallback((key: KazaKey, delta: number) => {
    setKazaCounts((prev) => {
      const next = {
        ...prev,
        [key]: Math.max(0, prev[key] + delta),
      };
      AsyncStorage.setItem(STORAGE_KEYS.KAZA, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    });
  }, []);

  const addKazaYears = useCallback((years: number) => {
    const days = Math.max(1, Math.round(years * 365));
    setKazaCounts((prev) => {
      const next: KazaCounts = {
        sabah: prev.sabah + days,
        ogle: prev.ogle + days,
        ikindi: prev.ikindi + days,
        aksam: prev.aksam + days,
        yatsi: prev.yatsi + days,
        vitir: prev.vitir + days,
        oruc: prev.oruc,
      };
      AsyncStorage.setItem(STORAGE_KEYS.KAZA, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    });
  }, []);

  const resetKaza = useCallback(() => {
    setKazaCounts(DEFAULT_KAZA_COUNTS);
    AsyncStorage.setItem(
      STORAGE_KEYS.KAZA,
      JSON.stringify(DEFAULT_KAZA_COUNTS)
    ).catch(() => {});
  }, []);

  const toggleHatimCuz = useCallback((cuz: number) => {
    setCompletedCuz((prev) => {
      const exists = prev.includes(cuz);
      const next = exists
        ? prev.filter((item) => item !== cuz)
        : [...prev, cuz].sort((a, b) => a - b);
      AsyncStorage.setItem(STORAGE_KEYS.HATIM, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    });
  }, []);

  const resetHatim = useCallback(() => {
    setCompletedCuz([]);
    AsyncStorage.setItem(STORAGE_KEYS.HATIM, JSON.stringify([])).catch(
      () => {}
    );
  }, []);

  const theme = useMemo(() => getTheme(themeMode), [themeMode]);

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      hasOnboarded,
      completeOnboarding,
      refreshNotifications,
      cityKnown,
      locationDenied,
      autoLocation,
      autoDetectLocation,
      city,
      setCity,
      detectLocationCity,
      isLocating,
      themeMode,
      theme,
      toggleTheme,
      setThemeMode,
      notificationSettings,
      updateNotificationSettings,
      completedPrayers,
      togglePrayerCompleted,
      zikir,
      updateZikir,
      startCustomZikir,
      kazaCounts,
      adjustKaza,
      addKazaYears,
      resetKaza,
      completedCuz,
      toggleHatimCuz,
      resetHatim,
    }),
    [
      hydrated,
      hasOnboarded,
      completeOnboarding,
      refreshNotifications,
      cityKnown,
      locationDenied,
      autoLocation,
      autoDetectLocation,
      city,
      setCity,
      detectLocationCity,
      isLocating,
      themeMode,
      theme,
      toggleTheme,
      setThemeMode,
      notificationSettings,
      updateNotificationSettings,
      completedPrayers,
      togglePrayerCompleted,
      zikir,
      updateZikir,
      startCustomZikir,
      kazaCounts,
      adjustKaza,
      addKazaYears,
      resetKaza,
      completedCuz,
      toggleHatimCuz,
      resetHatim,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
