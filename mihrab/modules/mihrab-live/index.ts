import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';

/** Kilit ekranında vakitler (iOS Canlı Etkinlik). iOS 16.2 öncesi ve web'de yok. */
const Native: any = Platform.OS === 'ios' ? requireOptionalNativeModule('MihrabLive') : null;

export function liveSupported(): boolean {
  try {
    return !!Native && Native.isSupported();
  } catch {
    return false;
  }
}

export function liveRunning(): boolean {
  try {
    return !!Native && Native.isRunning();
  } catch {
    return false;
  }
}

export async function startLive(cityName: string, lat: number, lon: number, staleAt: Date): Promise<boolean> {
  if (!Native) return false;
  try {
    return await Native.start(cityName, lat, lon, staleAt.getTime());
  } catch (e) {
    console.warn('Canlı etkinlik başlatılamadı', e);
    return false;
  }
}

export async function endLive(): Promise<void> {
  if (!Native) return;
  try {
    await Native.end();
  } catch {}
}
