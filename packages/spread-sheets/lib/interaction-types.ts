import { Range } from './primitives.ts';
export interface Cell {
  row: number;
  col: number;
}

export interface Drag {
  kind: 'select' | 'resizeRow' | 'resizeCol' | 'fill' | 'move' | 'resizeTable';
  start: Cell;
  range: Range;
  initial: number;
  startPixel: number;
  last: Cell;
  table?: string;
  original?: Range;
  extend?: boolean;
}

/** One Gantt chart taskbar hit: the task and the interaction zone under the pointer. */
export interface GanttHit {
  task: unknown;
  zone: 'move' | 'link' | 'resize' | 'progress';
}

/** The GanttSheet members the chart interaction uses (structural to avoid an import cycle). */
export interface GanttChartApi {
  _ganttChartHit(
    x: number,
    y: number,
  ): { task: unknown; row: number; zone: GanttHit['zone'] } | undefined;
  _ganttCursorFor(zone: GanttHit['zone']): string;
  _ganttTipLines(
    hit: GanttHit,
    pointerX: number,
    pointerY: number,
    dragging?: boolean,
  ): string[];
  _applyGanttDrag(hit: GanttHit, fromX: number, toX: number, toY: number): void;
  _chartPreview?: { task: unknown; x: number; y: number } | undefined;
}

export interface GridHit extends Cell {
  sheetArea: number;
}
