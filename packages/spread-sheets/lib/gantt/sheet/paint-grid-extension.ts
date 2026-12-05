import type { GanttSheet } from './index.ts';
import { ganttSheetState } from './state.ts';
import type { GanttRenderer } from './types.ts';

export function paintGridExtension(
  this: GanttSheet,
  renderer: GanttRenderer,
  ctx: CanvasRenderingContext2D,
  splitter: number,
  taskRows: number,
  rowHeight: number,
  scrollY: number,
  addNew: boolean,
  zoom: number,
  headerWidth: number,
  headerHeight: number,
): void {
  const state = ganttSheetState(this);
  ctx.save();
  // The 1px black splitter between the task grid and the chart spans the viewport height.
  ctx.fillStyle = '#000000';
  ctx.fillRect(splitter, 0, 1, renderer.viewHeight);

  // Grid extension: the empty add-new row band (white, black cell edges, plain dropdown
  // arrows in the date columns) and its row-header star.
  const bandTop = Math.round(headerHeight + taskRows * rowHeight - scrollY);
  if (addNew && bandTop < renderer.viewHeight) {
    const bandBottom = Math.min(
      bandTop + Math.round(rowHeight),
      renderer.viewHeight,
    );
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, bandTop, splitter, bandBottom - bandTop);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, bandTop, splitter, 1); // closes the last task row (the trial's row edge at bandTop)
    for (let col = 0; col <= state.columnsValue.length; col++) {
      // The trial's band edges sit on the same pixel as the data cell edges (line at left+width-1).
      const edge =
        Math.round(
          headerWidth +
            this._columnLayout().prefixSum(col) * zoom -
            renderer.scrollX * zoom,
        ) - 1;
      if (edge >= 0 && edge < splitter)
        ctx.fillRect(edge, bandTop, 1, bandBottom - bandTop);
    }
    const center = bandTop + Math.round(rowHeight / 2);
    if (center > bandTop && center < bandBottom)
      state._paintAddNewStar(
        ctx,
        Math.round(headerWidth / 2) - 1,
        center,
        zoom,
      );
    if (bandBottom < renderer.viewHeight) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, bandBottom, splitter, 1);
      state._paintAddNewButtons(ctx, headerWidth, center, zoom);
    }
  }
  ctx.restore();
}
