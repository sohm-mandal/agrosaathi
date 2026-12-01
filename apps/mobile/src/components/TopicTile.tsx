import { Image, type ImageSourcePropType, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { minTapSize, radius, spacing } from '../theme';
import { AppText } from './AppText';

interface TopicTileProps {
  label: string;
  image: ImageSourcePropType;
  onPress: () => void;
}

const styles = StyleSheet.create({
  tile: { width: '47.5%', height: minTapSize * 2 + 36, borderRadius: radius.xl, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  caption: { flex: 1, justifyContent: 'flex-end', padding: spacing.md },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
});

/** Darkens only the lower part of the photo, so the label reads clearly and the picture stays bright. */
function BottomFade() {
  return (
    <Svg style={styles.fill} preserveAspectRatio="none" viewBox="0 0 1 1">
      <Defs>
        <LinearGradient id="topicFade" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0.35" stopColor="#000000" stopOpacity="0" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.72" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="1" height="1" fill="url(#topicFade)" />
    </Svg>
  );
}

export function TopicTile({ label, image, onPress }: TopicTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
    >
      <Image source={image} style={styles.fill} />
      <BottomFade />
      <View style={styles.caption}>
        <AppText variant="strong" tone="onPhoto">
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}
