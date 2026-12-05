import type { Project } from './project.ts';
import type { Task } from './task.ts';
import type { Calendar } from './calendar.ts';
import { workingTimeBetween } from './work-time.ts';
import { hasDate } from './project-types.ts';

/** The bar edges of every task under `task`, used by the roll-up. */
function descendantBars(task: Task): { start: Date; finish: Date }[] {
  const bars: { start: Date; finish: Date }[] = [];
  const walk = (parent: Task): void => {
    for (const child of parent._childList()) {
      const start = child.start ?? child.startDisplayed;
      const finish = child.finish ?? child.finishDisplayed;
      if (hasDate(start) && hasDate(finish)) bars.push({ start, finish });
      walk(child);
    }
  };
  walk(task);
  return bars;
}
/** Completion of a summary: the duration-weighted mean of the leaf tasks inside it. */
export function rollComplete(task: Task): void {
  const leaves = (parent: Task): Task[] =>
    parent.isSummary ? parent._childList().flatMap(leaves) : [parent];
  const descendants = leaves(task);
  const total = descendants.reduce(
    (sum, child) => sum + (child.duration?.time ?? 0),
    0,
  );
  task._setComplete(
    total
      ? descendants.reduce(
          (sum, child) => sum + (child.duration?.time ?? 0) * child.complete,
          0,
        ) / total
      : 0,
  );
}
/** Rolls an unpinned summary bar up over every task it contains. */
export function rollUp(project: Project, calendar: Calendar, task: Task): void {
  const bars = descendantBars(task);
  if (!bars.length) return;
  const start = new Date(Math.min(...bars.map((bar) => bar.start.getTime())));
  const finish = new Date(Math.max(...bars.map((bar) => bar.finish.getTime())));
  task._setDates(start, finish);
  task._setDuration(
    project.mapping.parseDuration({
      time: workingTimeBetween(calendar, start, finish),
      unit: 'Day',
    }),
  );
  rollComplete(task);
}
