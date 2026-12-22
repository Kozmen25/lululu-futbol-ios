import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { City } from '../data/cities';
import { calculatePrayerSchedule, PrayerKey } from './prayerService';
import { formatQuote, pickQuote } from '../data/notificationQuotes';

export type NotificationSoundProfile = 'zil' | 'varsayilan' | 'sessiz';
export type ReminderMinutes = 0 | 10 | 15 | 30 | 45 | 60;

export interface NotificationSettings {
  enabled: boolean;
  /** Vakit girdiğinde bildirim */
  atTime: boolean;
  /** Vakitten önce hatırlatma (0 = kapalı) */
  reminderMinutes: ReminderMinutes;
  soundProfile: NotificationSoundProfile;
  prayers: Record<PrayerKey, boolean>;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  atTime: true,
  reminderMinutes: 45,
  soundProfile: 'zil',
  prayers: {
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
};

/** Eski (1.0.x) kayıtları yeni yapıya çevirir. */
export function migrateNotificationSettings(raw: any): NotificationSettings {
  const base = { ...DEFAULT_NOTIFICATION_SETTINGS };
  if (!raw || typeof raw !== 'object') return base;
  const merged: any = {
    ...base,
    ...raw,
    prayers: { ...base.prayers, ...(raw.prayers || {}) },
  };
  if (raw.minutesBefore !== undefined && raw.reminderMinutes === undefined) {
    merged.reminderMinutes = raw.minutesBefore === 0 ? 45 : raw.minutesBefore;
    merged.atTime = true;
    // 1.0.x'te ayar kaydı hatalıydı; yeni sürümde açık başlat.
    merged.enabled = true;
  }
  if (!['zil', 'varsayilan', 'sessiz'].includes(merged.soundProfile)) {
    merged.soundProfile = 'zil';
  }
  delete merged.minutesBefore;
  return merged as NotificationSettings;
}

const ANDROID_CHANNEL_VAKIT = 'vakit';
const ANDROID_CHANNEL_HATIRLATMA = 'hatirlatma';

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

async function ensureAndroidChannels() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_VAKIT, {
    name: 'Vakit girdi',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'vakit_zili.wav',
  });
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_HATIRLATMA, {
    name: 'Vakit hatırlatması',
    importance: Notifications.AndroidImportance.HIGH,
    sound: 'hatirlatma.wav',
  });
}

export async function getNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted';
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return status === 'granted';
}

/**
 * İlk açılışta izni bir kez kendiliğinden ister. Kullanıcı daha önce
 * karar verdiyse (izin ya da ret) yeniden sormaz.
 */
export async function autoRequestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  if (current.status === 'denied' || current.canAskAgain === false) return false;
  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return status === 'granted';
}

function soundFor(
  profile: NotificationSoundProfile,
  kind: 'vakit' | 'hatirlatma'
): boolean | string {
  if (profile === 'sessiz') return false;
  if (profile === 'varsayilan') return true;
  return kind === 'vakit' ? 'vakit_zili.wav' : 'hatirlatma.wav';
}

function reminderBody(
  label: string,
  key: PrayerKey,
  mins: number,
  time: string,
  cityName: string
): string {
  if (key === 'sunrise') {
    return `Güneşin doğmasına ${mins} dakika kaldı (${time}). Sabah namazını kılmadıysan acele et.`;
  }
  const name = key === 'fajr' ? 'Sabah' : label;
  return `${name} ezanının okunmasına ${mins} dakika kaldı. Vakit ${time}, ${cityName}.`;
}

// iOS en fazla 64 bekleyen bildirim tutar; güvenli sınır.
const MAX_PENDING = 60;

export async function reschedulePrayerNotifications(
  city: City,
  settings: NotificationSettings
): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!settings.enabled) return;
    if (!settings.atTime && settings.reminderMinutes === 0) return;

    // İzin burada istenmez (tanıtım ekranı ya da ayar anahtarı ister);
    // yalnızca verilmişse planlanır.
    const granted = await getNotificationPermission();
    if (!granted) return;

    await ensureAndroidChannels();

    const now = Date.now();
    let count = 0;

    for (let offset = 0; offset < 7 && count < MAX_PENDING; offset++) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + offset);
      const schedule = calculatePrayerSchedule(city, targetDate);

      for (const [pi, p] of schedule.prayers.entries()) {
        if (count >= MAX_PENDING) break;
        if (!settings.prayers[p.key]) continue;
        const isSunrise = p.key === 'sunrise';

        if (settings.reminderMinutes > 0) {
          const at = p.time.getTime() - settings.reminderMinutes * 60000;
          if (at > now + 5000) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: `${p.label} vaktine ${settings.reminderMinutes} dk kaldı`,
                body: `${reminderBody(
                  p.label,
                  p.key,
                  settings.reminderMinutes,
                  p.formatted,
                  city.name
                )}\n${formatQuote(pickQuote(p.time, pi, 0))}`,
                sound: soundFor(settings.soundProfile, 'hatirlatma'),
                data: { prayer: p.key, kind: 'hatirlatma' },
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: new Date(at),
                ...(Platform.OS === 'android'
                  ? { channelId: ANDROID_CHANNEL_HATIRLATMA }
                  : {}),
              },
            });
            count++;
          }
        }

        if (settings.atTime && count < MAX_PENDING) {
          const at = p.time.getTime();
          if (at > now + 5000) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: isSunrise
                  ? `${p.formatted} Güneş doğdu`
                  : `${p.formatted} ${p.label} vakti girdi`,
                body: isSunrise
                  ? `Kerahat vakti başladı. Yaklaşık 45 dakika namaz kılınmaz.`
                  : `${formatQuote(pickQuote(p.time, pi, 1))}\n${city.name} için hayırlı vakitler.`,
                sound: soundFor(settings.soundProfile, 'vakit'),
                data: { prayer: p.key, kind: 'vakit' },
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: new Date(at),
                ...(Platform.OS === 'android'
                  ? { channelId: ANDROID_CHANNEL_VAKIT }
                  : {}),
              },
            });
            count++;
          }
        }
      }
    }
  } catch (err) {
    console.warn('Bildirim planlama hatası:', err);
  }
}

/** Ayarlardaki "Dene" düğmesi: 5 sn sonra örnek bildirim gönderir. */
export async function sendTestNotification(
  settings: NotificationSettings,
  cityName: string
): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const granted = await requestNotificationPermission();
  if (!granted) return false;
  await ensureAndroidChannels();
  const mins = settings.reminderMinutes || 45;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `İkindi vaktine ${mins} dk kaldı`,
      body: `İkindi ezanının okunmasına ${mins} dakika kaldı. (Örnek bildirim, ${cityName})\n${formatQuote(pickQuote(new Date(), 3, 0))}`,
      sound: soundFor(settings.soundProfile, 'hatirlatma'),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      ...(Platform.OS === 'android'
        ? { channelId: ANDROID_CHANNEL_HATIRLATMA }
        : {}),
    },
  });
  return true;
}
