import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '../src/api/client';
import { useProfile, useRegions, useSaveProfile } from '../src/api/profile';
import { AppText } from '../src/components/AppText';
import { BigButton } from '../src/components/BigButton';
import { Heading } from '../src/components/Heading';
import { Icon } from '../src/components/Icon';
import { QueryState } from '../src/components/QueryState';
import { TextField } from '../src/components/TextField';
import type { StringKey } from '../src/i18n/strings';
import { useT } from '../src/i18n/useT';
import { displayDateOfBirth, formatDobInput, parseDateOfBirth } from '../src/profile/dob';
import { parseLandAcres } from '../src/profile/land';
import { parsePersonName } from '../src/profile/name';
import { useIsLoggedIn } from '../src/state/auth';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../src/theme';

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    content: { padding: spacing.lg, gap: spacing.md },
    back: { minHeight: minTapSize, justifyContent: 'center' as const, alignSelf: 'flex-start' as const },
    option: {
      minHeight: minTapSize,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    optionSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
    error: { padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.dangerSoft },
    pressed: { opacity: 0.7 },
  });

export default function ProfileScreen() {
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const loggedIn = useIsLoggedIn();
  const setup = useLocalSearchParams<{ setup?: string }>().setup === '1';
  const regions = useRegions();
  const profile = useProfile();
  const saveProfile = useSaveProfile();

  const [loaded, setLoaded] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [regionCode, setRegionCode] = useState<string | null>(null);
  const [district, setDistrict] = useState('');
  const [land, setLand] = useState('');
  const [errorKey, setErrorKey] = useState<StringKey | null>(null);

  useEffect(() => {
    if (setup && profile.isSuccess && !profile.isFetching && !profile.data?.firstName) {
      router.replace('/setup');
    }
  }, [setup, profile.isSuccess, profile.isFetching, profile.data?.firstName]);

  useEffect(() => {
    if (loaded || !profile.data) return;
    setFirstName(profile.data.firstName ?? '');
    setLastName(profile.data.lastName ?? '');
    setDob(displayDateOfBirth(profile.data.dateOfBirth));
    setRegionCode(profile.data.regionCode);
    setDistrict(profile.data.district ?? '');
    setLand(profile.data.landAcres === null || profile.data.landAcres === undefined ? '' : String(profile.data.landAcres));
    setLoaded(true);
  }, [loaded, profile.data]);

  if (!loggedIn) {
    return <Redirect href="/login" />;
  }

  const submit = () => {
    const acres = parseLandAcres(land);
    const given = parsePersonName(setup ? (profile.data?.firstName ?? '') : firstName, true);
    const family = parsePersonName(setup ? (profile.data?.lastName ?? '') : lastName, false);
    const born = parseDateOfBirth(setup ? displayDateOfBirth(profile.data?.dateOfBirth) : dob);
    if (!given.valid || !family.valid) {
      setErrorKey('errInvalidName');
      return;
    }
    if (!born.valid) {
      setErrorKey('errInvalidDob');
      return;
    }
    if (!acres.valid) {
      setErrorKey('errInvalidLand');
      return;
    }
    if (setup && regions.data && regions.data.length > 0 && regionCode === null) {
      setErrorKey('errChooseState');
      return;
    }
    setErrorKey(null);
    saveProfile.mutate(
      {
        firstName: given.value,
        lastName: family.value,
        dateOfBirth: born.value,
        regionCode,
        district: district.trim() === '' ? null : district.trim(),
        landAcres: acres.value,
        detailsCompleted: setup || profile.data?.detailsCompleted === true,
      },
      {
        onSuccess: () => (setup ? router.replace('/home') : router.canGoBack() ? router.back() : router.replace('/home')),
        onError: (error) =>
          setErrorKey(
            error instanceof ApiError && error.code === 'invalid_date'
              ? 'errInvalidDob'
              : error instanceof ApiError && error.code === 'invalid_request'
                ? 'errInvalidLand'
                : 'loadError',
          ),
      },
    );
  };

  const leave = () => {
    if (setup) {
      router.replace({ pathname: '/setup', params: { edit: '1' } });
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/home');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          onPress={leave}
          style={styles.back}
        >
          <AppText variant="strong" tone="primary">
            {t('back')}
          </AppText>
        </Pressable>
        <Heading text={setup ? t('yourFarmNext') : t('myFarm')} />

        {setup ? null : (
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
          </>
        )}

        <QueryState
          isLoading={profile.isLoading}
          isError={profile.isError}
          isEmpty={false}
          emptyText=""
          onRetry={() => void profile.refetch()}
        />

        {regions.data && regions.data.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <Heading text={t('region')} size="section" />
            {regions.data.map((region) => {
              const selected = region.code === regionCode;
              return (
                <Pressable
                  key={region.code}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setRegionCode(selected ? null : region.code)}
                  style={({ pressed }) => [styles.option, selected && styles.optionSelected, pressed && styles.pressed]}
                >
                  <AppText variant="strong">{region.name}</AppText>
                  {selected ? <Icon name="check" size={26} color={colors.primary} /> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <Heading text={t('district')} size="section" />
        <TextField
          accessibilityLabel={t('district')}
          value={district}
          onChangeText={setDistrict}
          maxLength={64}
          placeholder={t('district')}
        />

        <Heading text={t('landAcres')} size="section" />
        <TextField
          accessibilityLabel={t('landAcres')}
          value={land}
          onChangeText={setLand}
          keyboardType="decimal-pad"
          maxLength={8}
          placeholder="2.5"
        />

        {errorKey ? (
          <View style={styles.error} accessibilityLiveRegion="polite">
            <AppText variant="body" tone="danger">
              {t(errorKey)}
            </AppText>
          </View>
        ) : null}

        <BigButton label={setup ? t('done') : t('save')} onPress={submit} loading={saveProfile.isPending} disabled={!loaded} />
      </ScrollView>
    </SafeAreaView>
  );
}
