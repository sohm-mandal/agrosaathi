import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { cardSurface, spacing, useThemedStyles, type Palette } from '../theme';

interface CardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    card: { ...cardSurface(colors), padding: spacing.lg, gap: spacing.md },
  });

export function Card({ children, style }: CardProps) {
  const styles = useThemedStyles(makeStyles);
  return <View style={[styles.card, style]}>{children}</View>;
}
