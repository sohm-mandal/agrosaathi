import { Pressable, StyleSheet } from 'react-native';

import { useLanguage, useT } from '../i18n/useT';
import { speak } from '../speech/speak';
import { minTapSize, radius, useColors } from '../theme';
import { Icon } from './Icon';

interface SpeakButtonProps {
  text: string;
  tone?: 'light' | 'dark';
}

const layout = StyleSheet.create({
  button: {
    width: minTapSize - 8,
    height: minTapSize - 8,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.6 },
});

export function SpeakButton({ text, tone = 'dark' }: SpeakButtonProps) {
  const language = useLanguage();
  const t = useT();
  const colors = useColors();
  const isLight = tone === 'light';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t('listen')}: ${text}`}
      onPress={() => speak(text, language)}
      hitSlop={8}
      style={({ pressed }) => [
        layout.button,
        { backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : colors.primarySoft },
        pressed && layout.pressed,
      ]}
    >
      <Icon name="speaker" size={26} color={colors.primary} />
    </Pressable>
  );
}
