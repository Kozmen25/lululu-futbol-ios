import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';
import { getQiblaBearing } from '../services/prayerService';

export function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function shortestAngleDelta(target: number, current: number): number {
  let diff = ((target - current + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

interface Options {
  latitude: number;
  longitude: number;
  hapticOnAlign?: boolean;
  initialWebHeading?: number;
}

export function useQiblaCompass({
  latitude,
  longitude,
  hapticOnAlign = false,
  initialWebHeading = 0,
}: Options) {
  const qiblaBearing = useMemo(
    () => getQiblaBearing(latitude, longitude),
    [latitude, longitude]
  );

  const [heading, setHeading] = useState<number>(
    Platform.OS === 'web' ? normalizeDeg(initialWebHeading) : 0
  );
  const [sensorSource, setSensorSource] = useState<
    'gps-heading' | 'magnetometer' | 'demo'
  >(Platform.OS === 'web' ? 'demo' : 'magnetometer');

  const smoothHeadingRef = useRef<number>(heading);
  const wasAlignedRef = useRef<boolean>(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    let locationSub: Location.LocationSubscription | null = null;
    let magSub: { remove: () => void } | null = null;
    let active = true;

    const applySmoothedHeading = (rawDeg: number) => {
      const normalized = normalizeDeg(rawDeg);
      const delta = shortestAngleDelta(normalized, smoothHeadingRef.current);
      const next = normalizeDeg(smoothHeadingRef.current + delta * 0.25);
      smoothHeadingRef.current = next;
      setHeading(next);
    };

    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (!active) return;

        if (status === 'granted') {
          locationSub = await Location.watchHeadingAsync((data) => {
            const deg =
              data.trueHeading >= 0 ? data.trueHeading : data.magHeading;
            setSensorSource('gps-heading');
            applySmoothedHeading(deg);
          });
          return;
        }
      } catch {
        // Fall through to Magnetometer
      }

      try {
        const available = await Magnetometer.isAvailableAsync();
        if (!active) return;
        if (available) {
          Magnetometer.setUpdateInterval(100);
          setSensorSource('magnetometer');
          magSub = Magnetometer.addListener(({ x, y }) => {
            let angle = Math.atan2(y, x) * (180 / Math.PI);
            angle = normalizeDeg(angle - 90);
            applySmoothedHeading(angle);
          });
        } else {
          setSensorSource('demo');
        }
      } catch {
        setSensorSource('demo');
      }
    })();

    return () => {
      active = false;
      locationSub?.remove();
      magSub?.remove();
    };
  }, []);

  const deltaToQibla = shortestAngleDelta(qiblaBearing, heading);
  const relativeAngle = normalizeDeg(qiblaBearing - heading);
  const isAligned = Math.abs(deltaToQibla) <= 4;

  useEffect(() => {
    if (
      hapticOnAlign &&
      isAligned &&
      !wasAlignedRef.current &&
      Platform.OS !== 'web'
    ) {
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => {});
    }
    wasAlignedRef.current = isAligned;
  }, [hapticOnAlign, isAligned]);

  return {
    heading,
    setHeading,
    qiblaBearing,
    relativeAngle,
    deltaToQibla,
    isAligned,
    sensorSource,
  };
}
