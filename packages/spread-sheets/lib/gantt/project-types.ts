import { type Duration } from './mapping.ts';
import { type TaskDependencyType } from './dependency.ts';

export type TaskData = {
  name?: string;
  start?: Date;
  finish?: Date;
  duration?: number | string | Duration;
  mode?: TaskScheduleMode;
  complete?: number;
  barStyles?: Record<string, unknown>;
};
export type TaskScheduleMode = 'Auto' | 'Manual';

export type OptionalDate = Date | null | undefined;

export const hasDate = (value: OptionalDate): value is Date =>
  value !== undefined && value !== null;

interface TaskDependencyLike {
  fromTaskNumber: number;
  toTaskNumber: number;
  type?: TaskDependencyType;
}
export type ITaskDependency = TaskDependencyLike;
