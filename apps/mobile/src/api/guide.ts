import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { LanguageCode } from '../i18n/languages';
import { useAuth } from '../state/auth';
import { deleteRequest, getJson, postJson, putJson } from './client';
import type { DocumentSummary } from './queries';

/** Matches core-api's com.agro.content.GuideSectionResponse. */
export interface GuideSection {
  heading: string;
  body: string;
}

/** Matches core-api's com.agro.content.GuideResponse. */
export interface Guide {
  id: string;
  code: string;
  title: string;
  sections: GuideSection[];
  publishedBy: string | null;
  publishedAt: string | null;
  aiGenerated: boolean;
}

/** Matches core-api's com.agro.engagement.ContinueReadingResponse. */
export interface ContinueReading {
  id: string;
  code: string;
  title: string;
  lastSection: number;
}

export function useGuide(id: string, language: LanguageCode) {
  return useQuery({
    queryKey: ['guide', id, language],
    queryFn: () => getJson<Guide>(`/api/v1/documents/${id}`, { lang: language }),
    retry: false,
  });
}

export function useSavedGuides(language: LanguageCode) {
  const token = useAuth((state) => state.token);
  return useQuery({
    queryKey: ['saved', token, language],
    queryFn: () => getJson<DocumentSummary[]>('/api/v1/me/saved', { lang: language }, token),
    enabled: token !== null,
  });
}

export function useToggleSaved() {
  const token = useAuth((state) => state.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ documentId, saved }: { documentId: string; saved: boolean }) =>
      saved
        ? putJson<void>(`/api/v1/me/saved/${documentId}`, {}, token)
        : deleteRequest(`/api/v1/me/saved/${documentId}`, token),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['saved'] }),
  });
}

export function useRecentProgress(language: LanguageCode) {
  const token = useAuth((state) => state.token);
  return useQuery({
    queryKey: ['progress', token, language],
    queryFn: () => getJson<ContinueReading[]>('/api/v1/me/progress', { lang: language }, token),
    enabled: token !== null,
  });
}

export function useSaveProgress() {
  const token = useAuth((state) => state.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ documentId, section }: { documentId: string; section: number }) =>
      putJson<void>(`/api/v1/me/progress/${documentId}`, { section }, token),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['progress'] }),
  });
}

export function useSendFeedback() {
  const token = useAuth((state) => state.token);

  return useMutation({
    mutationFn: ({ documentId, helpful }: { documentId: string; helpful: boolean }) =>
      postJson<void>(`/api/v1/documents/${documentId}/feedback`, { helpful }, token),
  });
}

export function useFlagGuide() {
  const token = useAuth((state) => state.token);

  return useMutation({
    mutationFn: ({ documentId, reason }: { documentId: string; reason: string }) =>
      postJson<void>(`/api/v1/documents/${documentId}/flags`, { reason }, token),
  });
}
