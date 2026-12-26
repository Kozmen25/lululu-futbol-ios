import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { City } from '../data/cities';
import { calculatePrayerSchedule, PrayerKey } from './prayerService';
import { formatQuote, pickQuote } from '../data/notificationQuotes';
import {
  AtTimeSoundChoice,
  DEFAULT_AT_TIME_SOUND,
  DEFAULT_REMINDER_SOUND,
  EZAN,
  EZAN_FALLBACK,
  NOTIFICATION_SOUNDS,
  SILENT_FILE,
  SoundChoice,
  isValidAtTimeChoice,
  isValidSoundChoice,
  soundInfo,
} from '../data/notificationSounds';
export type ReminderMinutes = 0 | 10 | 15 | 30 | 45 | 60;

export interface NotificationSettings {
  enabled: boolean;
  /** Vakit girdiğinde bildirim */
  atTime: boolean;
  /** Vakitten önce hatırlatma (0 = kapalı) */
  reminderMinutes: ReminderMinutes;
  /** Vakitten önceki hatırlatmanın sesi (ezan asla değil) */
  reminderSound: SoundChoice;
  /** Vakit girince çalacak ses (ezan yalnızca burada) */
  atTimeSound: AtTimeSoundChoice;
  /** Ezan sesi açık mı; kapalıysa ezan yerine Ney Taksim çalar */
  ezanSound: boolean;
  /** Vakit bazında özel ses (boşsa atTimeSound) */
  prayerSounds: Partial<Record<PrayerKey, AtTimeSoundChoice>>;
  prayers: Record<PrayerKey, boolean>;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  atTime: true,
  reminderMinutes: 45,
  reminderSound: DEFAULT_REMINDER_SOUND,
  atTimeSound: DEFAULT_AT_TIME_SOUND,
  ezanSound: true,
  prayerSounds: {},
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
  // 1.0.4 ve öncesi: tek "soundProfile" (zil / telefon sesi / sessiz)
  if (raw.soundProfile !== undefined && raw.reminderSound === undefined) {
    if (raw.soundProfile === 'sessiz' || raw.soundProfile === 'varsayilan') {
      merged.reminderSound = raw.soundProfile;
      merged.atTimeSound = raw.soundProfile;
    }
  }
  if (!isValidSoundChoice(merged.reminderSound)) merged.reminderSound = DEFAULT_REMINDER_SOUND;
  if (!isValidAtTimeChoice(merged.atTimeSound)) merged.atTimeSound = DEFAULT_AT_TIME_SOUND;
  if (typeof merged.ezanSound !== 'boolean') merged.ezanSound = true;
  const ps: any = {};
  for (const [k, v] of Object.entries(raw.prayerSounds || {})) {
    if (isValidAtTimeChoice(v)) ps[k] = v;
  }
  merged.prayerSounds = ps;
  delete merged.soundProfile;
  delete merged.minutesBefore;
  return merged as NotificationSettings;
}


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

/** Android'de kanal sesi sabit olduğundan her ses için ayrı kanal. */
function channelFor(choice: string): string {
  return `ses_${choice}`;
}

async function ensureAndroidChannels() {
  if (Platform.OS !== 'android') return;
  const all: string[] = [
    ...NOTIFICATION_SOUNDS.map((x) => x.id),
    ...(EZAN ? ['ezan'] : []),
    'varsayilan',
    'sessiz',
  ];
  for (const id of all) {
    const info = soundInfo(id);
    await Notifications.setNotificationChannelAsync(channelFor(id), {
      name: info ? info.label : id === 'sessiz' ? 'Sessiz' : 'Telefon sesi',
      importance: Notifications.AndroidImportance.HIGH,
      sound: info ? info.file : id === 'sessiz' ? null : 'default',
      enableVibrate: true,
      vibrationPattern: [0, 400, 250, 400],
    });
  }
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
  // Android 13+: izin penceresi bir bildirim kanalı varken açılır.
  await ensureAndroidChannels().catch(() => {});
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
  await ensureAndroidChannels().catch(() => {});
  const { status } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowSound: true, allowBadge: false },
  });
  return status === 'granted';
}

