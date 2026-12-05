import type { Project } from './project.ts';
import type { Task } from './task.ts';
import type { Calendar } from './calendar.ts';
import { addTaskTime, workingTimeBetween } from './work-time.ts';
import { hasDate } from './project-types.ts';
import { rollComplete, rollUp } from './project-rollup.ts';

export function visitSummary(
  project: Project,
  calendar: Calendar,
  task: Task,
  children: Task[],
  baseline: Date,
  visit: (task: Task, baseline: Date) => void,
  baselineUnder: (parent: Task, fallback: Date) => Date,
  constraints: (task: Task, baseline: Date) => Date[],
): void {
  const pinnedStart = task._startPinned() ? task.start : undefined;
  const pinnedFinish = task._finishPinned() ? task.finish : undefined;
  if (task._startPinned() && !hasDate(pinnedStart)) {
    // Trial-observed: a cleared summary start stays cleared, the finish survives and the
    // duration is dropped; children then hang off the day of that finish.
    task._setDuration(null);
    task._setLayout(undefined);
    for (const child of children) visit(child, baselineUnder(task, baseline));
    return;
  }
  if (task._finishPinned() && !hasDate(pinnedFinish) && !hasDate(pinnedStart)) {
    // Cleared finish: the bar keeps its start, drops its duration and stays open-ended.
    task._setDuration(null);
    task._setLayout(hasDate(task.start) ? task.start : undefined);
    for (const child of children) visit(child, baselineUnder(task, baseline));
    return;
  }
  // A pinned start wins over predecessor constraints: the trial keeps the anchored day and
  // hangs the children on it (probe 5 V4b, probe 6 W3).
  const candidate = hasDate(pinnedStart)
    ? pinnedStart
    : new Date(
        Math.max(
          baseline.getTime(),
          ...constraints(task, baseline).map((date) => date.getTime()),
        ),
      );
  task._setLayout(candidate);
  for (const child of children) visit(child, candidate);
  if (hasDate(pinnedStart) && hasDate(pinnedFinish)) {
    task._setDates(pinnedStart, pinnedFinish);
    task._setDuration(
      project.mapping.parseDuration({
        time: workingTimeBetween(calendar, pinnedStart, pinnedFinish),
        unit: 'Day',
      }),
    );
    rollComplete(task);
    return;
  }
  if (hasDate(pinnedStart)) {
    // Trial-observed: an anchored bar keeps the duration it had when it was anchored; a
    // child can hang past its end and only the project roll-up covers it.
    task._setDates(
      pinnedStart,
      addTaskTime(calendar, pinnedStart, task.duration?.time ?? 0),
    );
    rollComplete(task);
    return;
  }
  if (hasDate(pinnedFinish)) {
    // Pinned finish only: the bar reaches back to the baseline it inherited from above.
    const start = project.workingSlot(baseline);
    task._setDates(start, pinnedFinish);
    task._setDuration(
      project.mapping.parseDuration({
        time: workingTimeBetween(calendar, start, pinnedFinish),
        unit: 'Day',
      }),
    );
    rollComplete(task);
    return;
  }
  if (task._durationPinned()) {
    // Duration pinned without a start: the bar keeps exactly the assigned length, even when
    // a child reaches further than it (`summary:durationSetterNarrower`).
    task._setDates(
      candidate,
      addTaskTime(calendar, candidate, task.duration?.time ?? 0),
    );
    rollComplete(task);
    return;
  }
  rollUp(project, calendar, task);
  return;
}
