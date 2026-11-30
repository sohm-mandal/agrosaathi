import { useCallback } from 'react';

import { usePrefs } from '../state/prefs';
import { DEFAULT_LANGUAGE, type LanguageCode } from './languages';
import { STRINGS, type StringKey } from './strings';

export function useLanguage(): LanguageCode {
  return usePrefs((state) => state.language) ?? DEFAULT_LANGUAGE;
}

export function useT(): (key: StringKey) => string {
  const language = useLanguage();
  return useCallback((key: StringKey) => STRINGS[language][key], [language]);
}
