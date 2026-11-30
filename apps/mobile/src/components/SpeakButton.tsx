import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useLanguage, useT } from '../i18n/useT';
import { speak, stopSpeaking, subscribeSpeech } from '../speech/speak';
import { minTapSize, radius, useColors } from '../theme';
import { Icon } from './Icon';

interface SpeakButtonProps {
  text: string;
  tone?: 'light' | 'dark';
}

/** How long the speaker icon stays before it becomes a stop cross. */
const STOP_DELAY_MS = 1000;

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
  const mine = useRef<number | null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [canStop, setCanStop] = useState(false);
  const playing = mine.current !== null && mine.current === activeId;

  useEffect(() => subscribeSpeech(setActiveId), []);

  useEffect(() => {
    if (!playing) {
      setCanStop(false);
      return;
    }
    setCanStop(false);
    const timer = setTimeout(() => setCanStop(true), STOP_DELAY_MS);
    return () => clearTimeout(timer);
  }, [playing, activeId]);

  const onPress = () => {
    if (canStop) {
      stopSpeaking();
      return;
    }
    mine.current = speak(text, language);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={canStop ? t('stopAudio') : `${t('listen')}: ${text}`}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        layout.button,
        { backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : colors.primarySoft },
        pressed && layout.pressed,
      ]}
    >
      <Icon name={canStop ? 'close' : 'speaker'} size={26} color={canStop ? colors.danger : colors.primary} />
    </Pressable>
  );
}
