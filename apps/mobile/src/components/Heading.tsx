import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme';
import { AppText } from './AppText';
import { SpeakButton } from './SpeakButton';

interface HeadingProps {
  text: string;
  size?: 'title' | 'section';
}

export function Heading({ text, size = 'title' }: HeadingProps) {
  return (
    <View style={styles.row}>
      <AppText accessibilityRole="header" variant={size === 'section' ? 'section' : 'title'} style={styles.text}>
        {text}
      </AppText>
      <SpeakButton text={text} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
});
