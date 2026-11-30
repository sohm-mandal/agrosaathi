import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { Heading } from '../../src/components/Heading';
import { Icon } from '../../src/components/Icon';
import { SpeakButton } from '../../src/components/SpeakButton';
import { useT } from '../../src/i18n/useT';
import { useIsLoggedIn } from '../../src/state/auth';
import { radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

export default function AskScreen() {
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const loggedIn = useIsLoggedIn();
  const notice = loggedIn ? t('askComingSoon') : t('askNeedsLogin');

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
        {loggedIn ? null : <BigButton label={t('logIn')} onPress={() => router.push('/login')} />}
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
