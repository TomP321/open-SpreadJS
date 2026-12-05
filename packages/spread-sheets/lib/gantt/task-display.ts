import { taskState } from './task-state.ts';
import type { Task } from './task.ts';
import { addTaskTime, addWorkingTime } from './work-time.ts';
import { hasDate, type OptionalDate } from './project-types.ts';

export function getCompleteThrough(this: Task): OptionalDate {
  const state = taskState(this);
  const base = this.startDisplayed;
  if (!hasDate(base) || !state.project) return base ?? state.startValue;
  return addWorkingTime(
    state.project.calendar,
    base,
    (state.durationValue?.time ?? 0) * state.completeValue,
  );
}

export function getStartDisplayed(this: Task): OptionalDate {
  const state = taskState(this);
  if (hasDate(state.startValue)) return state.startValue;
  const project = state.project;
  if (!project) return state.startValue;
  if (hasDate(state.finishValue))
    return project.dayTime(
      state.finishValue,
      project.calendarSettings.defaultStartTime,
    );
  if (state.durationValue) return project.workingSlot(project.startDate);
  return state.startValue;
}

export function getFinishDisplayed(this: Task): OptionalDate {
  const state = taskState(this);
  if (hasDate(state.finishValue)) return state.finishValue;
  const project = state.project;
  if (!project) return state.finishValue;
  if (hasDate(state.startValue)) {
    if (state.durationValue)
      return addTaskTime(
        project.calendar,
        state.startValue,
        state.durationValue.time,
      );
    return project.dayTime(
      state.startValue,
      project.calendarSettings.defaultFinishTime,
    );
  }
  if (state.durationValue)
    return addTaskTime(
      project.calendar,
      project.workingSlot(project.startDate),
      state.durationValue.time,
    );
  return state.finishValue;
}
