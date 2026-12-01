import { Pressable, StyleSheet } from 'react-native';

import { useT } from '../i18n/useT';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    button: {
      minHeight: minTapSize,
      alignSelf: 'flex-start' as const,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.xs,
      paddingLeft: spacing.sm,
      paddingRight: spacing.lg,
      borderRadius: radius.pill,
      backgroundColor: colors.primarySoft,
    },
    pressed: { opacity: 0.8 },
  });

export function BackButton({ onPress }: { onPress: () => void }) {
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('back')}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name="back" size={28} color={colors.primary} />
      <AppText variant="strong" tone="primary">
        {t('back')}
      </AppText>
    </Pressable>
  );
}
