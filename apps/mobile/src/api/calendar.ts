import { useQuery } from '@tanstack/react-query';

import { getJson } from './client';

export type TaskType = 'SOWING' | 'IRRIGATION' | 'FERTILISER';

/** Matches core-api's com.agro.calendar.CropTaskResponse. Months are 1 (January) to 12. */
export interface CropTask {
  cropId: string;
  taskType: TaskType;
  startMonth: number;
  endMonth: number;
}

/** Tasks for the farmer's crops in a region. Does nothing until both are known. */
export function useCalendar(region: string | null, cropIds: readonly string[]) {
  const ids = [...cropIds].sort();
  return useQuery({
    queryKey: ['calendar', region, ids],
    queryFn: () => getJson<CropTask[]>('/api/v1/calendar', { region: region ?? '', crops: ids.join(',') }),
    enabled: region !== null && ids.length > 0,
  });
}
