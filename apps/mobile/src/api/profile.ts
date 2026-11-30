import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { LanguageCode } from '../i18n/languages';
import { useAuth } from '../state/auth';
import { getJson, putJson } from './client';

/** Matches core-api's com.agro.profile.ProfileResponse. */
export interface Profile {
  firstName?: string | null;
  lastName?: string | null;
  dateOfBirth?: string | null;
  regionCode: string | null;
  district: string | null;
  landAcres: number | null;
  /** True after the farmer has finished the questions that follow the login code. */
  detailsCompleted?: boolean;
}

/** Matches core-api's com.agro.region.RegionResponse. */
export interface Region {
  code: string;
  name: string;
}

/** Matches core-api's com.agro.region.HelplineResponse. */
export interface Helpline {
  id: string;
  name: string | null;
  phone: string;
}

export function useProfile() {
  const token = useAuth((state) => state.token);
  return useQuery({
    queryKey: ['profile', token],
    queryFn: () => getJson<Profile>('/api/v1/me/profile', {}, token),
    enabled: token !== null,
  });
}

export function useSaveProfile() {
  const token = useAuth((state) => state.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (profile: Profile) => putJson<Profile>('/api/v1/me/profile', profile, token),
    onSuccess: (saved) => queryClient.setQueryData(['profile', token], saved),
  });
}

export function useRegions() {
  return useQuery({
    queryKey: ['regions'],
    queryFn: () => getJson<Region[]>('/api/v1/regions'),
  });
}

export function useHelplines(language: LanguageCode, region: string | null) {
  return useQuery({
    queryKey: ['helplines', language, region],
    queryFn: () => getJson<Helpline[]>('/api/v1/helplines', region ? { lang: language, region } : { lang: language }),
  });
}
