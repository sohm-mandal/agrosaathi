import * as Speech from 'expo-speech';

import { findLanguage, type LanguageCode } from '../i18n/languages';

export function speak(text: string, language: LanguageCode): void {
  Speech.stop();
  Speech.speak(text, { language: findLanguage(language).speechLocale, rate: 0.9 });
}
