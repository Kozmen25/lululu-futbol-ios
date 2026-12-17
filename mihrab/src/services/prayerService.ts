import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  SunnahTimes,
} from 'adhan';
import { City } from '../data/cities';

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface PrayerEntry {
  key: PrayerKey;
  label: string;
  time: Date;
  formatted: string;
  icon: string;
  isTrackable: boolean;
}

export interface DayPrayerSchedule {
  date: Date;
  dateKey: string;
  prayers: PrayerEntry[];
  middleOfTheNight: Date;
  lastThirdOfTheNight: Date;
}

export interface NextPrayerInfo {
  currentKey: PrayerKey;
  currentLabel: string;
  nextKey: PrayerKey;
  nextLabel: string;
  nextTime: Date;
  remainingMs: number;
  remainingFormatted: string;
  progress: number; // 0..1
  isKerahet: boolean;
  kerahetMessage?: string;
}

export interface HijriDateInfo {
  day: string;
  month: string;
  year: string;
  formatted: string;
}

const TURKISH_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const TURKISH_WEEKDAYS = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

const HIJRI_MONTHS_TR = [
  'Muharrem',
  'Safer',
  'Rebîülevvel',
  'Rebîülâhir',
  'Cemâziyelevvel',
  'Cemâziyelâhir',
  'Receb',
  'Şaban',
  'Ramazan',
  'Şevval',
  'Zilkade',
  'Zilhicce',
];

const RUMI_MONTHS_TR = [
  'Kânûn-ı Sânî',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Teşrîn-i Evvel',
  'Teşrîn-i Sânî',
  'Kânûn-ı Evvel',
];

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export function formatTimeHHMM(date: Date): string {
  const h = date.getHours().toString().padStart(2, '0');
  const m = date.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getGregorianMeta(date: Date) {
  const day = date.getDate();
  const monthName = TURKISH_MONTHS[date.getMonth()];
  const weekdayName = TURKISH_WEEKDAYS[date.getDay()];
  const year = date.getFullYear();

  const startOfYear = new Date(year, 0, 1);
  const endOfYear = new Date(year, 11, 31);
  const msPerDay = 1000 * 60 * 60 * 24;
  const dayOfYear =
    Math.floor(
      (new Date(year, date.getMonth(), day).getTime() - startOfYear.getTime()) /
        msPerDay
    ) + 1;
  const totalDaysInYear =
    Math.floor((endOfYear.getTime() - startOfYear.getTime()) / msPerDay) + 1;
  const daysLeft = totalDaysInYear - dayOfYear;

  return {
    day,
    monthName,
    weekdayName,
    year,
    dayOfYear,
    daysLeft,
    formattedShort: `${day} ${monthName} ${year}`,
    formattedFull: `${day} ${monthName} ${year}, ${weekdayName}`,
  };
}

export function getRumiDate(date: Date): {
  day: number;
  month: string;
  year: number;
  formatted: string;
} {
  // Rumi calendar is Julian calendar offset by 584 years (13 days behind Gregorian in 20th-21st century)
  const julian = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 13);
  const day = julian.getDate();
  const monthIdx = julian.getMonth();
  const month = RUMI_MONTHS_TR[monthIdx];
  const year = julian.getFullYear() - 584;
  return {
    day,
    month,
    year,
    formatted: `${day} ${month} ${year}`,
  };
}

export function getHijriDate(date: Date): HijriDateInfo {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = formatter.formatToParts(date);
    const day = parts.find((p) => p.type === 'day')?.value ?? '';
    const monthNum = parseInt(
      parts.find((p) => p.type === 'month')?.value ?? '1',
      10
    );
    const year = parts.find((p) => p.type === 'year')?.value ?? '';
    const month = HIJRI_MONTHS_TR[(monthNum - 1 + 12) % 12] ?? 'Muharrem';
    if (day && year) {
      return {
        day,
        month,
        year,
        formatted: `${day} ${month} ${year}`,
      };
    }
  } catch {
    // Fallback to algorithmic Kuwaiti calculation below
  }

  // Pure JS fallback (Kuwaiti algorithm)
  const jd =
    Math.floor((date.getTime() / 86400000) + 2440587.5);
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const monthIdx = Math.floor((24 * l) / 709) - 1;
  const day = l - Math.floor((709 * (monthIdx + 1)) / 24);
  const year = 30 * n + j - 30;
  const month = HIJRI_MONTHS_TR[Math.max(0, Math.min(11, monthIdx))];

  return {
    day: String(day),
    month,
    year: String(year),
    formatted: `${day} ${month} ${year}`,
  };
}

