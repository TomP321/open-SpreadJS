import { taskState } from './task-state.ts';
import type { Task } from './task.ts';
import { GanttMapping, type Duration } from './mapping.ts';
import { addTaskTime } from './work-time.ts';
import { hasDate } from './project-types.ts';

export function setDuration(
  this: Task,
  value: number | string | Duration | null,
): void {
  const state = taskState(this);
  if (value === null || value === undefined) {
    // Trial-observed: clearing the duration also clears the finish and keeps the start; a
    // summary then stays open-ended instead of rolling its bar back over the children
    // (`summary:durationSetterCleared`).
    state.durationValue = null;
    state.durationPinned = false;
    state.finishValue = null;
    state.finishPinned = true;
    state.project?.schedule(true, this);
    return;
  }
  const parsed = (state.project?.mapping ?? new GanttMapping()).parseDuration(
    value,
  );
  if (!parsed) return;
  state.durationValue = parsed;
  state.durationPinned = true;
  const project = state.project;
  if (project && state.modeValue === 'Manual' && !this.isSummary) {
    // The two remaining fields win: the third one is rebuilt from them.
    if (hasDate(state.startValue))
      state.finishValue = addTaskTime(
        project.calendar,
        state.startValue,
        parsed.time ?? 0,
      );
    else if (hasDate(state.finishValue))
      state.startValue = addTaskTime(
        project.calendar,
        state.finishValue,
        -(parsed.time ?? 0),
      );
  }
  project?.schedule(true, this);
}
