import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  /** E.164 number the user logged in with, for showing it offline. */
  phone: string | null;
  signIn: (token: string, phone: string) => void;
  signOut: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      phone: null,
      signIn: (token, phone) => set({ token, phone }),
      signOut: () => set({ token: null, phone: null }),
    }),
    {
      name: 'agro-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ token, phone }) => ({ token, phone }),
    },
  ),
);

export function useIsLoggedIn(): boolean {
  return useAuth((state) => state.token !== null);
}
