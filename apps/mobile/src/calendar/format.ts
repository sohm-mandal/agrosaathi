import type { CropTask } from '../api/calendar';
import type { LanguageCode } from '../i18n/languages';
import { MONTH_NAMES } from '../i18n/strings';

/** "June" for a one-month window, "June – July" otherwise, in the app language. */
export function formatWindow(task: Pick<CropTask, 'startMonth' | 'endMonth'>, language: LanguageCode): string {
  const names = MONTH_NAMES[language];
  const start = names[task.startMonth - 1];
  const end = names[task.endMonth - 1];
  return task.startMonth === task.endMonth ? start : `${start} – ${end}`;
}
