import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLogout } from '../../src/api/auth';
import { useCrops } from '../../src/api/queries';
import { AppText } from '../../src/components/AppText';
import { BigButton } from '../../src/components/BigButton';
import { Heading } from '../../src/components/Heading';
import { Icon } from '../../src/components/Icon';
import { findLanguage } from '../../src/i18n/languages';
import { useLanguage, useT } from '../../src/i18n/useT';
import { useAuth } from '../../src/state/auth';
import { usePrefs } from '../../src/state/prefs';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../../src/theme';

interface SettingRowProps {
  label: string;
  value: string;
  actionLabel: string;
  onPress: () => void;
}

function SettingRow({ label, value, actionLabel, onPress }: SettingRowProps) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}. ${actionLabel}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.rowText}>
        <AppText variant="caption" tone="muted">
          {label}
        </AppText>
        <AppText variant="strong">{value}</AppText>
      </View>
      <AppText variant="strong" tone="primary">
        {actionLabel}
      </AppText>
      <Icon name="chevron" size={28} color={colors.primary} />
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
            value={phone}
            actionLabel={t('logOut')}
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
      </ScrollView>
    </SafeAreaView>
  );
}
