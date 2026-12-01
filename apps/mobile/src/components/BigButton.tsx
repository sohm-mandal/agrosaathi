import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

interface BigButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  /** Secondary buttons are a soft tint, so a screen has only one solid main action. */
  kind?: 'primary' | 'secondary';
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    button: {
      minHeight: minTapSize + 8,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      shadowColor: colors.shadow,
      shadowOpacity: 0.15,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
      elevation: 2,
    },
    secondary: { backgroundColor: colors.primarySoft, elevation: 0, shadowOpacity: 0 },
    disabled: { backgroundColor: colors.border, elevation: 0, shadowOpacity: 0 },
    pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  });

export function BigButton({ label, onPress, disabled = false, loading = false, icon, kind = 'primary' }: BigButtonProps) {
  const styles = useThemedStyles(makeStyles);
  const colors = useColors();
  const blocked = disabled || loading;
  const secondary = kind === 'secondary';
  const contentColor = secondary ? colors.primary : colors.primaryText;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        disabled && !loading && styles.disabled,
        pressed && !loading && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={contentColor} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={24} color={contentColor} /> : null}
          <AppText variant="button" tone={secondary ? 'primary' : 'primaryText'}>
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}
