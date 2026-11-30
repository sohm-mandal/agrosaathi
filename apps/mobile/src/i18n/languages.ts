export type LanguageCode = 'hi' | 'pa' | 'mr' | 'en';

export interface AppLanguage {
  code: LanguageCode;
  nativeName: string;
  speechLocale: string;
}

/** Mirrors the rows seeded into core-api's supported_language table. */
export const LANGUAGES: readonly AppLanguage[] = [
  { code: 'en', nativeName: 'English', speechLocale: 'en-IN' },
  { code: 'hi', nativeName: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN' },
  { code: 'mr', nativeName: 'मराठी', speechLocale: 'mr-IN' },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export function findLanguage(code: LanguageCode): AppLanguage {
  return LANGUAGES.find((language) => language.code === code) ?? LANGUAGES[0];
}
