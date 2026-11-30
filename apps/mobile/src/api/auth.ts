import { useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { useAuth } from '../state/auth';
import { usePrefs } from '../state/prefs';
import { ApiError, getJson, postJson } from './client';

/** Matches core-api's com.agro.auth.OtpRequestResponse. */
export interface OtpRequestResult {
  resendAfterSeconds: number;
}

/** Matches core-api's com.agro.auth.SessionResponse. */
interface SessionResult {
  token: string;
}

/** Matches core-api's com.agro.auth.MeResponse. */
interface Me {
  id: string;
  phone: string;
}

/** India-only for now: the API accepts a 10-digit mobile number. */
export const PHONE_DIGITS = 10;
export const CODE_DIGITS = 6;

export function toE164(digits: string): string {
  return `+91${digits}`;
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: (digits: string) =>
      postJson<OtpRequestResult>('/api/v1/auth/otp/request', { phone: toE164(digits) }),
  });
}

export function useVerifyOtp() {
  const signIn = useAuth((state) => state.signIn);

  return useMutation({
    mutationFn: async ({ digits, code }: { digits: string; code: string }) => {
      const session = await postJson<SessionResult>('/api/v1/auth/otp/verify', {
        phone: toE164(digits),
        code,
      });
      return { token: session.token, phone: toE164(digits) };
    },
    onSuccess: ({ token, phone }) => signIn(token, phone),
  });
}

/** Drops the session and the saved language, then opens the welcome page. */
function returnToWelcome(): void {
  useAuth.getState().signOut();
  usePrefs.getState().clearLanguage();
  router.replace('/onboarding/welcome');
}

/** Ends the session on the server when possible, and always on this device. */
export function useLogout() {
  const token = useAuth((state) => state.token);

  return useMutation({
    mutationFn: async () => {
      try {
        await postJson<void>('/api/v1/auth/logout', undefined, token);
      } catch {
        // Offline or already expired: the device still logs out.
      }
    },
    onSettled: returnToWelcome,
  });
}

/** Checks the saved session with the server and logs out if it has expired. */
export function useSessionCheck() {
  const token = useAuth((state) => state.token);
  const me = useQuery({
    queryKey: ['me', token],
    queryFn: () => getJson<Me>('/api/v1/me', {}, token),
    enabled: token !== null,
    retry: false,
  });

  const expired = me.error instanceof ApiError && me.error.status === 401;
  useEffect(() => {
    if (expired) returnToWelcome();
  }, [expired]);
}
