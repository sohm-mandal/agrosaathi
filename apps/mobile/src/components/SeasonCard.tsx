import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCalendar } from '../api/calendar';
import { useProfile, useRegions } from '../api/profile';
import { useCrops } from '../api/queries';
import { isMonthInWindow, monthOf, startsAfter } from '../calendar/months';
import { useLanguage, useT } from '../i18n/useT';
import { useIsLoggedIn } from '../state/auth';
import { usePrefs } from '../state/prefs';
import { radius, spacing, useThemedStyles, type Palette } from '../theme';
import { AppText } from './AppText';
import { BigButton } from './BigButton';
import { Heading } from './Heading';
import { SpeakButton } from './SpeakButton';
import { TaskRow } from './TaskRow';

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    section: { gap: spacing.md },
    prompt: {
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    promptRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    promptText: { flex: 1 },
  });

interface PromptProps {
  text: string;
  actionLabel: string;
  onPress: () => void;
}

function Prompt({ text, actionLabel, onPress }: PromptProps) {
  const styles = useThemedStyles(makeStyles);

  return (
    <View style={styles.prompt}>
      <View style={styles.promptRow}>
        <AppText variant="body" style={styles.promptText}>
          {text}
        </AppText>
        <SpeakButton text={text} />
      </View>
      <BigButton label={actionLabel} onPress={onPress} />
    </View>
  );
}

/**
 * Home card for what to do this season: tasks under way now and tasks starting next month.
 * Stays hidden until the app has regions to offer, so it never nags about something that cannot be set.
 */
export function SeasonCard() {
  const language = useLanguage();
  const t = useT();
  const styles = useThemedStyles(makeStyles);
  const loggedIn = useIsLoggedIn();
  const cropIds = usePrefs((state) => state.cropIds);
  const regions = useRegions();
  const profile = useProfile();
  const crops = useCrops(language);
  const regionCode = profile.data?.regionCode ?? null;
  const calendar = useCalendar(regionCode, cropIds);

  if (!regions.data || regions.data.length === 0) {
    return null;
  }
  if (!loggedIn) {
    return <Prompt text={t('loginForSeason')} actionLabel={t('logIn')} onPress={() => router.push('/login')} />;
  }
  if (profile.isSuccess && regionCode === null) {
    return <Prompt text={t('setupFarm')} actionLabel={t('chooseState')} onPress={() => router.push('/profile')} />;
  }
  const tasks = calendar.data;
  const cropList = crops.data;
  if (!tasks || !cropList) {
    return null;
  }

  const month = monthOf(new Date());
  const now = tasks.filter((task) => isMonthInWindow(task, month));
  const next = tasks.filter((task) => startsAfter(task, month));
  if (now.length === 0 && next.length === 0) {
    return (
      <View style={styles.section}>
        <Heading text={t('thisSeason')} size="section" />
        <AppText variant="body">{t('noCalendar')}</AppText>
        <BigButton label={t('openCalendar')} onPress={() => router.push('/calendar')} />
      </View>
    );
  }

  const cropName = (cropId: string) => cropList.find((crop) => crop.id === cropId)?.name ?? '';

  return (
    <View style={styles.section}>
      <Heading text={t('thisSeason')} size="section" />
      {now.map((task) => (
        <TaskRow key={`${task.cropId}-${task.taskType}-now`} task={task} cropName={cropName(task.cropId)} active />
      ))}
      {next.length > 0 ? (
        <AppText variant="caption" tone="muted">
          {t('nextMonth')}
        </AppText>
      ) : null}
      {next.map((task) => (
        <TaskRow key={`${task.cropId}-${task.taskType}-next`} task={task} cropName={cropName(task.cropId)} />
      ))}
      <BigButton label={t('openCalendar')} onPress={() => router.push('/calendar')} />
    </View>
  );
}
