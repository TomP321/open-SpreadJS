import { projectState } from './project-state.ts';
import type { Project } from './project.ts';
import { Task } from './task.ts';

export function runSort(
  this: Project,
  fields: string[],
  ascendingStates?: boolean[],
  keepStructure = true,
  renumber = false,
): void {
  const state = projectState(this);
  if (ascendingStates !== undefined && ascendingStates.length !== fields.length)
    throw new Error('invalidOperation');
  if (!keepStructure && renumber) throw new Error('invalidOperation');
  // Trial-observed allow-list: sorting by a derived or outline field throws `invalidField`.
  const allowed = [
    'name',
    'start',
    'finish',
    'duration',
    'mode',
    'complete',
    'taskNumber',
    'isMilestone',
    'completeThrough',
    'predecessors',
    'successors',
    'startDisplayed',
    'finishDisplayed',
  ];
  for (const field of fields)
    if (!allowed.includes(field)) throw new Error('invalidField');
  const asc = ascendingStates ?? [];
  /** Dates compare chronologically with unset dates last; durations compare by length. */
  const compareValues = (left: unknown, right: unknown): number => {
    const time = (value: unknown): number | undefined => {
      if (value instanceof Date) return value.getTime();
      if (value && typeof value === 'object' && 'time' in value)
        return Number(value.time);
      return undefined;
    };
    const leftTime = time(left),
      rightTime = time(right);
    if (leftTime !== undefined || rightTime !== undefined)
      return (
        (leftTime ?? Number.MAX_SAFE_INTEGER) -
        (rightTime ?? Number.MAX_SAFE_INTEGER)
      );
    if (typeof left === 'number' && typeof right === 'number')
      return left - right;
    return String(left).localeCompare(String(right));
  };
  const compare = (left: Task, right: Task): number => {
    for (let i = 0; i < fields.length; i++) {
      const order = compareValues(
        left.getValue(fields[i]!),
        right.getValue(fields[i]!),
      );
      if (order) return order * (asc[i] === false ? -1 : 1);
    }
    return 0;
  };
  let ordered: Task[];
  let rows: (Task | null)[];
  if (keepStructure) {
    ordered = [];
    const walk = (parent: Task): void => {
      const children = parent._childList().slice().sort(compare);
      for (const child of children) {
        ordered.push(child);
        walk(child);
      }
    };
    walk(this.root);
    rows = [this.root, ...ordered];
  } else {
    // Without the outline the trial sorts every row, the project summary included.
    const sortedTasks = state._tasks.slice().sort(compare);
    rows = sortedTasks;
    ordered = sortedTasks.filter((task) => task !== this.root);
  }
  if (renumber) {
    // Trial-observed: renumbering rewrites the physical task order, re-derives the outline from
    // the preserved levels and leaves the project unsorted again.
    state._tasks.splice(1, state._tasks.length - 1, ...ordered);
    state.sortedValue = false;
    state.rebuild(true);
    return;
  }
  state.sortedValue = true;
  state.rowOrder = rows.slice();
  state.rowOrder.forEach((task, row) => {
    if (task) task.rowIndex = row;
  });
  this.schedule(true);
}
