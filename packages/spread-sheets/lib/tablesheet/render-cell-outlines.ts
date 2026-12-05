import type { WorkbookRenderer } from '../rendering.ts';
import type { TableSheet } from './index.ts';
import { drawOutline } from './render-outline.ts';

export function drawCellOutlines(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  tableSheet: TableSheet,
  z: number,
): void {
  for (const row of renderer.rows)
    for (const col of renderer.cols) {
      const hierarchy = tableSheet._hierarchyOutline(row.index, col.index);
      if (hierarchy?.hasChildren) {
        const x = col.position + hierarchy.offset * z,
          y = row.position + row.size / 2;
        ctx.strokeStyle = '#555';
        ctx.lineWidth = z;
        ctx.beginPath();
        if (hierarchy.collapsed) {
          ctx.moveTo(x, y - 4 * z);
          ctx.lineTo(x + 4 * z, y);
          ctx.lineTo(x, y + 4 * z);
        } else {
          ctx.moveTo(x, y - 2 * z);
          ctx.lineTo(x + 4 * z, y + 2 * z);
          ctx.lineTo(x + 8 * z, y - 2 * z);
        }
        ctx.stroke();
      }
      if (col.index < tableSheet._groupColumnCount()) {
        ctx.fillStyle = 'black';
        ctx.fillRect(
          Math.round(col.position + col.size) - 1,
          row.position,
          1,
          row.size,
        );
        if (tableSheet._groupRowHasOutline(row.index, col.index)) {
          drawOutline(
            ctx,
            col.position + 6 * z,
            row.position + (row.size - 16 * z) / 2,
            z,
            tableSheet._groupOutlineCollapsed(row.index, col.index),
          );
        }
      }
    }
}
