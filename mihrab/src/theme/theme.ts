export type ThemeMode = 'light' | 'dark';

export interface AppTheme {
  mode: ThemeMode;
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  primary: string;
  primaryDeep: string;
  primarySoft: string;
  gold: string;
  goldSoft: string;
  accentRed: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textOnPrimary: string;
  border: string;
  borderStrong: string;
  tabBarBg: string;
  success: string;
  shadowColor: string;
  /** Ekran zemini: gece modunda saydam, arkada yıldızlı gökyüzü görünür */
  screenBg: string;
  /** Koyu başlık şeritleri (takvim yaprağı üstü, sure başlığı) */
  headerBg: string;
}

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  bg: '#F4EFE4',
  surface: '#FFFDF8',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EDE5D4',
  primary: '#114B3C',
  primaryDeep: '#0B352A',
  primarySoft: '#E4EFEA',
  gold: '#B88933',
  goldSoft: '#F6EBD4',
  accentRed: '#9E3838',
  text: '#1B2420',
  textSecondary: '#4E5C56',
  textMuted: '#7E8A84',
  textOnPrimary: '#FAF7F0',
  border: '#E5DCC8',
  borderStrong: '#D3C5A8',
  tabBarBg: 'rgba(255, 253, 248, 0.96)',
  success: '#1D7A56',
  shadowColor: '#2B2214',
  screenBg: '#F4EFE4',
  headerBg: '#114B3C',
};

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  bg: '#0B1636',
  surface: 'rgba(20, 34, 74, 0.82)',
  surfaceElevated: '#1A2C5C',
  surfaceMuted: 'rgba(14, 26, 60, 0.85)',
  primary: '#CFA95B',
  primaryDeep: '#0E1B40',
  primarySoft: 'rgba(207, 169, 91, 0.16)',
  gold: '#E2C27A',
  goldSoft: 'rgba(226, 194, 122, 0.12)',
  accentRed: '#E58B8B',
  text: '#F5EFE1',
  textSecondary: '#C6CBDD',
  textMuted: '#8D97B5',
  textOnPrimary: '#0B1636',
  border: 'rgba(212, 180, 106, 0.30)',
  borderStrong: 'rgba(212, 180, 106, 0.50)',
  tabBarBg: 'rgba(9, 18, 44, 0.97)',
  success: '#5BC59D',
  shadowColor: '#000000',
  screenBg: 'transparent',
  headerBg: '#1A2C5C',
};

export const getTheme = (mode: ThemeMode): AppTheme =>
  mode === 'dark' ? DARK_THEME : LIGHT_THEME;
