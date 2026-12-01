import type { DocumentSummary } from '../api/queries';

export const TOPIC_IDS = ['seeds', 'fertilizer', 'pests', 'machines'] as const;

export type TopicId = (typeof TOPIC_IDS)[number];

export function isTopicId(value: string): value is TopicId {
  return (TOPIC_IDS as readonly string[]).includes(value);
}

/** Where the farmer is, as saved on their profile. Both may be empty. */
export interface FarmerPlace {
  regionCode: string | null;
  district: string | null;
}

/** The farmer has typed their district, so compare it without caring about case or extra spaces. */
function sameDistrict(a: string | null | undefined, b: string | null | undefined): boolean {
  const clean = (value: string | null | undefined) => (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  return clean(a) !== '' && clean(a) === clean(b);
}

function overlapsCrops(a: DocumentSummary, b: DocumentSummary): boolean {
  const first = a.cropIds ?? [];
  const second = b.cropIds ?? [];
  if (first.length === 0 || second.length === 0) return first.length === second.length;
  return first.some((cropId) => second.includes(cropId));
}

/**
 * Could this guide be shown to the farmer. A guide tied to a state is shown only in that state,
 * and a guide tied to a district only in that district. A guide for crops is shown when the farmer grows
 * one of them, or has not chosen crops yet. A guide with no crops fits every farmer.
 */
function fitsFarmer(document: DocumentSummary, cropIds: readonly string[], place: FarmerPlace): boolean {
  if (document.regionCode && document.regionCode !== place.regionCode) return false;
  if (document.district && !sameDistrict(document.district, place.district)) return false;
  const about = document.cropIds ?? [];
  if (about.length === 0 || cropIds.length === 0) return true;
  return about.some((cropId) => cropIds.includes(cropId));
}

/**
 * The guides this farmer should see. When a district guide exists for a topic, the state guides on the same
 * topic and crops give way to it, so the farmer sees the local advice and falls back to the state without one.
 * Guides for the whole country are never hidden.
 */
export function guidesForFarmer(
  documents: readonly DocumentSummary[],
  cropIds: readonly string[],
  place: FarmerPlace,
): DocumentSummary[] {
  const fitting = documents.filter((document) => fitsFarmer(document, cropIds, place));
  const local = fitting.filter((document) => document.district);
  return fitting.filter(
    (document) =>
      !document.regionCode ||
      document.district ||
      !local.some((other) => other.topic === document.topic && overlapsCrops(other, document)),
  );
}

export function guidesForTopic(
  documents: readonly DocumentSummary[],
  topic: TopicId,
  cropIds: readonly string[],
  place: FarmerPlace,
): DocumentSummary[] {
  return guidesForFarmer(documents, cropIds, place).filter((document) => document.topic === topic);
}
