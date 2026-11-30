import { useEffect } from 'react';

import { useCalendar } from '../api/calendar';
import { useProfile } from '../api/profile';
import { useCrops } from '../api/queries';
import { nextStartDate } from '../calendar/months';
import { useLanguage, useT } from '../i18n/useT';
import { usePrefs } from '../state/prefs';
import { useIsLoggedIn } from '../state/auth';
import { useTaskLabel } from '../calendar/useTaskLabel';
import { remindersSupported, replaceReminders, type PlannedReminder } from './notifications';

/**
 * Keeps the phone's scheduled reminders in step with the farmer's crops, region and language.
 * Reminders are cleared when switched off or when the farmer logs out.
 */
export function useReminderSync() {
  const language = useLanguage();
  const t = useT();
  const taskLabel = useTaskLabel();
  const loggedIn = useIsLoggedIn();
  const enabled = usePrefs((state) => state.remindersOn);
  const cropIds = usePrefs((state) => state.cropIds);
  const profile = useProfile();
  const crops = useCrops(language);
  const regionCode = profile.data?.regionCode ?? null;
  const calendar = useCalendar(regionCode, cropIds);

  const tasks = calendar.data;
  const cropList = crops.data;
  const body = t('reminderBody');
  const profileLoaded = profile.isSuccess;
  const hasCrops = cropIds.length > 0;

  useEffect(() => {
    if (!remindersSupported) return;
    const nothingToRemind = !hasCrops || (profileLoaded && regionCode === null);
    if (!enabled || !loggedIn || nothingToRemind) {
      void replaceReminders([]);
      return;
    }
    if (!tasks || !cropList) return;

    const now = new Date();
    const planned: PlannedReminder[] = [];
    for (const task of tasks) {
      const crop = cropList.find((candidate) => candidate.id === task.cropId);
      if (!crop) continue;
      planned.push({
        title: `${crop.name}: ${taskLabel(task.taskType)}`,
        body,
        date: nextStartDate(task, now),
      });
    }
    void replaceReminders(planned);
  }, [enabled, loggedIn, hasCrops, profileLoaded, regionCode, tasks, cropList, body, taskLabel]);
}
