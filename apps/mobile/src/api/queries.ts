import { useQuery } from '@tanstack/react-query';

import type { LanguageCode } from '../i18n/languages';
import { getJson } from './client';

/** Matches core-api's com.agro.catalog.CropResponse. */
export interface Crop {
  id: string;
  code: string;
  name: string;
}

/** Matches core-api's com.agro.content.DocumentSummaryResponse. */
export interface DocumentSummary {
  id: string;
  code: string;
  title: string;
  /** seeds, fertilizer, pests, machines, or general. */
  topic?: string;
  /** Set only when the guide is true in that state alone. */
  regionCode?: string | null;
  district?: string | null;
  /** Empty when the guide is for every crop. */
  cropIds?: string[];
}

export function useCrops(language: LanguageCode) {
  return useQuery({
    queryKey: ['crops', language],
    queryFn: () => getJson<Crop[]>('/api/v1/catalog/crops', { lang: language }),
  });
}

export interface FarmerVideo {
  id: string;
  code: string;
  title: string;
  description: string;
  expertName: string;
  youtubeVideoId: string;
  publishedBy: string | null;
  publishedAt: string | null;
}

export function useVideos(language: LanguageCode) {
  return useQuery({
    queryKey: ['videos', language],
    queryFn: () => getJson<FarmerVideo[]>('/api/v1/videos', { lang: language }),
  });
}

export function useDocuments(language: LanguageCode) {
  return useQuery({
    queryKey: ['documents', language],
    queryFn: () => getJson<DocumentSummary[]>('/api/v1/documents', { lang: language }),
  });
}
