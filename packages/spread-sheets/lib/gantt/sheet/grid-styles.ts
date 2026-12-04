import { ganttSheetState } from './state.ts';
import type { GanttSheet } from './index.ts';
import { Style } from '../../primitives.ts';

export function runRebuildGrid(this: GanttSheet): void {
    const state = ganttSheetState(this);
    const rows = state.boundView ? state.projectValue.count : 0;
    state.gridRows = rows;
    this.setRowCount(rows);
    this.setColumnCount(state.columnsValue.length);
    for (const [index, column] of state.columnsValue.entries()) this.setColumnWidth(index, column.width);
    state._applyGridStyles();
    this._invalidate();
  }

export function runApplyGridStyles(this: GanttSheet): void {
    const state = ganttSheetState(this);
    const rows = state.projectValue.count;
    if (rows > 2000) return;
    for (let row = 0; row < rows; row++) {
      const task = state.projectValue.getTaskByRow(row);
      if (row === 0 || (task && task.isSummary)) {
        const style = new Style();
        style.font = row === 0 ? 'bold 16px Calibri' : 'bold 11pt Calibri';
        for (let col = 0; col < state.columnsValue.length; col++) this.setStyle(row, col, style, 3);
      }
    }
  }
