import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { postJson } from '../../src/api/client';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { Heading } from '../../src/components/Heading';
import { Icon } from '../../src/components/Icon';
import { SpeakButton } from '../../src/components/SpeakButton';
import { TextField } from '../../src/components/TextField';
import { useLanguage, useT } from '../../src/i18n/useT';
import { useAuth, useIsLoggedIn } from '../../src/state/auth';
import { radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

export default function AskScreen() {
  const t = useT();
  const language = useLanguage();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const loggedIn = useIsLoggedIn();
  const token = useAuth((state) => state.token);
  const [question, setQuestion] = useState('');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const notice = loggedIn ? (sent ? t('askSent') : t('askComingSoon')) : t('askNeedsLogin');

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.content}>
        <Heading text={t('askTitle')} />
        <View style={styles.micCircle} accessibilityElementsHidden importantForAccessibility="no">
          <Icon name="mic" size={72} color={colors.mutedText} />
        </View>
        <View style={styles.notice}>
          <AppText variant="body" style={styles.noticeText}>
            {notice}
          </AppText>
          <SpeakButton text={notice} />
        </View>
        {loggedIn ? (
          <>
            <TextField
              value={question}
              onChangeText={setQuestion}
              placeholder={t('askPrompt')}
              accessibilityLabel={t('askPrompt')}
              multiline
              maxLength={500}
            />
            <BigButton
              label={t('askSend')}
              loading={sending}
              disabled={question.trim().length === 0}
              onPress={() => {
                setSending(true);
                void postJson('/api/v1/questions', { text: question.trim(), lang: language }, token)
                  .then(() => {
                    setQuestion('');
                    setSent(true);
                  })
                  .finally(() => setSending(false));
              }}
            />
          </>
        ) : (
          <BigButton label={t('logIn')} onPress={() => router.push('/login')} />
        )}
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, padding: spacing.lg, gap: spacing.xl, alignItems: 'stretch' },
  micCircle: {
    alignSelf: 'center',
    width: 160,
    height: 160,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noticeText: { flex: 1 },
  });
