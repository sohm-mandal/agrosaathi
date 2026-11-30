import { useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { getJson } from '../../src/api/client';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '../../src/components/AppText';
import { Icon } from '../../src/components/Icon';
import { LANGUAGES, type LanguageCode } from '../../src/i18n/languages';
import { STRINGS } from '../../src/i18n/strings';
import { speak } from '../../src/speech/speak';
import { usePrefs } from '../../src/state/prefs';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

export default function LanguageScreen() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const current = usePrefs((state) => state.language);
  const setLanguage = usePrefs((state) => state.setLanguage);
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const enabled = useQuery({
    queryKey: ['languages'],
    queryFn: () => getJson<{ code: string }[]>('/api/v1/languages'),
  });
  const shown = LANGUAGES.filter(
    (language) =>
      !enabled.data || enabled.data.some((row) => row.code === language.code) || language.code === current,
  );

  const choose = (code: LanguageCode) => {
    setLanguage(code);
    if (edit && router.canGoBack()) {
      router.back();
    } else {
      router.replace('/onboarding/crops');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText accessibilityRole="header" variant="hero" language="en">
          {STRINGS.en.chooseLanguage}
        </AppText>
        <AppText variant="body" tone="muted" language="hi" style={styles.subtitle}>
          {STRINGS.hi.chooseLanguage}
        </AppText>

        {shown.map((language) => {
          const isSelected = language.code === current;
          return (
            <View key={language.code} style={[styles.row, isSelected && styles.rowSelected]}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => choose(language.code)}
                style={styles.choice}
              >
                <AppText variant="name" language={language.code}>
                  {language.nativeName}
                </AppText>
                {isSelected && <Icon name="check" size={26} color={colors.primary} />}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${STRINGS[language.code].listen}: ${language.nativeName}`}
                onPress={() => speak(STRINGS[language.code].chooseLanguage, language.code)}
                style={styles.speaker}
              >
                <Icon name="speaker" size={26} color={colors.primary} />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.lg, gap: spacing.md },
    subtitle: { marginBottom: spacing.sm },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingLeft: spacing.lg,
      paddingRight: spacing.sm,
    },
    rowSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
    choice: {
      flex: 1,
      minHeight: minTapSize + 28,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingRight: spacing.md,
    },
    speaker: {
      width: minTapSize,
      height: minTapSize,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
