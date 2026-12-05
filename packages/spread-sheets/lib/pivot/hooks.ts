/**
 * Pivot renderer hooks (TASK 41 item 3).
 * The pivot writes real cell values/styles; this pass adds the decorations
 * the trial draws over them: filter buttons (▾) on header cells and +/−
 * drill buttons on collapsible labels. Registered from src/index.ts via
 * `bindPivotHooks` (same pattern as the slicer host binding).
 */
import type { WorkbookRenderer } from '../rendering.ts';
import { drawPivotDecorations } from './decorations.ts';
export { drawPivotDecorations } from './decorations.ts';
let bound = false;

/** Wrap `WorkbookRenderer.prototype.paint` with the pivot decoration pass. */
export function bindPivotHooks(WorkbookRendererCtor: {
  prototype: {
    paint(): void;
    drawFilterButtons(ctx: CanvasRenderingContext2D): void;
  };
}): void {
  if (bound) return;
  bound = true;
  const prototype = WorkbookRendererCtor.prototype;
  const originalPaint = prototype.paint;
  prototype.paint = function (this: WorkbookRenderer): void {
    originalPaint.call(this);
    const manager = this.sheet?.pivotTables;
    if (manager?._list().length) drawPivotDecorations(this);
  };
}
