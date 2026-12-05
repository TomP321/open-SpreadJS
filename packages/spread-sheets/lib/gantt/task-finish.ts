import { taskState } from './task-state.ts';
import type { Task } from './task.ts';
import { addTaskTime, workingTimeBetween } from './work-time.ts';
import { hasDate, type OptionalDate } from './project-types.ts';

export function setFinish(this: Task, value: OptionalDate): void {
  const state = taskState(this);
  const project = state.project;
  if (!project) {
    state.finishValue = value;
    return;
  }
  if (project.root === this) {
    project.schedule(true);
    return;
  }
  if (hasDate(value)) {
    state.finishValue = value;
    state.finishPinned = true;
    if (state.modeValue === 'Manual') {
      if (hasDate(state.startValue)) {
        const time = Math.max(
          0,
          workingTimeBetween(project.calendar, state.startValue, value),
        );
        state.durationValue = project.mapping.parseDuration({
          time,
          unit: state.durationValue?.unit,
        });
      } else if (state.durationValue) {
        state.startValue = addTaskTime(
          project.calendar,
          value,
          -(state.durationValue.time ?? 0),
        );
      }
    } else if (!this.isSummary && hasDate(state.startValue)) {
      // Trial-observed on an automatic leaf: the finish becomes a duration, not a date pin.
      const time = Math.max(
        0,
        workingTimeBetween(project.calendar, state.startValue, value),
      );
      state.durationValue = project.mapping.parseDuration({
        time,
        unit: state.durationValue?.unit,
      });
    }
    project.schedule(true, this);
    return;
  }
  state.finishValue = null;
  state.finishPinned = true;
  state.durationValue = null;
  project.schedule(true, this);
}
