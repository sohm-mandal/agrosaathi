import { router } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '../../src/components/AppText';
import { Icon, type IconName } from '../../src/components/Icon';
import { LANGUAGES } from '../../src/i18n/languages';
import { STRINGS } from '../../src/i18n/strings';
import { speak } from '../../src/speech/speak';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

const HERO_IMAGE = require('../../assets/photos/home-hero-wheat.jpg');

const HERO_HEIGHT = 340;
const FADE_HEIGHT = 190;
const FADE_STEPS = 19;

/** What the app does, shown as icon + word. The language is not chosen yet, so English and Hindi are shown. */
const HIGHLIGHTS: readonly { icon: IconName; en: string; hi: string }[] = [
  { icon: 'document', en: STRINGS.en.read, hi: STRINGS.hi.read },
  { icon: 'speaker', en: STRINGS.en.listen, hi: STRINGS.hi.listen },
  { icon: 'mic', en: STRINGS.en.tabAsk, hi: STRINGS.hi.tabAsk },
];

/** Converts #RRGGBB to an rgba() string so the photo can fade into the page background. */
function withAlpha(hex: string, alpha: number): string {
  const value = parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

export default function WelcomeScreen() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={HERO_IMAGE} style={styles.heroImage} />
          <View style={styles.fade} pointerEvents="none">
            {Array.from({ length: FADE_STEPS }, (_, step) => (
              <View
                key={step}
                style={{
                  height: FADE_HEIGHT / FADE_STEPS,
                  backgroundColor: withAlpha(colors.background, (step + 1) / FADE_STEPS),
                }}
              />
            ))}
          </View>
          <View style={styles.heroText}>
            <View style={styles.logo}>
              <Icon name="leaf" size={34} color={colors.primary} />
            </View>
            <AppText variant="hero" language="en" accessibilityRole="header" style={styles.appName}>
              {STRINGS.en.appName}
            </AppText>
            <View style={styles.otherNames}>
              {LANGUAGES.filter((language) => language.code !== 'en').map((language) => (
                <AppText key={language.code} variant="strong" tone="primary" language={language.code}>
                  {STRINGS[language.code].appName}
                </AppText>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.highlights}>
          {HIGHLIGHTS.map((item) => (
            <View key={item.icon} style={styles.highlight}>
              <Icon name={item.icon} size={26} color={colors.primary} />
              <AppText variant="strong" language="en">
                {item.en}
              </AppText>
              <AppText variant="caption" tone="muted" language="hi">
                {item.hi}
              </AppText>
            </View>
          ))}
        </View>

        <View style={styles.taglines}>
          {LANGUAGES.map((language) => {
            const text = STRINGS[language.code].tagline;
            return (
              <View key={language.code} style={styles.taglineRow}>
                <AppText variant="body" language={language.code} style={styles.taglineText}>
                  {text}
                </AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${STRINGS[language.code].listen}: ${language.nativeName}`}
                  onPress={() => speak(text, language.code)}
                  hitSlop={8}
                  style={({ pressed }) => [styles.speaker, pressed && styles.pressed]}
                >
                  <Icon name="speaker" size={26} color={colors.primary} />
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${STRINGS.en.getStarted}. ${STRINGS.hi.getStarted}`}
          onPress={() => router.push('/onboarding/language')}
          style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
        >
          <View style={styles.ctaText}>
            <AppText variant="button" tone="primaryText" language="en">
              {STRINGS.en.getStarted}
            </AppText>
            <AppText variant="caption" tone="primaryText" language="hi">
              {STRINGS.hi.getStarted}
            </AppText>
          </View>
          <Icon name="chevron" size={32} color={colors.primaryText} />
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    content: { paddingBottom: spacing.lg },
    hero: { height: HERO_HEIGHT, justifyContent: 'flex-end' },
    heroImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
    fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: FADE_HEIGHT },
    heroText: { paddingHorizontal: spacing.lg, gap: spacing.sm },
    logo: {
      width: 64,
      height: 64,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    appName: { fontSize: 40, lineHeight: 52 },
    otherNames: { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: spacing.md },
    highlights: { flexDirection: 'row' as const, gap: spacing.sm, paddingHorizontal: spacing.lg, marginTop: spacing.md },
    highlight: {
      flex: 1,
      alignItems: 'center' as const,
      gap: spacing.xs,
      paddingVertical: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    taglines: { gap: spacing.sm, paddingHorizontal: spacing.lg, marginTop: spacing.lg },
    taglineRow: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      paddingVertical: spacing.sm,
      paddingLeft: spacing.md,
      paddingRight: spacing.xs,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    taglineText: { flex: 1 },
    speaker: {
      width: minTapSize - 8,
      height: minTapSize - 8,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.sm },
    cta: {
      minHeight: 76,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.primary,
    },
    ctaText: { alignItems: 'flex-start' as const },
    pressed: { opacity: 0.8 },
  });
