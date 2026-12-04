import type { Duration } from './mapping.ts';
import { instanceProperties } from '../not-implemented.ts';

export type TaskDependencyType = 'FS' | 'SS' | 'FF' | 'SF';

/**
 * A directed relationship between two tasks.
 *
 * `lag` mirrors what the trial tolerates rather than what it schedules: assigning any value to
 * `lag` (a parsed `Duration`, a hand-built one, milliseconds) is kept on the object and read back
 * unchanged, but the trial's scheduler ignores it in every dependency type, unit and sign —
 * verified black-box in `.probe/gantt-lag-matrix-1.json`, together with the lag suffixes of the
 * predecessor strings, which the trial parses and drops as well.
 */
export class TaskDependency<T = unknown> {
  // TASK 102: declared data properties; the prototype carries the standard lazy accessors
  // and the constructor stores the values it is given (shadowing them on the instance).
  declare from: T;
  declare to: T;
  declare type: TaskDependencyType;
  /** @remarks Stored on the link but not included in scheduling calculations. */
  lag?: Duration | null;
  constructor(from?: T, to?: T, type: TaskDependencyType = 'FS') {
    if (from !== undefined) this.from = from;
    if (to !== undefined) this.to = to;
    this.type = type;
  }
}
instanceProperties(TaskDependency, 'from', 'to', 'type');