export function calculatePrayerSchedule(
  city: City,
  date: Date
): DayPrayerSchedule {
  const coordinates = new Coordinates(city.latitude, city.longitude);
  const params = CalculationMethod.Turkey();
  params.madhab = Madhab.Shafi;

  const times = new PrayerTimes(coordinates, date, params);
  const sunnah = new SunnahTimes(times);

  const prayers: PrayerEntry[] = [
    {
      key: 'fajr',
      label: 'İmsak',
      time: times.fajr,
      formatted: formatTimeHHMM(times.fajr),
      icon: 'moon-outline',
      isTrackable: true,
    },
    {
      key: 'sunrise',
      label: 'Güneş',
      time: times.sunrise,
      formatted: formatTimeHHMM(times.sunrise),
      icon: 'sunny-outline',
      isTrackable: false,
    },
    {
      key: 'dhuhr',
      label: 'Öğle',
      time: times.dhuhr,
      formatted: formatTimeHHMM(times.dhuhr),
      icon: 'sunny',
      isTrackable: true,
    },
    {
      key: 'asr',
      label: 'İkindi',
      time: times.asr,
      formatted: formatTimeHHMM(times.asr),
      icon: 'partly-sunny-outline',
      isTrackable: true,
    },
    {
      key: 'maghrib',
      label: 'Akşam',
      time: times.maghrib,
      formatted: formatTimeHHMM(times.maghrib),
      icon: 'cloudy-night-outline',
      isTrackable: true,
    },
    {
      key: 'isha',
      label: 'Yatsı',
      time: times.isha,
      formatted: formatTimeHHMM(times.isha),
      icon: 'moon',
      isTrackable: true,
    },
  ];

  return {
    date,
    dateKey: toDateKey(date),
    prayers,
    middleOfTheNight: sunnah.middleOfTheNight,
    lastThirdOfTheNight: sunnah.lastThirdOfTheNight,
  };
}

export function getNextPrayerInfo(city: City, now: Date): NextPrayerInfo {
  const today = calculatePrayerSchedule(city, now);
  const tomorrowDate = new Date(now);
  tomorrowDate.setDate(now.getDate() + 1);
  const tomorrow = calculatePrayerSchedule(city, tomorrowDate);

  const yesterdayDate = new Date(now);
  yesterdayDate.setDate(now.getDate() - 1);
  const yesterday = calculatePrayerSchedule(city, yesterdayDate);

  const list = today.prayers;
  let current = yesterday.prayers[5]; // Yatsı
  let next = list[0]; // İmsak

  for (let i = 0; i < list.length; i++) {
    if (now.getTime() < list[i].time.getTime()) {
      next = list[i];
      current = i === 0 ? yesterday.prayers[5] : list[i - 1];
      break;
    }
    if (i === list.length - 1) {
      current = list[5];
      next = tomorrow.prayers[0];
    }
  }

  const totalSpan = Math.max(1, next.time.getTime() - current.time.getTime());
  const elapsed = Math.max(0, now.getTime() - current.time.getTime());
  const progress = Math.min(1, Math.max(0, elapsed / totalSpan));
  const remainingMs = Math.max(0, next.time.getTime() - now.getTime());

  // Kerahet checks (45 min after sunrise, 45 min before dhuhr, 45 min before maghrib)
  const min = 60 * 1000;
  const sunriseMs = list[1].time.getTime();
  const dhuhrMs = list[2].time.getTime();
  const maghribMs = list[4].time.getTime();
  const nowMs = now.getTime();

  let isKerahet = false;
  let kerahetMessage: string | undefined;

  if (nowMs >= sunriseMs && nowMs <= sunriseMs + 45 * min) {
    isKerahet = true;
    kerahetMessage = 'İşrak / Kerahet Vakti';
  } else if (nowMs >= dhuhrMs - 45 * min && nowMs < dhuhrMs) {
    isKerahet = true;
    kerahetMessage = 'İstiva / Kerahet Vakti';
  } else if (nowMs >= maghribMs - 45 * min && nowMs < maghribMs) {
    isKerahet = true;
    kerahetMessage = 'Akşam Öncesi Kerahet';
  }

  return {
    currentKey: current.key,
    currentLabel: current.label,
    nextKey: next.key,
    nextLabel: next.label,
    nextTime: next.time,
    remainingMs,
    remainingFormatted: formatCountdown(remainingMs),
    progress,
    isKerahet,
    kerahetMessage,
  };
}

export function getQiblaBearing(latitude: number, longitude: number): number {
  const coords = new Coordinates(latitude, longitude);
  return Qibla(coords);
}

export function getDistanceToKaabaKm(
  latitude: number,
  longitude: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(KAABA_LAT - latitude);
  const dLon = toRad(KAABA_LNG - longitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(latitude)) *
      Math.cos(toRad(KAABA_LAT)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getCardinalDirectionTr(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  const dirs = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  return dirs[Math.round(normalized / 45) % 8];
}

export function generateDateRangeSchedule(
  city: City,
  startDate: Date,
  days: number
): DayPrayerSchedule[] {
  const result: DayPrayerSchedule[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    result.push(calculatePrayerSchedule(city, d));
  }
  return result;
}
