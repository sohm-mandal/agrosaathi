import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';

interface BigButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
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

export function BigButton({ label, onPress, disabled = false, loading = false }: BigButtonProps) {
  const styles = useThemedStyles(makeStyles);
  const colors = useColors();
  const blocked = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        disabled && !loading && styles.disabled,
        pressed && !loading && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.primaryText} />
      ) : (
        <AppText variant="button" tone="primaryText">
          {label}
        </AppText>
      )}
    </Pressable>
  );
}
