import { Calendar } from './calendar.ts';
import { TaskDependency } from './dependency.ts';
import { Task } from './task.ts';
import { type TaskData } from './project-types.ts';
import type { Project } from './project.ts';

export interface ProjectState {
  calendarValue: Calendar;
  _tasks: Task[];
  sortedValue: boolean;
  rowOrder: (Task | null)[];
  linkList: TaskDependency<Task>[];
  linkIndex: Map<Task, TaskDependency<Task>[]>;
  startValue: Date;
  suspended: number;
  dirty: boolean;
  deferred: boolean;
  addAt(
    position: number,
    data: number | TaskData | TaskData[],
    level?: number,
  ): Task[];
  rebuild(force: boolean): void;
  validateLink(
    link: TaskDependency<Task>,
    batch: readonly TaskDependency<Task>[],
    excluding?: ReadonlySet<TaskDependency<Task>>,
  ): void;
  owns(task: Task | undefined): task is Task;
  findLink(from: Task, to: Task): TaskDependency<Task> | undefined;
  addLink(link: TaskDependency<Task>): void;
  dropLink(link: TaskDependency<Task>): void;
  reindexLinks(): void;
  taskNumbers(values: unknown): number[];
  refreshSelf(task: Task): void;
}

// The view lists the existing private members used by the extracted implementation.
// It is the same receiver, not a copy: the class keeps its private declarations and prototype.
export function projectState(value: Project): ProjectState {
  return value as unknown as ProjectState;
}
