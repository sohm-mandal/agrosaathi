import { Pressable, StyleSheet } from 'react-native';

import { minTapSize, radius, spacing, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';

interface BigButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    button: {
      minHeight: minTapSize + 12,
      borderRadius: radius.lg,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      paddingHorizontal: spacing.lg,
    },
    disabled: { backgroundColor: colors.border },
    pressed: { opacity: 0.85 },
  });

export function BigButton({ label, onPress, disabled = false }: BigButtonProps) {
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, disabled && styles.disabled, pressed && styles.pressed]}
    >
      <AppText variant="button" tone="primaryText">
        {label}
      </AppText>
    </Pressable>
  );
}
