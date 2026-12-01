import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { DocumentSummary } from '../api/queries';
import { cardSurface, minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      ...cardSurface(colors),
      minHeight: minTapSize + 24,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      paddingVertical: spacing.md,
      paddingLeft: spacing.md,
      paddingRight: spacing.sm,
    },
    pressed: { opacity: 0.85 },
    badge: {
      width: minTapSize - 4,
      height: minTapSize - 4,
      borderRadius: radius.lg,
      backgroundColor: colors.primarySoft,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    title: { flex: 1 },
  });

export function DocumentRow({ document }: { document: DocumentSummary }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={document.title}
      onPress={() => router.push({ pathname: '/guide/[id]', params: { id: document.id } })}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.badge}>
        <Icon name="document" size={28} color={colors.primary} />
      </View>
      <AppText variant="strong" style={styles.title}>
        {document.title}
      </AppText>
    </Pressable>
  );
}
