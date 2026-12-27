export type ThemeMode = 'system' | 'light' | 'dark';

export type ThemePalette = {
  isDark: boolean;
  bg: string;
  card: string;
  elevated: string;
  surface: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  primaryDark: string;
  primaryBg: string;
  heroBg: string;
  heroSurface: string;
  heroText: string;
  heroMuted: string;
  heroAccent: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  neutral: string;
  neutralBg: string;
  overlay: string;
  inputBg: string;
  webCanvas: string;
  // Playful kid-friendly accent pairs
  accentYellow: string;
  accentYellowBg: string;
  accentOrange: string;
  accentOrangeBg: string;
  accentOrangeBorder: string;
  accentViolet: string;
  accentVioletBg: string;
  accentVioletBorder: string;
  accentSky: string;
  accentSkyBg: string;
  accentPink: string;
  accentPinkBg: string;
};

export const lightPalette: ThemePalette = {
  isDark: false,
  bg: '#F2F6FF',
  card: '#FFFFFF',
  elevated: '#FFFFFF',
  surface: '#EBF1FF',
  border: '#DBE5FA',
  text: '#161B33',
  muted: '#5E688A',
  primary: '#4F46E5',
  primaryDark: '#1E1B4B',
  primaryBg: '#E0E7FF',
  heroBg: '#4F46E5',
  heroSurface: '#6366F1',
  heroText: '#FFFFFF',
  heroMuted: '#E0E7FF',
  heroAccent: '#FDE047',
  success: '#059669',
  successBg: '#D1FAE5',
  warning: '#D97706',
  warningBg: '#FEF3C7',
  danger: '#E11D48',
  dangerBg: '#FFE4E6',
  neutral: '#475569',
  neutralBg: '#E8EEFF',
  overlay: 'rgba(22, 27, 51, 0.52)',
  inputBg: '#F7F9FF',
  webCanvas: '#E3ECFF',
  accentYellow: '#CA8A04',
  accentYellowBg: '#FEF9C3',
  accentOrange: '#EA580C',
  accentOrangeBg: '#FFEDD5',
  accentOrangeBorder: '#FED7AA',
  accentViolet: '#7C3AED',
  accentVioletBg: '#F3E8FF',
  accentVioletBorder: '#DDD6FE',
  accentSky: '#0284C7',
  accentSkyBg: '#E0F2FE',
  accentPink: '#DB2777',
  accentPinkBg: '#FCE7F3',
};

export const darkPalette: ThemePalette = {
  isDark: true,
  bg: '#0D1120',
  card: '#171E36',
  elevated: '#1F2847',
  surface: '#20294A',
  border: '#2C375F',
  text: '#F4F7FF',
  muted: '#9FB0DC',
  primary: '#6366F1',
  primaryDark: '#EEF2FF',
  primaryBg: '#272E63',
  heroBg: '#252B68',
  heroSurface: '#3730A3',
  heroText: '#FFFFFF',
  heroMuted: '#C7D2FE',
  heroAccent: '#FDE047',
  success: '#34D399',
  successBg: '#064E3B',
  warning: '#FBBF24',
  warningBg: '#451A03',
  danger: '#FB7185',
  dangerBg: '#4C0519',
  neutral: '#CBD5E1',
  neutralBg: '#20294A',
  overlay: 'rgba(6, 9, 20, 0.78)',
  inputBg: '#12182B',
  webCanvas: '#070A14',
  accentYellow: '#FDE047',
  accentYellowBg: '#3B2F0B',
  accentOrange: '#FB923C',
  accentOrangeBg: '#431D09',
  accentOrangeBorder: '#7C2D12',
  accentViolet: '#C084FC',
  accentVioletBg: '#2E1065',
  accentVioletBorder: '#581C87',
  accentSky: '#38BDF8',
  accentSkyBg: '#0C4A6E',
  accentPink: '#F472B6',
  accentPinkBg: '#500724',
};

export const colors = lightPalette;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};
