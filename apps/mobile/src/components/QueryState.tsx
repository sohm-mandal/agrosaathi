import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useT } from '../i18n/useT';
import { cardSurface, minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
interface QueryStateProps {
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  emptyText: string;
  onRetry: () => void;
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    box: {
      ...cardSurface(colors),
      padding: spacing.lg,
      gap: spacing.md,
      alignItems: 'center' as const,
    },
    row: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.md },
    errorBox: { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
    copy: { flex: 1 },
    retry: {
      minHeight: minTapSize,
      alignSelf: 'stretch' as const,
      borderRadius: radius.pill,
      backgroundColor: colors.danger,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
  });

/** Renders loading, error, and empty states; returns null when there is data to show. */
export function QueryState({ isLoading, isError, isEmpty, emptyText, onRetry }: QueryStateProps) {
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);

  if (isLoading) {
    return (
      <View style={styles.box}>
        <ActivityIndicator size="large" color={colors.primary} />
        <AppText variant="body" tone="muted">
          {t('loading')}
        </AppText>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.box, styles.errorBox]}>
        <View style={styles.row}>
          <AppText variant="strong" tone="danger" style={styles.copy}>
            {t('loadError')}
          </AppText>
        </View>
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.retry}>
          <AppText variant="strong" tone="primaryText">
            {t('retry')}
          </AppText>
        </Pressable>
      </View>
    );
  }

  if (isEmpty) {
    return (
      <View style={[styles.box, styles.row]}>
        <AppText variant="body" style={styles.copy}>
          {emptyText}
        </AppText>
      </View>
    );
  }

  return null;
}
