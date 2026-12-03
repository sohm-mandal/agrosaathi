import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CODE_DIGITS, PHONE_DIGITS, useRequestOtp, useVerifyOtp } from '../src/api/auth';
import { ApiError } from '../src/api/client';
import { AppText } from '../src/components/AppText';
import { BigButton } from '../src/components/BigButton';
import { Heading } from '../src/components/Heading';
import { SpeakButton } from '../src/components/SpeakButton';
import { typefaceFor } from '../src/fonts';
import type { StringKey } from '../src/i18n/strings';
import { useLanguage, useT } from '../src/i18n/useT';
import { minTapSize, radius, spacing, useColors, useThemedStyles, type Palette } from '../src/theme';

type Step = 'phone' | 'code';

function errorKeyFor(error: unknown): StringKey {
  if (error instanceof ApiError) {
    if (error.code === 'invalid_phone') return 'errInvalidPhone';
    if (error.code === 'invalid_code') return 'errWrongCode';
    if (error.code === 'too_many_requests') return 'errTooMany';
  }
  return 'loadError';
}

function onlyDigits(value: string, maxLength: number): string {
  return value.replace(/\D/g, '').slice(0, maxLength);
}

function leaveLogin() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/home');
  }
}

interface LinkButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}

function LinkButton({ label, onPress, disabled = false, loading = false }: LinkButtonProps) {
  const styles = useThemedStyles(makeStyles);
  const colors = useColors();
  const blocked = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <AppText variant="strong" tone={disabled ? 'muted' : 'primary'}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

export default function LoginScreen() {
  const t = useT();
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const digitFont = typefaceFor('en').bold;
  const placeholderFont = typefaceFor(useLanguage()).medium;

  const [step, setStep] = useState<Step>('phone');
  const [digits, setDigits] = useState('');
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [errorKey, setErrorKey] = useState<StringKey | null>(null);
  const requestOtp = useRequestOtp();
  const verifyOtp = useVerifyOtp();

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const sendCode = () => {
    setErrorKey(null);
    requestOtp.mutate(digits, {
      onSuccess: (result) => {
        setCode('');
        setSecondsLeft(result.resendAfterSeconds);
        setStep('code');
      },
      onError: (error) => setErrorKey(errorKeyFor(error)),
    });
  };

  const verifyCode = () => {
    setErrorKey(null);
    verifyOtp.mutate(
      { digits, code },
      {
        onSuccess: () => router.replace('/setup'),
        onError: (error) => setErrorKey(errorKeyFor(error)),
      },
    );
  };

  const changeNumber = () => {
    setErrorKey(null);
    setStep('phone');
  };

  /** Typed digits use the number font; the placeholder uses the app language's font. */
  const inputStyleFor = (value: string) =>
    value ? [styles.input, styles.typed, { fontFamily: digitFont }] : [styles.input, { fontFamily: placeholderFont }];
  const busy = requestOtp.isPending || verifyOtp.isPending;
  const hint = step === 'phone' ? t('phoneHint') : `${t('codeSentTo')} +91 ${digits}`;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <LinkButton label={t('back')} onPress={leaveLogin} />
          <Heading text={step === 'phone' ? t('loginTitle') : t('enterCode')} />
          <View style={styles.hintRow}>
            <AppText variant="body" style={styles.hintText}>
              {hint}
            </AppText>
            <SpeakButton text={hint} />
          </View>

          {step === 'phone' ? (
            <View style={styles.phoneRow}>
              <View style={styles.prefix}>
                <AppText variant="strong">+91</AppText>
              </View>
              <TextInput
                accessibilityLabel={t('phoneNumber')}
                value={digits}
                onChangeText={(value) => setDigits(onlyDigits(value, PHONE_DIGITS))}
                keyboardType="number-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                maxLength={PHONE_DIGITS}
                placeholder={t('phoneNumber')}
                placeholderTextColor={colors.mutedText}
                selectionColor={colors.primary}
                style={[inputStyleFor(digits), styles.phoneInput]}
              />
            </View>
          ) : (
            <TextInput
              accessibilityLabel={t('enterCode')}
              value={code}
              onChangeText={(value) => setCode(onlyDigits(value, CODE_DIGITS))}
              keyboardType="number-pad"
              textContentType="oneTimeCode"
              autoComplete="one-time-code"
              maxLength={CODE_DIGITS}
              placeholder="••••••"
              placeholderTextColor={colors.mutedText}
              selectionColor={colors.primary}
              style={[inputStyleFor(code), styles.codeInput]}
            />
          )}

          {errorKey ? (
            <View style={styles.error} accessibilityLiveRegion="polite">
              <AppText variant="body" tone="danger" style={styles.errorText}>
                {t(errorKey)}
              </AppText>
              <SpeakButton text={t(errorKey)} />
            </View>
          ) : null}

          {step === 'phone' ? (
            <BigButton
              label={t('sendCode')}
              onPress={sendCode}
              loading={requestOtp.isPending}
              disabled={digits.length !== PHONE_DIGITS}
            />
          ) : (
            <>
              <BigButton
                label={t('verify')}
                onPress={verifyCode}
                loading={verifyOtp.isPending}
                disabled={code.length !== CODE_DIGITS}
              />
              <LinkButton
                label={secondsLeft > 0 ? `${t('resendIn')} ${secondsLeft}` : t('resendCode')}
                onPress={sendCode}
                loading={requestOtp.isPending}
                disabled={secondsLeft > 0}
              />
              <LinkButton label={t('changeNumber')} onPress={changeNumber} disabled={busy} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    safe: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    content: { padding: spacing.lg, gap: spacing.lg },
    link: { minHeight: minTapSize, justifyContent: 'center' as const, alignSelf: 'flex-start' as const },
    pressed: { opacity: 0.7 },
    hintRow: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: spacing.sm },
    hintText: { flex: 1 },
    phoneRow: { flexDirection: 'row' as const, gap: spacing.sm },
    prefix: {
      minHeight: minTapSize + 12,
      paddingHorizontal: spacing.md,
      justifyContent: 'center' as const,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    input: {
      minHeight: minTapSize + 12,
      paddingHorizontal: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      color: colors.text,
      fontSize: 20,
    },
    typed: { fontSize: 26, letterSpacing: 2 },
    phoneInput: { flex: 1 },
    codeInput: { textAlign: 'center' as const },
    error: {
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      gap: spacing.sm,
      padding: spacing.md,
      borderRadius: radius.lg,
      backgroundColor: colors.dangerSoft,
    },
    errorText: { flex: 1 },
  });
