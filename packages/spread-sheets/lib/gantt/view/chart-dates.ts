import type { Task } from '../project.ts';

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());
/** Calendar-safe `date + n` days (DST-proof: keeps 00:00). */
export const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** `MM/dd` of a date, the trial top-tier (week) label at the default tier, e.g. "11/22". */
export function weekLabel(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${mm}/${dd}`;
}

/** `yyyy-MM-dd HH:mm`, the trial milestone right-text date format. */
export function barDateLabel(date: Date): string {
  const p = (n: number): string => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())} ${p(date.getHours())}:${p(date.getMinutes())}`;
}

/** The task date the chart maps a bar start/finish to (displayed dates when present). */
export const barStart = (task: Task): Date | undefined =>
  task.startDisplayed ?? task.start ?? undefined;
export const barFinish = (task: Task): Date | undefined =>
  task.finishDisplayed ?? task.finish ?? undefined;
/**
 * Bars are drawn day-aligned: the start snaps down to the day start and the finish up to the
 * next midnight when it carries a time (the trial draws a task finishing 17:00 through 00:00).
 */
export const ceilToDayForArrows = (date: Date): Date => {
  const day = startOfDay(date);
  return day.getTime() === date.getTime()
    ? day
    : new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
};
export const ceilToDay = ceilToDayForArrows;

/**
 * The pixel span of a task's bar: a summary rolls up over its leaf descendants (the trial draws
 * the project summary bar across the children's span, not across the summary's own dates).
 */
export function taskBarSpan(
  task: Task,
): { start: Date; finish: Date } | undefined {
  if (!task.isSummary) {
    const start = barStart(task);
    const finish = barFinish(task);
    return start && finish ? { start, finish: ceilToDay(finish) } : undefined;
  }
  let start: Date | undefined;
  let finish: Date | undefined;
  const walk = (node: Task): void => {
    const kids = node._childList();
    if (!kids.length) {
      // A milestone child contributes its diamond column (the trial summary bar starts where
      // its 17:00 milestone diamond is painted, not at the raw 11/18 date of the start).
      const s = node.isMilestone
        ? (() => {
            const at = barFinish(node) ?? barStart(node);
            return at ? ceilToDay(at) : undefined;
          })()
        : barStart(node);
      const f = barFinish(node);
      if (s && (!start || s < start)) start = s;
      if (f && (!finish || f > finish)) finish = f;
      return;
    }
    for (const child of kids) walk(child);
  };
  walk(task);
  if (!start || !finish) return undefined;
  return { start, finish: ceilToDay(finish) };
}

/** Earliest/latest displayed bar dates over all project rows (the trial's project gridlines). */
export function projectDateRange(tasks: Task[]): {
  start?: Date;
  finish?: Date;
} {
  let start: Date | undefined;
  let finish: Date | undefined;
  for (const task of tasks) {
    const span = taskBarSpan(task);
    if (!span) continue;
    if (!start || span.start < start) start = span.start;
    if (!finish || span.finish > finish) finish = span.finish;
  }
  return { start, finish };
}
