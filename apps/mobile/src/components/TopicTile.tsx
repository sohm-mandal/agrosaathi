import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';

import { minTapSize, radius, spacing, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';

interface TopicTileProps {
  label: string;
  image: ImageSourcePropType;
  onPress: () => void;
}

const layout = StyleSheet.create({
  tile: { width: '47.5%', height: minTapSize * 2 + 28, borderRadius: radius.lg, overflow: 'hidden' },
  image: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  caption: { flex: 1, justifyContent: 'flex-end' },
});

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    label: {
      margin: spacing.md,
      alignSelf: 'flex-start' as const,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: radius.md,
      overflow: 'hidden' as const,
      backgroundColor: colors.overlay,
    },
  });

export function TopicTile({ label, image, onPress }: TopicTileProps) {
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={layout.tile}>
      <Image source={image} style={layout.image} />
      <View style={layout.caption}>
        <AppText variant="strong" tone="onPhoto" style={styles.label}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}
