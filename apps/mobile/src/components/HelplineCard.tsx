import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { useHelplines, useProfile } from '../api/profile';
import { useLanguage, useT } from '../i18n/useT';
import { cardSurface, minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
import { Heading } from './Heading';
import { Icon } from './Icon';

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    card: { gap: spacing.md },
    row: {
      ...cardSurface(colors),
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      padding: spacing.md,
    },
    text: { flex: 1 },
    call: {
      minHeight: minTapSize,
      flexDirection: 'row' as const,
      gap: spacing.xs,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  });

/** Keeps only digits and a leading plus, so the phone dialer receives a clean number. */
export function dialableNumber(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

/** One-tap calling for the Kisan helpline and the farmer's regional lines. Hidden when none are known. */
export function HelplineCard() {
  const language = useLanguage();
  const t = useT();
  const styles = useThemedStyles(makeStyles);
  const colors = useColors();
  const profile = useProfile();
  const helplines = useHelplines(language, profile.data?.regionCode ?? null);

  if (!helplines.data || helplines.data.length === 0) {
    return null;
  }

  return (
    <View style={styles.card}>
      <Heading text={t('helpline')} size="section" />
      {helplines.data.map((helpline) => (
        <View key={helpline.id} style={styles.row}>
          <View style={styles.text}>
            <AppText variant="strong">{helpline.name ?? helpline.phone}</AppText>
            {helpline.name ? (
              <AppText variant="caption" tone="muted">
                {helpline.phone}
              </AppText>
            ) : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t('call')}: ${helpline.name ?? helpline.phone}`}
            onPress={() => {
              Linking.openURL(`tel:${dialableNumber(helpline.phone)}`).catch(() => undefined);
            }}
            style={({ pressed }) => [styles.call, pressed && styles.pressed]}
          >
            <Icon name="phone" size={20} color={colors.primaryText} />
            <AppText variant="strong" tone="primaryText">
              {t('call')}
            </AppText>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
