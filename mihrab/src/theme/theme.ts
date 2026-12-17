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
};

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  bg: '#091411',
  surface: '#11221D',
  surfaceElevated: '#162C26',
  surfaceMuted: '#0E1C18',
  primary: '#2A9D7D',
  primaryDeep: '#0D3B2F',
  primarySoft: '#16382E',
  gold: '#DFB762',
  goldSoft: '#2A2516',
  accentRed: '#E07A7A',
  text: '#F3EEE3',
  textSecondary: '#B5C4BE',
  textMuted: '#7B9188',
  textOnPrimary: '#FFFFFF',
  border: '#1F3931',
  borderStrong: '#2D4E44',
  tabBarBg: 'rgba(13, 28, 24, 0.96)',
  success: '#34B383',
  shadowColor: '#000000',
};

export const getTheme = (mode: ThemeMode): AppTheme =>
  mode === 'dark' ? DARK_THEME : LIGHT_THEME;
