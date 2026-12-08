/**
 * Consistent local-timezone date range helpers for admin revenue & order queries.
 * Timezone: Server local time (documented in README.md).
 *
 * - Today: current local day's 00:00:00.000 until now.
 * - Yesterday: previous local day's 00:00:00.000 to today's 00:00:00.000.
 * - This week: Monday 00:00:00.000 of the current week until now.
 * - Last week: Monday 00:00:00.000 of the previous week to this Monday 00:00:00.000.
 */

export interface DateRange {
  start: Date;
  end: Date;
}

export function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

export function startOfLocalWeekMonday(date: Date): Date {
  const dayStart = startOfLocalDay(date);
  const dayOfWeek = dayStart.getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  dayStart.setDate(dayStart.getDate() + diffToMonday);
  return dayStart;
}

export function getAdminDateRanges(now: Date = new Date()): {
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
} {
  const todayStart = startOfLocalDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  const thisWeekStart = startOfLocalWeekMonday(now);
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  return {
    today: { start: todayStart, end: now },
    yesterday: { start: yesterdayStart, end: todayStart },
    thisWeek: { start: thisWeekStart, end: now },
    lastWeek: { start: lastWeekStart, end: thisWeekStart },
  };
}
