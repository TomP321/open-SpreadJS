import type { WorkbookRenderer } from '../rendering.ts';
import type { TableSheet } from './index.ts';
import { drawColumnHeaders } from './render-column-headers.ts';
import { drawCellOutlines } from './render-cell-outlines.ts';
import { drawRowHeaders } from './render-row-headers.ts';

export { drawTableSheetBand } from './render-band.ts';

export function drawTableSheetHeaders(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
): void {
  const sheet = renderer.sheet!;
  const z = renderer.zoom;
  // The header dispatcher calls this only for sheets marked _isTableSheet.
  const tableSheet = sheet as TableSheet;
  ctx.save();
  drawColumnHeaders(renderer, ctx, tableSheet, z);
  drawCellOutlines(renderer, ctx, tableSheet, z);
  drawRowHeaders(renderer, ctx, tableSheet, z);
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, renderer.headerWidth, renderer.headerHeight);
  ctx.fillStyle = '#c4c4c4';
  ctx.beginPath();
  ctx.moveTo(renderer.headerWidth - 4, 4);
  ctx.lineTo(renderer.headerWidth - 4, renderer.headerHeight - 4);
  ctx.lineTo(
    renderer.headerWidth - renderer.headerHeight + 4,
    renderer.headerHeight - 4,
  );
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.fillRect(renderer.headerWidth - 1, 0, 1, renderer.headerHeight);
  ctx.fillRect(
    0,
    renderer.headerHeight - ('_isGanttSheet' in sheet ? 0 : 1),
    renderer.headerWidth,
    1,
  );
  ctx.restore();
}
