import { Tabs, router, useSegments } from 'expo-router';
import { useEffect } from 'react';
import type { ColorValue } from 'react-native';

import { useSessionCheck } from '../../src/api/auth';
import { useProfile } from '../../src/api/profile';
import { useIsLoggedIn } from '../../src/state/auth';
import { Icon, type IconName } from '../../src/components/Icon';
import { typefaceFor } from '../../src/fonts';
import { useLanguage, useT } from '../../src/i18n/useT';
import { useReminderSync } from '../../src/reminders/useReminderSync';
import { useColors } from '../../src/theme';

const tabIcon =
  (name: IconName, size = 28) =>
  ({ color }: { color: ColorValue }) => <Icon name={name} size={size} color={color} />;

export default function TabsLayout() {
  const t = useT();
  const colors = useColors();
  const face = typefaceFor(useLanguage());
  useSessionCheck();
  useReminderSync();
  const segments = useSegments();
  const loggedIn = useIsLoggedIn();
  const profile = useProfile();
  // A farmer who has entered the code but not their details is brought back to those questions.
  useEffect(() => {
    const onATab = segments[0] === '(tabs)';
    if (onATab && loggedIn && profile.isSuccess && profile.data.detailsCompleted !== true) {
      router.replace('/setup');
    }
  }, [segments, loggedIn, profile.isSuccess, profile.data]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarStyle: {
          height: 76,
          paddingTop: 6,
          paddingBottom: 10,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontFamily: face.semibold, fontSize: 13, marginTop: 2 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="home" options={{ title: t('tabHome'), tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="explore" options={{ title: t('tabExplore'), tabBarIcon: tabIcon('search') }} />
      <Tabs.Screen name="ask" options={{ title: t('tabAsk'), tabBarIcon: tabIcon('mic', 34) }} />
      <Tabs.Screen name="me" options={{ title: t('tabMe'), tabBarIcon: tabIcon('person') }} />
    </Tabs>
  );
}
