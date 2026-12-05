import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { type Task } from '../project.ts';
import { isDate } from './types.ts';
import type { GanttMapping } from '../mapping.ts';

function parseEditedDate(mapping: GanttMapping, value: unknown): Date | null {
  if (isDate(value)) return value;
  if (value === null || value === '') return null;
  return mapping.parseDate(value) ?? null;
}

export function runFormatField(
  this: GanttSheet,
  task: Task,
  field: string,
): unknown {
  const state = ganttSheetState(this);
  switch (field) {
    case 'start':
    case 'finish': {
      const date = state._formatFieldRaw(task, field);
      return isDate(date) ? this.mapping.formatDate(date) : undefined;
    }
    case 'duration':
      return task.duration === undefined || task.duration === null
        ? undefined
        : this.mapping.formatDuration(task.duration);
    default:
      return state._formatFieldRaw(task, field);
  }
}

export function runFormatFieldRaw(task: Task, field: string): unknown {
  switch (field) {
    case 'tasknumber':
      return task.taskNumber;
    case 'name':
      return task.name;
    case 'start':
      return task.startDisplayed ?? task.start ?? undefined;
    case 'finish':
      return task.finishDisplayed ?? task.finish ?? undefined;
    case 'complete':
      return task.complete;
    case 'mode':
      return task.mode;
    case 'predecessors':
      return task.predecessors;
    case 'successors':
      return task.successors;
    default:
      return task.getValue(field);
  }
}

export function runApplyTaskEdit(
  this: GanttSheet,
  task: Task,
  field: string,
  value: unknown,
): void {
  const mapping = this.mapping;
  switch (field) {
    case 'name':
      task.name =
        value === undefined || value === null ? undefined : String(value);
      break;
    case 'duration':
      task.duration = mapping.parseDuration(value);
      break;
    case 'start':
      task.start = parseEditedDate(mapping, value);
      break;
    case 'finish':
      task.finish = parseEditedDate(mapping, value);
      break;
    case 'complete': {
      const parsed = mapping.parseInt(value);
      if (parsed !== undefined) task.complete = parsed;
      break;
    }
    case 'mode': {
      const parsed = mapping.parseMode(value);
      if (parsed) task.mode = parsed;
      break;
    }
    case 'predecessors':
      task.predecessors =
        value === undefined || value === null ? '' : String(value);
      break;
    case 'successors':
      task.successors =
        value === undefined || value === null ? '' : String(value);
      break;
  }
}
