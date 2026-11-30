import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { LanguageCode } from '../i18n/languages';

interface PrefsState {
  language: LanguageCode | null;
  cropIds: string[];
  darkMode: boolean;
  hasHydrated: boolean;
  setLanguage: (language: LanguageCode) => void;
  setCropIds: (cropIds: string[]) => void;
  setDarkMode: (darkMode: boolean) => void;
}

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      language: null,
      cropIds: [],
      darkMode: true,
      hasHydrated: false,
      setLanguage: (language) => set({ language }),
      setCropIds: (cropIds) => set({ cropIds }),
      setDarkMode: (darkMode) => set({ darkMode }),
    }),
    {
      name: 'agro-prefs',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ language, cropIds, darkMode }) => ({ language, cropIds, darkMode }),
      onRehydrateStorage: () => () => usePrefs.setState({ hasHydrated: true }),
    },
  ),
);
