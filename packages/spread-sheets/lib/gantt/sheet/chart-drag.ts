import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { type Task } from '../project.ts';
import { addWorkingTime, workDayLength } from '../work-time.ts';
import { barGeometry } from '../view/arrows.ts';

export function runApplyGanttDrag(
  this: GanttSheet,
  hit: { task: Task; zone: 'move' | 'link' | 'resize' | 'progress' },
  fromX: number,
  toX: number,
  toY: number,
): void {
  const state = ganttSheetState(this);
  const layout = this._chartLayout;
  if (!layout) return;
  const task = hit.task;
  switch (hit.zone) {
    case 'move': {
      const days = Math.floor((toX - fromX) / layout.geometry.dayWidth);
      const start = task.start;
      if (days !== 0 && start instanceof Date) {
        task.start = new Date(
          start.getFullYear(),
          start.getMonth(),
          start.getDate() + days,
          start.getHours(),
          start.getMinutes(),
        );
      }
      break;
    }
    case 'resize': {
      // Trial-observed: a resize applies the pointer's pixel offset to the finish as *working
      // time*, truncated to whole hours — a 70px grab at 46.4px/day adds 1.51 days = 12 work
      // hours, landing an 17:00 finish on Friday 12:00 (8-12/13-17 day); the finish setter
      // turns the new finish back into a fractional `4.5 Day` duration for an automatic task.
      const finish = task.finish;
      if (finish instanceof Date && !Number.isNaN(finish.getTime())) {
        const workDayMs = workDayLength(state.projectValue.calendar, finish);
        const days = (toX - fromX) / layout.geometry.dayWidth;
        const hours = Math.floor((Math.abs(days) * workDayMs) / 3600000);
        const ms = (days < 0 ? -1 : 1) * hours * 3600000;
        if (ms !== 0)
          task.finish = addWorkingTime(state.projectValue.calendar, finish, ms);
      }
      break;
    }
    case 'progress': {
      const rowTop =
        layout.rowsTop +
        Math.floor((toY - layout.rowsTop + layout.scrollY) / layout.rowHeight) *
          layout.rowHeight -
        layout.scrollY;
      const geometry = barGeometry(
        task,
        rowTop,
        layout.rowHeight,
        layout.geometry.dateToX,
      );
      if (geometry)
        task.complete = Math.max(
          0,
          Math.min(
            1,
            Math.round(
              ((toX - geometry.left) / (geometry.right - geometry.left + 1)) *
                100,
            ) / 100,
          ),
        );
      break;
    }
    default: {
      const row = Math.floor(
        (toY - layout.rowsTop + layout.scrollY) / layout.rowHeight,
      );
      const target = state.projectValue.getTaskByRow(row);
      if (target && target !== task && target.taskNumber !== 0) {
        try {
          state.projectValue.addDependency({
            fromTaskNumber: task.taskNumber,
            toTaskNumber: target.taskNumber,
            type: 'FS',
          });
        } catch {
          // The trial silently drops a link the model rejects (cycle, self, ancestor).
        }
      }
    }
  }
  this.rebuildGrid();
}
