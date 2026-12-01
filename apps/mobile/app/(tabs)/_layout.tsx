import { Tabs, router, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSessionCheck } from '../../src/api/auth';
import { useProfile } from '../../src/api/profile';
import { useIsLoggedIn } from '../../src/state/auth';
import { Icon, type IconName } from '../../src/components/Icon';
import { typefaceFor } from '../../src/fonts';
import { useLanguage, useT } from '../../src/i18n/useT';
import { useReminderSync } from '../../src/reminders/useReminderSync';
import { radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

const TAB_ICON_SIZE = 26;
const TAB_ICON_HEIGHT = 34;
const ASK_BUTTON_SIZE = 48;

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    pill: {
      width: 60,
      height: TAB_ICON_HEIGHT,
      borderRadius: radius.pill,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
    },
    pillActive: { backgroundColor: colors.primarySoft },
    ask: {
      width: ASK_BUTTON_SIZE,
      height: ASK_BUTTON_SIZE,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      shadowColor: colors.shadow,
      shadowOpacity: 0.2,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
      elevation: 4,
    },
  });

export default function TabsLayout() {
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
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

  const tabIcon =
    (name: IconName) =>
    ({ focused }: { focused: boolean }) => (
      <View style={[styles.pill, focused && styles.pillActive]}>
        <Icon name={name} size={TAB_ICON_SIZE} color={focused ? colors.primary : colors.mutedText} />
      </View>
    );

  const askIcon = () => (
    <View style={styles.ask}>
      <Icon name="mic" size={TAB_ICON_SIZE + 2} color={colors.primaryText} />
    </View>
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarStyle: {
          height: 84,
          marginHorizontal: spacing.md,
          marginBottom: Math.max(insets.bottom, spacing.sm),
          paddingTop: spacing.sm,
          paddingBottom: spacing.sm,
          borderRadius: radius.xl,
          borderTopWidth: 0,
          backgroundColor: colors.surface,
          shadowColor: colors.shadow,
          shadowOpacity: 0.12,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 10,
        },
        tabBarIconStyle: { width: 60, height: TAB_ICON_HEIGHT },
        tabBarLabelStyle: { fontFamily: face.semibold, fontSize: 13, marginTop: 4 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="home" options={{ title: t('tabHome'), tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="explore" options={{ title: t('tabExplore'), tabBarIcon: tabIcon('search') }} />
      <Tabs.Screen
        name="ask"
        options={{
          title: t('tabAsk'),
          tabBarIcon: askIcon,
          // The taller round button rises above the row so its label lines up with the others.
          tabBarIconStyle: {
            width: ASK_BUTTON_SIZE,
            height: ASK_BUTTON_SIZE,
            marginTop: TAB_ICON_HEIGHT - ASK_BUTTON_SIZE,
          },
        }}
      />
      <Tabs.Screen name="me" options={{ title: t('tabMe'), tabBarIcon: tabIcon('person') }} />
    </Tabs>
  );
}
