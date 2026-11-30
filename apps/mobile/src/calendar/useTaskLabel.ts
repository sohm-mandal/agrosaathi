import { useCallback } from 'react';

import type { TaskType } from '../api/calendar';
import type { StringKey } from '../i18n/strings';
import { useT } from '../i18n/useT';

const TASK_KEYS: Record<TaskType, StringKey> = {
  SOWING: 'taskSowing',
  IRRIGATION: 'taskIrrigation',
  FERTILISER: 'taskFertiliser',
};

/** Returns a function that names a task type in the app language. */
export function useTaskLabel(): (type: TaskType) => string {
  const t = useT();
  return useCallback((type: TaskType) => t(TASK_KEYS[type]), [t]);
}
