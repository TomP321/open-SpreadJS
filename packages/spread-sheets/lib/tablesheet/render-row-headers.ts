import type { WorkbookRenderer } from '../rendering.ts';
import type { TableSheet } from './index.ts';
import { drawOutline } from './render-outline.ts';
import { cachedImage } from '../features/image-cache.ts';

export function drawRowHeaders(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  tableSheet: TableSheet,
  z: number,
): void {
  const sheet = tableSheet;
  ctx.font = `${14.6667 * z}px Calibri`;
  for (const row of renderer.rows) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, row.min, renderer.headerWidth, row.max - row.min);
    ctx.clip();
    ctx.fillStyle = 'white';
    ctx.fillRect(0, row.position, renderer.headerWidth, row.size);
    ctx.fillStyle = '#000';
    // Gantt: the rowhdr line of a row is the boundary pixel shared with the grid (its top edge,
    // already drawn for row 0 by the corner border); plain TableSheets keep the in-cell bottom edge.
    if ('_isGanttSheet' in sheet)
      ctx.fillRect(0, row.position, renderer.headerWidth, 1);
    else ctx.fillRect(0, row.position + row.size - 1, renderer.headerWidth, 1);
    ctx.fillRect(renderer.headerWidth - 1, row.position, 1, row.size);
    ctx.fillStyle = '#305f9b';
    const headerValue = String(sheet.getValue(row.index, 0, 2) ?? '');
    // The trial paints the trailing add-new row's star grey (#666/#7c7c7c measured), not the blue
    // it uses for row numbers.
    if (headerValue === '*') ctx.fillStyle = '#666666';
    ctx.fillText(
      headerValue,
      renderer.headerWidth / 2,
      row.position + row.size / 2,
    );
    for (const level of tableSheet._groupHeaderOutlineLevels(row.index)) {
      drawOutline(
        ctx,
        (14 + 32 * level) * z,
        row.position + (row.size - 16 * z) / 2,
        z,
        tableSheet._groupHeaderOutlineCollapsed(row.index, level),
      );
    }
    tableSheet.rowActionOptions().forEach((_action, index) => {
      const action = tableSheet._rowAction(row.index, index);
      if (!action || typeof action.icon !== 'string') return;
      const image = cachedImage(action.icon, () => sheet._invalidate());
      const size = action.size * z;
      if (image?.naturalWidth)
        ctx.drawImage(
          image,
          2 * z + index * 18 * z,
          row.position + (row.size - size) / 2,
          size,
          size,
        );
    });
    ctx.restore();
  }
}
