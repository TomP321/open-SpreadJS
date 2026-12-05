import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { View } from '../../data/index.ts';
import { Project, type Task } from '../project.ts';
import { type IGanttSheetOptions } from '../appearance.ts';
import { DEFAULT_GANTT_COLUMNS, TASK_FIELDS, isDate } from './types.ts';

export function runBindGanttView(
  this: GanttSheet,
  dataView: View,
  options?: IGanttSheetOptions,
): void {
  const state = ganttSheetState(this);
  state.viewUnsubscribe?.();
  state.boundView = dataView;
  if (!state.columnsValue.length)
    state.columnsValue = DEFAULT_GANTT_COLUMNS.map((column) => ({ ...column }));
  state.ganttOptions = options ?? {};
  const defaultMode =
    state.ganttOptions.defaultMode === 'Manual' ? 'Manual' : 'Auto';
  state.projectValue.suspendSchedule();
  try {
    state.importFromView(dataView, defaultMode);
  } finally {
    state.projectValue.resumeSchedule();
  }
  // Keep the project in sync when the bound data view changes underneath us.
  state.viewUnsubscribe = dataView.onChanged(() => {
    state.projectValue.suspendSchedule();
    try {
      state.importFromView(dataView, defaultMode);
    } finally {
      state.projectValue.resumeSchedule();
    }
    this.rebuildGrid();
  });
  this.rebuildGrid();
  if (options?.sheetTabColor)
    this.options.sheetTabColor = options.sheetTabColor;
}

export function runImportFromView(
  this: GanttSheet,
  dataView: View,
  defaultMode: 'Auto' | 'Manual',
): void {
  const state = ganttSheetState(this);
  // The no-index overload returns the complete column array; the declaration combines both forms.
  const columns = dataView.getColumn() as Record<string, unknown>[];
  // Map each view column to a task field, if its name matches one of the task fields.
  const fieldByColumn = columns.map((column) => {
    const key = String(column.value ?? column.name ?? '').toLowerCase();
    const base = key.replace(/^@/, '').replace(/[[\]]/g, '');
    return TASK_FIELDS.has(base) ? base : undefined;
  });
  const rootName = state.projectValue.root.name;
  // Drop existing tasks so a re-bind does not duplicate them.
  if (state.projectValue.count > 1)
    state.projectValue.removeTasks(
      Array.from({ length: state.projectValue.count - 1 }, (_, i) => i + 1),
    );
  const length = dataView.visibleLength();
  const pending: { task: Task; predecessors?: string; successors?: string }[] =
    [];
  for (let row = 0; row < length; row++) {
    const data = dataView.getRowData(row);
    const task: Record<string, unknown> = { mode: defaultMode };
    fieldByColumn.forEach((field, index) => {
      if (!field) return;
      const raw = data[String(columns[index]?.value ?? columns[index]?.name)];
      task[field] = state.importValue(field, raw);
    });
    if (task.name === undefined) task.name = `Task ${state.projectValue.count}`;
    // Dependency strings are applied after every task exists, like a manual edit sequence.
    const predecessors =
      typeof task.predecessors === 'string' && task.predecessors
        ? task.predecessors
        : undefined;
    const successors =
      typeof task.successors === 'string' && task.successors
        ? task.successors
        : undefined;
    delete task.predecessors;
    delete task.successors;
    // Dynamic field mapping intentionally preserves raw values the task setters already accept.
    const [created] = state.projectValue.addTasks(
      task as Parameters<Project['addTasks']>[0],
    );
    if (created && (predecessors || successors))
      pending.push({ task: created, predecessors, successors });
  }
  for (const { task, predecessors, successors } of pending) {
    if (predecessors) task.predecessors = predecessors;
    if (successors) task.successors = successors;
  }
  state.projectValue.root.name = rootName;
}

export function runImportValue(
  this: GanttSheet,
  field: string,
  raw: unknown,
): unknown {
  const mapping = this.mapping;
  switch (field) {
    case 'start':
    case 'finish': {
      if (isDate(raw)) return raw;
      return mapping.parseDate(raw) ?? (raw === null ? null : raw);
    }
    case 'duration':
      return mapping.parseDuration(raw);
    case 'mode':
      return mapping.parseMode(raw) ?? 'Auto';
    case 'complete': {
      const value = mapping.parseInt(raw);
      return value === undefined ? raw : value;
    }
    case 'predecessors':
    case 'successors':
      return raw === undefined || raw === null ? undefined : String(raw);
    case 'ismilestone':
    case 'milestone':
      return mapping.parseBoolean(raw) ?? undefined;
    default:
      return raw;
  }
}
