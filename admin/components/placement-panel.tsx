import { apiJson } from '../lib/api';
import type { CropItem, Placement, RegionItem } from '../lib/types';
import { PlacementForm } from './placement-form';

export async function PlacementPanel({ documentId }: { documentId: string }) {
  const [placement, regions, crops] = await Promise.all([
    apiJson<Placement>(`/api/v1/admin/guides/${documentId}/placement`),
    apiJson<RegionItem[]>('/api/v1/regions'),
    apiJson<CropItem[]>('/api/v1/admin/crops'),
  ]);

  return <PlacementForm documentId={documentId} placement={placement} regions={regions} crops={crops} />;
}
