import { View } from '../../data/index.ts';
import { Project, type Task } from '../project.ts';
import { type IGanttSheetOptions } from '../appearance.ts';
import { type GanttColumn } from './types.ts';
import type { GanttSheet } from './index.ts';

export interface GanttSheetState {
  projectValue: Project;
  boundView?: View;
  viewUnsubscribe?: () => void;
  ganttOptions: IGanttSheetOptions;
  columnsValue: GanttColumn[];
  gridRows: number;
  _taskbarColumnWidth: number;
  importFromView(dataView: View, defaultMode: 'Auto' | 'Manual'): void;
  importValue(field: string, raw: unknown): unknown;
  _applyGridStyles(): void;
  _formatFieldRaw(task: Task, field: string): unknown;
  _visualRowCount(): number;
  _paintAddNewStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    zoom: number,
  ): void;
  _paintAddNewButtons(
    ctx: CanvasRenderingContext2D,
    headerWidth: number,
    centerY: number,
    zoom: number,
  ): void;
}

// The view lists the existing private members used by the extracted implementation.
// It is the same receiver, not a copy: the class keeps its private declarations and prototype.
export function ganttSheetState(value: GanttSheet): GanttSheetState {
  return value as unknown as GanttSheetState;
}
