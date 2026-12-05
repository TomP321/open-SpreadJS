import type { Worksheet } from '../worksheet.ts';

/** @internal Worksheet members the painter uses; mounted by the feature modules (TASK 80 seam). */
interface WorksheetPaintHooks {
  validationRecords: unknown[];
  _renderValue(row: number, col: number): unknown;
  _paintChart(renderer: unknown, ctx: CanvasRenderingContext2D): void;
  _ganttTextNudge?(row: number): number;
  _isGanttSheet?: boolean;
}
// Feature modules install these internal hooks on the original sheet; a structural cast
// preserves its identity and avoids an adapter allocation in the paint loop.
export const paintHooks = (sheet: Worksheet): WorksheetPaintHooks =>
  sheet as unknown as WorksheetPaintHooks;
