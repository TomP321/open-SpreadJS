import { taskState } from './task-state.ts';
import type { Task } from './task.ts';
import { addTaskTime } from './work-time.ts';
import { hasDate, type OptionalDate } from './project-types.ts';

export function setStart(this: Task, value: OptionalDate): void {
  const state = taskState(this);
  const project = state.project;
  if (!project) {
    state.startValue = value;
    return;
  }
  // The project root ignores date assignments: its bar is always the roll-up of its tasks.
  if (project.root === this) {
    project.schedule(true);
    return;
  }
  if (hasDate(value)) {
    if (state.modeValue === 'Manual') {
      state.startValue = value;
      state.startPinned = true;
      if (state.durationValue)
        state.finishValue = addTaskTime(
          project.calendar,
          value,
          state.durationValue.time ?? 0,
        );
    } else if (this.isSummary) {
      state.startValue = value;
      state.startPinned = true;
    }
    // An automatic leaf ignores it: the trial keeps leaf starts derived from the layout.
    project.schedule(true, this);
    return;
  }
  // Clearing keeps the opposite date and drops the duration; an automatic leaf instead
  // resets its duration to one day and re-derives the cleared start.
  state.startValue = null;
  if (this.isSummary || state.modeValue === 'Manual') {
    state.startPinned = true;
    state.durationValue = null;
  } else {
    // Automatic leaf: the trial stores the raw cleared state; the scheduling pass gives the task
    // its default one-day length (probe 6 W10, comparison `schedule:suspendNullStartLeaf`).
    state.startPinned = false;
    state.durationPinned = false;
    state.durationValue = null;
  }
  project.schedule(true, this);
}
