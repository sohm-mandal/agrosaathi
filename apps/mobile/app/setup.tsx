import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile, useSaveProfile } from '../src/api/profile';
import { AppText } from '../src/components/AppText';
import { BigButton } from '../src/components/BigButton';
import { Heading } from '../src/components/Heading';
import { QueryState } from '../src/components/QueryState';
import { TextField } from '../src/components/TextField';
import type { StringKey } from '../src/i18n/strings';
import { useT } from '../src/i18n/useT';
import { displayDateOfBirth, formatDobInput, parseDateOfBirth } from '../src/profile/dob';
import { parsePersonName } from '../src/profile/name';
import { useIsLoggedIn } from '../src/state/auth';
import { radius, spacing, useThemedStyles, type Palette } from '../src/theme';

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
    error: { padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.dangerSoft },
  });

/** The questions that follow the login code: name and date of birth, then the farm. */
export default function SetupScreen() {
  const t = useT();
  const styles = useThemedStyles(makeStyles);
  const loggedIn = useIsLoggedIn();
  const editing = useLocalSearchParams<{ edit?: string }>().edit === '1';
  const profile = useProfile();
  const saveProfile = useSaveProfile();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [filled, setFilled] = useState(false);
  const [errorKey, setErrorKey] = useState<StringKey | null>(null);

  const saved = profile.data;
  const finished = saved?.detailsCompleted === true;
  const nameAlreadySaved = Boolean(saved?.firstName);

  useEffect(() => {
    if (!saved || filled) return;
    setFirstName(saved.firstName ?? '');
    setLastName(saved.lastName ?? '');
    setDob(displayDateOfBirth(saved.dateOfBirth));
    setFilled(true);
  }, [saved, filled]);

  useEffect(() => {
    if (!saved) return;
    if (finished) {
      router.replace('/home');
    } else if (nameAlreadySaved && !editing) {
      router.replace({ pathname: '/profile', params: { setup: '1' } });
    }
  }, [saved, finished, nameAlreadySaved, editing]);

  if (!loggedIn) {
    return <Redirect href="/login" />;
  }

  const submit = () => {
    const given = parsePersonName(firstName, true);
    const family = parsePersonName(lastName, false);
    const born = parseDateOfBirth(dob);
    if (!given.valid || !family.valid) {
      setErrorKey('errInvalidName');
      return;
    }
    if (!born.valid) {
      setErrorKey('errInvalidDob');
      return;
    }
    setErrorKey(null);
    saveProfile.mutate(
      {
        firstName: given.value,
        lastName: family.value,
        dateOfBirth: born.value,
        regionCode: saved?.regionCode ?? null,
        district: saved?.district ?? null,
        landAcres: saved?.landAcres ?? null,
        detailsCompleted: false,
      },
      { onSuccess: () => router.replace({ pathname: '/profile', params: { setup: '1' } }) },
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Heading text={t('aboutYou')} />
        <QueryState
          isLoading={profile.isLoading}
          isError={profile.isError}
          isEmpty={false}
          emptyText=""
          onRetry={() => void profile.refetch()}
        />
        {saved && !finished && (!nameAlreadySaved || editing) ? (
          <>
            <Heading text={t('firstName')} size="section" />
            <TextField
              accessibilityLabel={t('firstName')}
              value={firstName}
              onChangeText={setFirstName}
              maxLength={64}
              placeholder={t('firstName')}
            />
            <Heading text={t('lastName')} size="section" />
            <TextField
              accessibilityLabel={t('lastName')}
              value={lastName}
              onChangeText={setLastName}
              maxLength={64}
              placeholder={t('lastName')}
            />
            <Heading text={t('dateOfBirth')} size="section" />
            <TextField
              accessibilityLabel={t('dateOfBirth')}
              value={dob}
              onChangeText={(value) => setDob(formatDobInput(value))}
              keyboardType="number-pad"
              maxLength={10}
              placeholder="15/08/1990"
            />
            {errorKey ? (
              <AppText variant="body" tone="danger" style={styles.error}>
                {t(errorKey)}
              </AppText>
            ) : null}
            <BigButton label={t('next')} onPress={submit} loading={saveProfile.isPending} disabled={!filled} />
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
