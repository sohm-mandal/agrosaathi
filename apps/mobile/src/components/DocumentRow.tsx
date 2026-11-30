import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import type { DocumentSummary } from '../api/queries';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { SpeakButton } from './SpeakButton';

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    row: {
      minHeight: minTapSize + 20,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressed: { opacity: 0.8 },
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
      <Icon name="document" size={28} color={colors.primary} />
      <AppText variant="strong" style={styles.title}>
        {document.title}
      </AppText>
      <SpeakButton text={document.title} />
    </Pressable>
  );
}
