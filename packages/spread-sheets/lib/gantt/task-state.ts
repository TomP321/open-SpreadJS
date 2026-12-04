import { type Duration } from './mapping.ts';
import type { Project } from './project.ts';
import { type OptionalDate, type TaskScheduleMode } from './project-types.ts';
import type { Task } from './task.ts';

export interface TaskState {
  project?: Project;
  modeValue: TaskScheduleMode;
  completeValue: number;
  startValue?: OptionalDate;
  finishValue?: OptionalDate;
  startPinned: boolean;
  finishPinned: boolean;
  durationPinned: boolean;
  durationValue: Duration | null | undefined;
}

// The view lists the existing private members used by the extracted implementation.
// It is the same receiver, not a copy: the class keeps its private declarations and prototype.
export function taskState(value: Task): TaskState {
  return value as unknown as TaskState;
}
