import AsyncStorage from '@react-native-async-storage/async-storage';
import { City } from '../data/cities';
import { calculatePrayerSchedule } from './prayerService';
import { endLive, liveSupported, startLive } from '../../modules/mihrab-live';

const KEY = '@mihrab/live_activity_v1';

export { liveSupported };

export async function getLiveEnabled(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEY)) === '1';
}

export async function setLiveEnabled(v: boolean, city: City | null): Promise<boolean> {
  await AsyncStorage.setItem(KEY, v ? '1' : '0');
  return syncLiveActivity(city);
}

function nextPrayerTime(city: City): Date {
  const now = Date.now();
  for (let d = 0; d < 2; d++) {
    const day = new Date();
    day.setDate(day.getDate() + d);
    const p = calculatePrayerSchedule(city, day).prayers.find((x) => x.time.getTime() > now);
    if (p) return p.time;
  }
  return new Date(now + 3600000);
}

/** Ayar açıksa kilit ekranı görünümünü başlatır/günceller; kapalıysa ya da şehir bilinmiyorsa kaldırır. */
export async function syncLiveActivity(city: City | null): Promise<boolean> {
  if (!liveSupported()) return false;
  if (!city || !(await getLiveEnabled())) {
    await endLive();
    return false;
  }
  return startLive(city.name, city.latitude, city.longitude, nextPrayerTime(city));
}
