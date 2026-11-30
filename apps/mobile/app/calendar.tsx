import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCalendar, type CropTask } from '../src/api/calendar';
import { useProfile, useRegions } from '../src/api/profile';
import { useCrops } from '../src/api/queries';
import { AppText } from '../src/components/AppText';
import { BigButton } from '../src/components/BigButton';
import { Heading } from '../src/components/Heading';
import { QueryState } from '../src/components/QueryState';
import { TaskRow } from '../src/components/TaskRow';
import { isMonthInWindow, monthOf } from '../src/calendar/months';
import { useLanguage, useT } from '../src/i18n/useT';
import { useIsLoggedIn } from '../src/state/auth';
import { usePrefs } from '../src/state/prefs';
import { minTapSize, spacing, useThemedStyles, type Palette } from '../src/theme';

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
    back: { minHeight: minTapSize, justifyContent: 'center' as const, alignSelf: 'flex-start' as const },
    group: { gap: spacing.sm },
  });

function leave() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/home');
  }
}

export default function CalendarScreen() {
  const language = useLanguage();
  const t = useT();
  const styles = useThemedStyles(makeStyles);
  const loggedIn = useIsLoggedIn();
  const cropIds = usePrefs((state) => state.cropIds);
  const crops = useCrops(language);
  const regions = useRegions();
  const profile = useProfile();
  const regionCode = profile.data?.regionCode ?? null;
  const calendar = useCalendar(regionCode, cropIds);

  const month = monthOf(new Date());
  const myCrops = crops.data?.filter((crop) => cropIds.includes(crop.id)) ?? [];
  const tasksOf = (cropId: string): CropTask[] => calendar.data?.filter((task) => task.cropId === cropId) ?? [];
  const hasTasks = myCrops.some((crop) => tasksOf(crop.id).length > 0);

  let body;
  if (!loggedIn) {
    body = <BigButton label={t('logIn')} onPress={() => router.push('/login')} />;
  } else if (profile.isSuccess && regionCode === null) {
    body = (
      <>
        <AppText variant="body">{t('setupFarm')}</AppText>
        {regions.data && regions.data.length > 0 ? (
          <BigButton label={t('chooseState')} onPress={() => router.push('/profile')} />
        ) : null}
      </>
    );
  } else {
    body = (
      <>
        <QueryState
          isLoading={profile.isLoading || calendar.isLoading || crops.isLoading}
          isError={profile.isError || calendar.isError || crops.isError}
          isEmpty={calendar.isSuccess && !hasTasks}
          emptyText={t('noCalendar')}
          onRetry={() => {
            void profile.refetch();
            void calendar.refetch();
            void crops.refetch();
          }}
        />
        {myCrops.map((crop) => {
          const tasks = tasksOf(crop.id);
          if (tasks.length === 0) return null;
          return (
            <View key={crop.id} style={styles.group}>
              <Heading text={crop.name} size="section" />
              {tasks.map((task) => (
                <TaskRow
                  key={`${task.taskType}-${task.startMonth}`}
                  task={task}
                  cropName={crop.name}
                  active={isMonthInWindow(task, month)}
                />
              ))}
            </View>
          );
        })}
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable accessibilityRole="button" onPress={leave} style={styles.back}>
          <AppText variant="strong" tone="primary">
            {t('back')}
          </AppText>
        </Pressable>
        <Heading text={t('calendarTitle')} />
        {body}
      </ScrollView>
    </SafeAreaView>
  );
}
