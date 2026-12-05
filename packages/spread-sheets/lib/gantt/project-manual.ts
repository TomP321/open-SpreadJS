import type { Project } from './project.ts';
import type { Task } from './task.ts';
import type { Calendar } from './calendar.ts';
import { addTaskTime, workingTimeBetween } from './work-time.ts';
import { hasDate } from './project-types.ts';

export function visitManual(
  project: Project,
  calendar: Calendar,
  task: Task,
  children: Task[],
  baseline: Date,
  visit: (task: Task, baseline: Date) => void,
  baselineUnder: (parent: Task, fallback: Date) => Date,
): void {
  // A manual task owns its dates; only a field the trial never stored is completed here.
  if (hasDate(task.start) && !hasDate(task.finish) && task.duration)
    task._setDates(
      task.start,
      addTaskTime(calendar, task.start, task.duration.time ?? 0),
    );
  else if (!hasDate(task.start) && hasDate(task.finish) && task.duration)
    task._setDates(
      addTaskTime(calendar, task.finish, -(task.duration.time ?? 0)),
      task.finish,
    );
  else if (!task.duration && hasDate(task.start) && hasDate(task.finish))
    task._setDuration(
      project.mapping.parseDuration({
        time: workingTimeBetween(calendar, task.start, task.finish),
        unit: 'Day',
      }),
    );
  task._setLayout(hasDate(task.start) ? task.start : undefined);
  for (const child of children) visit(child, baselineUnder(task, baseline));
  return;
}
