import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { City } from '../data/cities';
import { calculatePrayerSchedule, PrayerKey } from './prayerService';

export type NotificationSoundProfile = 'ezan' | 'sabah' | 'zil' | 'sessiz';

export interface NotificationSettings {
  enabled: boolean;
  minutesBefore: 0 | 10 | 15 | 30;
  soundProfile: NotificationSoundProfile;
  prayers: Record<PrayerKey, boolean>;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: false,
  minutesBefore: 0,
  soundProfile: 'ezan',
  prayers: {
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
};

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function reschedulePrayerNotifications(
  city: City,
  settings: NotificationSettings
): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!settings.enabled) return;

    const granted = await requestNotificationPermission();
    if (!granted) return;

    const now = new Date();
    // Schedule next 3 days of enabled prayers
    for (let offset = 0; offset < 3; offset++) {
      const targetDate = new Date(now);
      targetDate.setDate(now.getDate() + offset);
      const schedule = calculatePrayerSchedule(city, targetDate);

      for (const p of schedule.prayers) {
        if (!settings.prayers[p.key]) continue;

        const triggerDate = new Date(
          p.time.getTime() - settings.minutesBefore * 60 * 1000
        );
        if (triggerDate.getTime() <= now.getTime() + 5000) continue;

        const title =
          settings.minutesBefore === 0
            ? `${p.label} Vakti Girdi`
            : `${p.label} Vaktine ${settings.minutesBefore} Dakika`;
        const body =
          settings.minutesBefore === 0
            ? `${city.name} için ${p.label} vakti (${p.formatted}). Hayırlı vakitler.`
            : `${city.name} için ${p.label} vakti saat ${p.formatted}'te girecektir.`;

        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            sound: settings.soundProfile !== 'sessiz',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: triggerDate,
          },
        });
      }
    }
  } catch (err) {
    console.warn('Bildirim planlama hatası:', err);
  }
}
