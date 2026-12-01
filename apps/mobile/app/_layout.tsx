import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';

import { useAppFonts } from '../src/fonts';
import { usePrefs } from '../src/state/prefs';
import { useColors } from '../src/theme';

export default function RootLayout() {
  const fontsReady = useAppFonts();
  const colors = useColors();
  const darkMode = usePrefs((state) => state.darkMode);
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 5 * 60 * 1000 } } }),
  );
  // The space around the floating tab bar shows the navigator background, so it must match the app.
  const navigationTheme = useMemo<Theme>(() => {
    const base = darkMode ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [darkMode, colors]);

  if (!fontsReady) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={darkMode ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
