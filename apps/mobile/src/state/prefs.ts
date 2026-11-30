import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { LanguageCode } from '../i18n/languages';

interface PrefsState {
  language: LanguageCode | null;
  cropIds: string[];
  darkMode: boolean;
  remindersOn: boolean;
  hasHydrated: boolean;
  setLanguage: (language: LanguageCode) => void;
  /** Forgets the chosen language so the next open starts at the welcome page. */
  clearLanguage: () => void;
  setCropIds: (cropIds: string[]) => void;
  setDarkMode: (darkMode: boolean) => void;
  setRemindersOn: (remindersOn: boolean) => void;
}

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      language: null,
      cropIds: [],
      darkMode: true,
      remindersOn: false,
      hasHydrated: false,
      setLanguage: (language) => set({ language }),
      clearLanguage: () => set({ language: null }),
      setCropIds: (cropIds) => set({ cropIds }),
      setDarkMode: (darkMode) => set({ darkMode }),
      setRemindersOn: (remindersOn) => set({ remindersOn }),
    }),
    {
      name: 'agro-prefs',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ language, cropIds, darkMode, remindersOn }) => ({ language, cropIds, darkMode, remindersOn }),
      onRehydrateStorage: () => () => usePrefs.setState({ hasHydrated: true }),
    },
  ),
);
