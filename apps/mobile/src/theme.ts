import { useMemo } from 'react';
import { StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import { usePrefs } from './state/prefs';

export interface Palette {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
  primary: string;
  primaryText: string;
  primarySoft: string;
  danger: string;
  dangerSoft: string;
  /** Wheat gold, for highlights that should stand apart from the green actions. */
  accent: string;
  accentSoft: string;
  /** Edge of a raised card; shadows barely show on dark surfaces, so dark mode relies on this. */
  cardBorder: string;
  shadow: string;
  overlay: string;
  onPhoto: string;
}

const lightColors: Palette = {
  background: '#F4F7F2',
  surface: '#FFFFFF',
  text: '#142018',
  mutedText: '#5C6B62',
  border: '#E2E8E3',
  primary: '#1F7A34',
  primaryText: '#FFFFFF',
  primarySoft: '#E3F3E6',
  danger: '#C62828',
  dangerSoft: '#FDECEC',
  accent: '#A86A12',
  accentSoft: '#FBF0DA',
  cardBorder: '#EBF0EA',
  shadow: '#1B3A24',
  overlay: 'rgba(12, 22, 14, 0.5)',
  onPhoto: '#FFFFFF',
};

const darkColors: Palette = {
  background: '#0E1410',
  surface: '#19231D',
  text: '#F3F7F2',
  mutedText: '#9AAB9F',
  border: '#2A3830',
  primary: '#8ED4A8',
  primaryText: '#0E1410',
  primarySoft: '#1E3326',
  danger: '#F0A8A8',
  dangerSoft: '#3A2222',
  accent: '#E8B95A',
  accentSoft: '#33291A',
  cardBorder: '#26332B',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.5)',
  onPhoto: '#FFFFFF',
};

export function useColors(): Palette {
  const darkMode = usePrefs((state) => state.darkMode);
  return darkMode ? darkColors : lightColors;
}

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

/** Rebuilds styles when the farmer switches between dark and light. */
export function useThemedStyles<T extends NamedStyles>(factory: (palette: Palette) => T): T {
  const palette = useColors();
  return useMemo(() => StyleSheet.create(factory(palette)), [factory, palette]);
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  md: 12,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

/** The look every raised card shares: rounded, a soft shadow, and a hairline edge. */
export function cardSurface(colors: Palette): ViewStyle {
  return {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  };
}

export const font = {
  body: 18,
  title: 24,
  hero: 30,
} as const;

/** Smallest tap target the app allows, in density-independent pixels. */
export const minTapSize = 56;
