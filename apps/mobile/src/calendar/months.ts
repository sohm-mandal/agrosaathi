import type { CropTask } from '../api/calendar';

/** Months are 1 (January) to 12. A window may wrap over the new year, for example 12 to 2. */
export function isMonthInWindow(task: Pick<CropTask, 'startMonth' | 'endMonth'>, month: number): boolean {
  if (task.startMonth <= task.endMonth) {
    return month >= task.startMonth && month <= task.endMonth;
  }
  return month >= task.startMonth || month <= task.endMonth;
}

export function nextMonth(month: number): number {
  return (month % 12) + 1;
}

/** Calendar month (1 to 12) of a date. */
export function monthOf(date: Date): number {
  return date.getMonth() + 1;
}

/** The task begins in the month after the given one, and is not already under way. */
export function startsAfter(task: CropTask, month: number): boolean {
  return task.startMonth === nextMonth(month) && !isMonthInWindow(task, month);
}

/**
 * The next time the task's window opens, at 8:00 local time on the first of its start month.
 * Today counts only while that moment is still ahead; otherwise next year's start is used.
 */
export function nextStartDate(task: Pick<CropTask, 'startMonth'>, now: Date): Date {
  const thisYear = new Date(now.getFullYear(), task.startMonth - 1, 1, 8, 0, 0, 0);
  return thisYear.getTime() > now.getTime()
    ? thisYear
    : new Date(now.getFullYear() + 1, task.startMonth - 1, 1, 8, 0, 0, 0);
}
