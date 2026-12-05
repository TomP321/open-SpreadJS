import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { type Task } from '../project.ts';
import { barGeometry } from '../view/arrows.ts';

export function runGanttChartHit(
  this: GanttSheet,
  x: number,
  y: number,
):
  | { task: Task; row: number; zone: 'move' | 'link' | 'resize' | 'progress' }
  | undefined {
  const state = ganttSheetState(this);
  const layout = this._chartLayout;
  if (!layout || y <= layout.rowsTop) return undefined;
  const row = Math.floor(
    (y - layout.rowsTop + layout.scrollY) / layout.rowHeight,
  );
  const task = state.projectValue.getTaskByRow(row);
  if (!task || task.taskNumber === 0 || task.isSummary) return undefined;
  const rowTop = layout.rowsTop + row * layout.rowHeight - layout.scrollY;
  const geo = barGeometry(
    task,
    rowTop,
    layout.rowHeight,
    layout.geometry.dateToX,
  );
  if (!geo) return undefined;
  const manual = task.mode === 'Manual';
  const milestone = task.isMilestone === true;
  const complete = Math.max(0, Math.min(1, task.complete ?? 0));
  const progressX = geo.left + (geo.right - geo.left + 1) * complete;
  if (
    !manual &&
    !milestone &&
    Math.abs(x - progressX) <= 2.5 &&
    y >= geo.top - 2 &&
    y <= geo.bottom + 2
  )
    return { task, row, zone: 'progress' };
  if (
    !manual &&
    !milestone &&
    x >= geo.right - 3 &&
    x <= geo.right + 4 &&
    y >= geo.top - 2 &&
    y <= geo.bottom + 2
  )
    return { task, row, zone: 'resize' };
  if (x < geo.left || x > geo.right || y < geo.top - 2 || y > geo.bottom + 2)
    return undefined;
  return { task, row, zone: manual ? 'move' : 'link' };
}

export function runGanttCursorFor(
  zone: 'move' | 'link' | 'resize' | 'progress',
): string {
  switch (zone) {
    case 'move':
      return 'move';
    case 'resize':
      return 'ew-resize';
    case 'progress':
      return 'col-resize';
    default:
      return 'default';
  }
}

export function runGanttTipLines(
  this: GanttSheet,
  hit: { task: Task; zone: 'move' | 'link' | 'resize' | 'progress' },
  pointerX: number,
  pointerY: number,
  dragging = false,
): string[] {
  const state = ganttSheetState(this);
  const task = hit.task;
  const fmt = (d?: Date | null): string => {
    if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '';
    const p = (n: number): string => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  const durationText = (): string => {
    const duration = task.duration;
    if (!duration) return '';
    return `${duration.value ?? 0} ${String(duration.unit ?? 'Day').toLowerCase()}${duration.value === 1 ? '' : 's'}`;
  };
  if (hit.zone === 'link' && dragging) {
    const layout = this._chartLayout!;
    const row = Math.floor(
      (pointerY - layout.rowsTop + layout.scrollY) / layout.rowHeight,
    );
    const target = state.projectValue.getTaskByRow(row);
    const to =
      target && target !== task && target.taskNumber !== 0
        ? ` ${target.taskNumber}`
        : '';
    return [
      'Finish to Start Link',
      `From Finish Of: Task ${task.taskNumber}`,
      `To Start Of: Task${to}`,
    ];
  }
  if (hit.zone === 'resize') {
    const layout = this._chartLayout!;
    const day = layout.geometry.dayAt(
      Math.floor(layout.geometry.xToColumn(pointerX)),
    );
    const start = task.startDisplayed ?? task.start;
    const days =
      start instanceof Date
        ? Math.round(
            (Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) -
              Date.UTC(
                start.getFullYear(),
                start.getMonth(),
                start.getDate(),
              )) /
              86400000,
          ) + 1
        : 0;
    return [
      'task',
      `Finish: ${fmt(new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 0, 0))}`,
      `Duration: ${days} days`,
    ];
  }
  if (hit.zone === 'progress') {
    return [
      'progress',
      `Task: ${task.name ?? ''}`,
      `Task Start: ${fmt(task.startDisplayed ?? task.start)}`,
      `Complete Through: ${fmt(task.completeThrough)}`,
      `Duration: ${durationText()}`,
      `% Complete: ${Math.round((task.complete ?? 0) * 100)}%`,
    ];
  }
  if (task.mode === 'Manual')
    return [
      'manualTask',
      `Task Start: ${fmt(task.startDisplayed ?? task.start)}`,
      `Task Finish: ${fmt(task.finishDisplayed ?? task.finish)}`,
    ];
  return [
    'task',
    `Task: ${task.name ?? ''}`,
    `Task Start: ${fmt(task.startDisplayed ?? task.start)}`,
    `Task Finish: ${fmt(task.finishDisplayed ?? task.finish)}`,
    `Duration: ${durationText()}`,
  ];
}
