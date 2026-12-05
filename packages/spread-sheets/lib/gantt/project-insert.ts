import { projectState } from './project-state.ts';
import type { Project } from './project.ts';
import { workingTimeBetween } from './work-time.ts';
import { Task } from './task.ts';
import { hasDate, type TaskData } from './project-types.ts';

export function runAddAt(
  this: Project,
  position: number,
  data: number | TaskData | TaskData[],
  level?: number,
): Task[] {
  const state = projectState(this);
  let values: TaskData[];
  if (typeof data === 'number')
    values = Array.from({ length: data }, () => ({}));
  else values = Array.isArray(data) ? data : [data];
  const previous = state._tasks[position - 1];
  const following = state._tasks[position];
  const lastLevel = state._tasks[state._tasks.length - 1]?.level ?? 0;
  if (level !== undefined && (level < 1 || level > (previous?.level ?? 0) + 1))
    throw new Error('invalidLevel');
  const requested =
    level ??
    Math.max(
      1,
      Math.min(following?.level ?? lastLevel, (previous?.level ?? 0) + 1),
    );
  this.suspendSchedule();
  try {
    const added = values.map((value) => {
      const task = new Task(this);
      task.name = value.name;
      task._setMode(value.mode ?? 'Auto');
      task._setComplete(value.complete ?? 0);
      task.level = requested;
      task._setDates(value.start, value.finish);
      task.parent = this.root;
      task.taskNumber = task.rowIndex = state._tasks.length;
      if (value.barStyles !== undefined) task.style = value.barStyles;
      if (value.duration !== undefined) {
        const parsed = this.mapping.parseDuration(value.duration);
        if (parsed) task._setDuration(parsed);
      } else if (
        value.mode === 'Manual' &&
        hasDate(value.start) &&
        hasDate(value.finish)
      ) {
        const time = Math.max(
          0,
          workingTimeBetween(state.calendarValue, value.start, value.finish),
        );
        task._setDuration(this.mapping.parseDuration({ time }));
      } else if (value.mode !== 'Manual')
        task._setDuration(this.mapping.parseDuration(1));
      state._tasks.push(task);
      this.root._childList().push(task);
      return task;
    });
    const start = state._tasks.length - added.length;
    if (start !== position) {
      state._tasks.splice(start, added.length);
      state._tasks.splice(position, 0, ...added);
    }
    state.rebuild(true);
    return added;
  } finally {
    this.resumeSchedule();
  }
}
