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
  overlay: string;
  onPhoto: string;
}

const lightColors: Palette = {
  background: '#F2F6F1',
  surface: '#FFFFFF',
  text: '#142018',
  mutedText: '#5C6B62',
  border: '#E2E8E3',
  primary: '#1F7A34',
  primaryText: '#FFFFFF',
  primarySoft: '#E5F4E8',
  danger: '#C62828',
  dangerSoft: '#FDECEC',
  overlay: 'rgba(12, 22, 14, 0.5)',
  onPhoto: '#FFFFFF',
};

const darkColors: Palette = {
  background: '#0E1410',
  surface: '#18211B',
  text: '#F3F7F2',
  mutedText: '#9AAB9F',
  border: '#2A3830',
  primary: '#8ED4A8',
  primaryText: '#0E1410',
  primarySoft: '#1E3326',
  danger: '#F0A8A8',
  dangerSoft: '#3A2222',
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
  pill: 999,
} as const;

export const font = {
  body: 18,
  title: 24,
  hero: 30,
} as const;

/** Smallest tap target the app allows, in density-independent pixels. */
export const minTapSize = 56;
