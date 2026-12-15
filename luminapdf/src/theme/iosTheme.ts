import { ReadingTheme } from '../types/pdf';

export interface IOSThemeColors {
  isDark: boolean;
  background: string;
  secondaryBackground: string;
  elevatedSurface: string;
  card: string;
  groupedBg: string;
  glassBg: string;
  glassBorder: string;
  text: string;
  secondaryText: string;
  tertiaryText: string;
  separator: string;
  tint: string;
  tintSoft: string;
  danger: string;
  warning: string;
  success: string;
  indigo: string;
  searchBg: string;
  blurTint: 'light' | 'dark';
  statusBarStyle: 'light' | 'dark';
}

export const LIGHT_THEME: IOSThemeColors = {
  isDark: false,
  background: '#FFFFFF',
  secondaryBackground: '#F7F7F8',
  elevatedSurface: '#FFFFFF',
  card: '#FFFFFF',
  groupedBg: '#F5F5F7',
  glassBg: '#FFFFFF',
  glassBorder: '#E5E5EA',
  text: '#111111',
  secondaryText: '#66666B',
  tertiaryText: '#8E8E93',
  separator: '#E5E5EA',
  tint: '#007AFF',
  tintSoft: '#EEF5FF',
  danger: '#D93025',
  warning: '#D97706',
  success: '#1E8E3E',
  indigo: '#5856D6',
  searchBg: '#F2F2F4',
  blurTint: 'light',
  statusBarStyle: 'dark',
};

export const DARK_THEME: IOSThemeColors = {
  isDark: true,
  background: '#0F0F11',
  secondaryBackground: '#18181B',
  elevatedSurface: '#1C1C1F',
  card: '#18181B',
  groupedBg: '#0F0F11',
  glassBg: '#161618',
  glassBorder: '#2A2A2E',
  text: '#F5F5F7',
  secondaryText: '#A1A1AA',
  tertiaryText: '#71717A',
  separator: '#27272A',
  tint: '#0A84FF',
  tintSoft: 'rgba(10, 132, 255, 0.16)',
  danger: '#FF453A',
  warning: '#FF9F0A',
  success: '#30D158',
  indigo: '#5E5CE6',
  searchBg: '#222226',
  blurTint: 'dark',
  statusBarStyle: 'light',
};

export const READING_THEME_META: Record<
  ReadingTheme,
  {
    label: string;
    shortLabel: string;
    bg: string;
    paperPreview: string;
    textPreview: string;
    isDarkChrome: boolean;
  }
> = {
  day: {
    label: 'Açık',
    shortLabel: 'Açık',
    bg: '#EFEFF4',
    paperPreview: '#FFFFFF',
    textPreview: '#111111',
    isDarkChrome: false,
  },
  sepia: {
    label: 'Sepya',
    shortLabel: 'Sepya',
    bg: '#EDE4D3',
    paperPreview: '#F8F1E3',
    textPreview: '#433422',
    isDarkChrome: false,
  },
  night: {
    label: 'Koyu',
    shortLabel: 'Koyu',
    bg: '#111113',
    paperPreview: '#1B1B1E',
    textPreview: '#EBEBF0',
    isDarkChrome: true,
  },
  contrast: {
    label: 'Kontrast',
    shortLabel: 'Kontrast',
    bg: '#E2E2E7',
    paperPreview: '#FFFFFF',
    textPreview: '#000000',
    isDarkChrome: false,
  },
};

export const COVER_PALETTES: Array<{ bg: string; accent: string }> = [
  { bg: '#2C2C2E', accent: '#48484A' },
  { bg: '#007AFF', accent: '#007AFF' },
  { bg: '#3A3A3C', accent: '#636366' },
  { bg: '#5856D6', accent: '#5856D6' },
];

export const FOLDER_COLORS = [
  '#007AFF',
  '#5856D6',
  '#FF3B30',
  '#FF9500',
  '#34C759',
  '#636366',
];

export const FOLDER_ICONS = [
  'folder-outline',
  'briefcase-outline',
  'school-outline',
  'book-outline',
  'document-text-outline',
  'star-outline',
];

export const PEN_COLORS = [
  '#D93025',
  '#007AFF',
  '#111111',
  '#1E8E3E',
  '#D97706',
  '#6D28D9',
];

export const HIGHLIGHTER_COLORS = [
  '#FFE066',
  '#8CE99A',
  '#FFA8D5',
  '#74C0FC',
  '#FFC078',
];

export const NOTE_COLORS = [
  '#FFF3A1',
  '#C8F2D6',
  '#FFE0C2',
  '#FFD0CE',
  '#D2E8FF',
];