/**
 * Android 12+: bildirimlerin dakikası dakikasına gelmesi için "Alarm ve
 * hatırlatıcılar" izni. Android 14+ yeni kurulumlarda kapalı gelir.
 * iOS ve web'de her zaman true.
 */
export async function getExactAlarmOk(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const r = await Notifications.getExactAlarmPermissionsAsync();
    return r.granted;
  } catch {
    return true;
  }
}

/** Sistem ayarında "Alarm ve hatırlatıcılar" sayfasını açar, dönünce sonucu verir. */
export async function requestExactAlarm(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const r = await Notifications.requestExactAlarmPermissionsAsync();
    return r.granted;
  } catch (e) {
    console.warn('Tam zamanlı alarm izni istenemedi', e);
    return false;
  }
}

/** Bir vakit için vakit girince çalacak gerçek ses. */
export function effectiveAtTimeSound(
  settings: NotificationSettings,
  key: PrayerKey
): string {
  let c: string = settings.prayerSounds?.[key] ?? settings.atTimeSound;
  if (c === 'ezan') {
    // Güneş doğuşu ezan vakti değildir; ezan kapalıysa da Ney Taksim.
    if (key === 'sunrise') c = settings.reminderSound;
    else if (!settings.ezanSound || !EZAN) c = EZAN_FALLBACK;
  }
  return c;
}

function soundFor(choice: string): boolean | string {
  // Sessiz: ses yok ama titreşim olsun diye sessiz dosya çalınır.
  if (choice === 'sessiz') return SILENT_FILE;
  if (choice === 'varsayilan') return true;
  const info = soundInfo(choice);
  return info ? info.file : true;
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
  const name = key === 'fajr' ? 'İmsak' : label;
  return `${name} vaktinin girmesine ${mins} dakika var. Vakit henüz girmedi; vakit ${time}, ${cityName}.`;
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
                title: `${p.label} vaktinin girmesine ${settings.reminderMinutes} dk var`,
                body: `${reminderBody(
                  p.label,
                  p.key,
                  settings.reminderMinutes,
                  p.formatted,
                  city.name
                )}\n${formatQuote(pickQuote(p.time, pi, 0))}`,
                // Hatırlatmada ezan sesi asla çalmaz.
                sound: soundFor(settings.reminderSound),
                data: { prayer: p.key, kind: 'hatirlatma' },
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: new Date(at),
                ...(Platform.OS === 'android'
                  ? { channelId: channelFor(settings.reminderSound) }
                  : {}),
              },
            });
            count++;
          }
        }

        if (settings.atTime && count < MAX_PENDING) {
          const at = p.time.getTime();
          const atChoice = effectiveAtTimeSound(settings, p.key);
          if (at > now + 5000) {
            await Notifications.scheduleNotificationAsync({
              content: {
                title: isSunrise
                  ? `${p.formatted} Güneş doğdu`
                  : `${p.formatted} ${p.label} vakti girdi`,
                body: isSunrise
                  ? `Kerahat vakti başladı. Yaklaşık 45 dakika namaz kılınmaz.`
                  : `${formatQuote(pickQuote(p.time, pi, 1))}\n${city.name} için hayırlı vakitler.`,
                sound: soundFor(atChoice),
                data: { prayer: p.key, kind: 'vakit' },
              },
              trigger: {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: new Date(at),
                ...(Platform.OS === 'android'
                  ? { channelId: channelFor(atChoice) }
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

/** Ayarlardaki "Dene" düğmesi: 5 sn sonra örnek hatırlatma gönderir. */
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
      title: `Örnek: İkindi vaktinin girmesine ${mins} dk var`,
      body: `İkindi vaktinin girmesine ${mins} dakika var. Bu bir deneme bildirimidir, vakit girmedi. (${cityName})\n${formatQuote(pickQuote(new Date(), 3, 0))}`,
      sound: soundFor(settings.reminderSound),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      ...(Platform.OS === 'android'
        ? { channelId: channelFor(settings.reminderSound) }
        : {}),
    },
  });
  return true;
}
