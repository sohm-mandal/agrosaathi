import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLogout } from '../../src/api/auth';
import { useRecentProgress, useSavedGuides } from '../../src/api/guide';
import { useProfile } from '../../src/api/profile';
import { useCrops } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { DocumentRow } from '../../src/components/DocumentRow';
import { Heading } from '../../src/components/Heading';
import { Icon } from '../../src/components/Icon';
import { findLanguage } from '../../src/i18n/languages';
import { useLanguage, useT } from '../../src/i18n/useT';
import { ensureReminderPermission, remindersSupported } from '../../src/reminders/notifications';
import { useAuth } from '../../src/state/auth';
import { usePrefs } from '../../src/state/prefs';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

interface SettingRowProps {
  label: string;
  value: string;
  actionLabel: string;
  onPress: () => void;
  busy?: boolean;
}

function SettingRow({ label, value, actionLabel, onPress, busy = false }: SettingRowProps) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy }}
      accessibilityLabel={`${label}: ${value}. ${actionLabel}`}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.rowText}>
        <AppText variant="caption" tone="muted">
          {label}
        </AppText>
        <AppText variant="strong">{value}</AppText>
      </View>
      {busy ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          <AppText variant="strong" tone="primary">
            {actionLabel}
          </AppText>
          <Icon name="chevron" size={28} color={colors.primary} />
        </>
      )}
    </Pressable>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.md, gap: spacing.md },
    row: {
      minHeight: minTapSize + 24,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pressed: { opacity: 0.7 },
    rowText: { flex: 1, gap: spacing.xs },
    group: { gap: spacing.md },
  });

export default function MeScreen() {
  const language = useLanguage();
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const cropIds = usePrefs((state) => state.cropIds);
  const darkMode = usePrefs((state) => state.darkMode);
  const setDarkMode = usePrefs((state) => state.setDarkMode);
  const crops = useCrops(language);
  const phone = useAuth((state) => state.phone);
  const logout = useLogout();
  const profile = useProfile();
  const saved = useSavedGuides(language);
  const progress = useRecentProgress(language);
  const remindersOn = usePrefs((state) => state.remindersOn);
  const setRemindersOn = usePrefs((state) => state.setRemindersOn);
  const [remindersDenied, setRemindersDenied] = useState(false);

  const toggleReminders = async (enabled: boolean) => {
    if (!enabled) {
      setRemindersDenied(false);
      setRemindersOn(false);
      return;
    }
    const granted = await ensureReminderPermission();
    setRemindersDenied(!granted);
    setRemindersOn(granted);
  };

  const savedIds = new Set(saved.data?.map((document) => document.id));
  // A saved guide is already listed below, so only unsaved guides appear under Continue reading.
  const continueReading = (progress.data ?? []).filter((item) => !savedIds.has(item.id));

  const farmSummary = [
    profile.data?.district,
    profile.data?.landAcres != null ? `${t('landAcres')}: ${profile.data.landAcres}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const cropNames =
    crops.data
      ?.filter((crop) => cropIds.includes(crop.id))
      .map((crop) => crop.name)
      .join(', ') ?? '';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Heading text={t('tabMe')} />
        {phone ? (
          <SettingRow
            label={t('loggedInAs')}
            value={[profile.data?.firstName, profile.data?.lastName].filter(Boolean).join(' ') || phone}
            actionLabel={t('logOut')}
            busy={logout.isPending}
            onPress={() => logout.mutate()}
          />
        ) : (
          <BigButton label={t('logIn')} onPress={() => router.push('/login')} />
        )}
        <SettingRow
          label={t('language')}
          value={findLanguage(language).nativeName}
          actionLabel={t('change')}
          onPress={() => router.push({ pathname: '/onboarding/language', params: { edit: '1' } })}
        />
        {phone ? (
          <SettingRow
            label={t('myFarm')}
            value={farmSummary || t('notSet')}
            actionLabel={t('change')}
            onPress={() => router.push('/profile')}
          />
        ) : null}
        <SettingRow
          label={t('myCrops')}
          value={cropNames}
          actionLabel={t('change')}
          onPress={() => router.push({ pathname: '/onboarding/crops', params: { edit: '1' } })}
        />
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: darkMode }}
          accessibilityLabel={`${t('darkMode')}: ${darkMode ? t('on') : t('off')}`}
          onPress={() => setDarkMode(!darkMode)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <View style={styles.rowText}>
            <AppText variant="caption" tone="muted">
              {t('darkMode')}
            </AppText>
            <AppText variant="strong">{darkMode ? t('on') : t('off')}</AppText>
          </View>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.surface}
          />
        </Pressable>
        {phone && remindersSupported ? (
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: remindersOn }}
            accessibilityLabel={`${t('reminders')}: ${remindersOn ? t('on') : t('off')}`}
            onPress={() => void toggleReminders(!remindersOn)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={styles.rowText}>
              <AppText variant="caption" tone="muted">
                {t('reminders')}
              </AppText>
              <AppText variant="strong">{remindersOn ? t('on') : t('off')}</AppText>
              <AppText variant="caption" tone={remindersDenied ? 'danger' : 'muted'}>
                {remindersDenied ? t('remindersDenied') : t('remindersHint')}
              </AppText>
            </View>
            <Switch
              value={remindersOn}
              onValueChange={(value) => void toggleReminders(value)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.surface}
            />
          </Pressable>
        ) : null}

        {phone ? (
          <>
            {continueReading.length > 0 ? (
              <View style={styles.group}>
                <Heading text={t('continueReading')} size="section" />
                {continueReading.map((item) => (
                  <DocumentRow key={item.id} document={item} />
                ))}
              </View>
            ) : null}
            <View style={styles.group}>
              <Heading text={t('savedGuides')} size="section" />
              {saved.data?.length === 0 ? (
                <AppText variant="body" tone="muted">
                  {t('noSaved')}
                </AppText>
              ) : null}
              {saved.data?.map((document) => (
                <DocumentRow key={document.id} document={document} />
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
