import {
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_500Medium,
  NotoSansDevanagari_600SemiBold,
  NotoSansDevanagari_700Bold,
} from '@expo-google-fonts/noto-sans-devanagari';
import {
  NotoSansGurmukhi_400Regular,
  NotoSansGurmukhi_500Medium,
  NotoSansGurmukhi_600SemiBold,
  NotoSansGurmukhi_700Bold,
} from '@expo-google-fonts/noto-sans-gurmukhi';
import {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';

import type { LanguageCode } from './i18n/languages';

export const fontAssets = {
  Nunito_400Regular,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  NotoSansDevanagari_400Regular,
  NotoSansDevanagari_500Medium,
  NotoSansDevanagari_600SemiBold,
  NotoSansDevanagari_700Bold,
  NotoSansGurmukhi_400Regular,
  NotoSansGurmukhi_500Medium,
  NotoSansGurmukhi_600SemiBold,
  NotoSansGurmukhi_700Bold,
};

export function useAppFonts(): boolean {
  const [ready] = useFonts(fontAssets);
  return ready;
}

export type TypeWeight = 'regular' | 'medium' | 'semibold' | 'bold';

export interface Typeface {
  regular: string;
  medium: string;
  semibold: string;
  bold: string;
}

const latin: Typeface = {
  regular: 'Nunito_400Regular',
  medium: 'Nunito_500Medium',
  semibold: 'Nunito_600SemiBold',
  bold: 'Nunito_700Bold',
};

const devanagari: Typeface = {
  regular: 'NotoSansDevanagari_400Regular',
  medium: 'NotoSansDevanagari_500Medium',
  semibold: 'NotoSansDevanagari_600SemiBold',
  bold: 'NotoSansDevanagari_700Bold',
};

const gurmukhi: Typeface = {
  regular: 'NotoSansGurmukhi_400Regular',
  medium: 'NotoSansGurmukhi_500Medium',
  semibold: 'NotoSansGurmukhi_600SemiBold',
  bold: 'NotoSansGurmukhi_700Bold',
};

/** English uses Nunito. Hindi and Marathi use Noto Sans Devanagari. Punjabi uses Noto Sans Gurmukhi. */
export function typefaceFor(language: LanguageCode): Typeface {
  if (language === 'en') return latin;
  if (language === 'pa') return gurmukhi;
  return devanagari;
}
