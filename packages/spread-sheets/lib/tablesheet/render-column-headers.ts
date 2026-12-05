import type { WorkbookRenderer } from '../rendering.ts';
import type { TableSheet } from './index.ts';
import { drawOutline } from './render-outline.ts';

export function drawColumnHeaders(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  tableSheet: TableSheet,
  z: number,
): void {
  const sheet = tableSheet;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // The Gantt trial paints its column headers in regular (not bold) 11pt (measured width).
  ctx.font =
    '_isGanttSheet' in sheet
      ? `${14.6667 * z}px Calibri`
      : `bold ${14.6667 * z}px Calibri`;
  for (const col of renderer.cols) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(col.min, 0, col.max - col.min, renderer.headerHeight);
    ctx.clip();
    const count = sheet.getRowCount(1);
    let top = 0;
    let foreground = '#305f9b';
    for (let row = 0; row < count; row++) {
      const height = (sheet.getRowHeight(row, 1) ?? 30) * z;
      const span = sheet.getSpan(row, col.index, 1);
      if (span && row !== span.row) {
        top += height;
        continue;
      }
      const anchor = span?.col ?? col.index;
      let left = col.position;
      for (let index = anchor; index < col.index; index++) {
        if (sheet.getColumnVisible(index))
          left -= (sheet.getColumnWidth(index) ?? 0) * z;
      }
      let width = col.size;
      let cellHeight = height;
      if (span) {
        width = 0;
        cellHeight = 0;
        for (let index = anchor; index < anchor + span.colCount; index++) {
          if (sheet.getColumnVisible(index))
            width += (sheet.getColumnWidth(index) ?? 0) * z;
        }
        for (let index = row; index < row + span.rowCount; index++) {
          if (sheet.getRowVisible(index, 1))
            cellHeight += (sheet.getRowHeight(index, 1) ?? 30) * z;
        }
      }
      const style = sheet.getActualStyle(row, anchor, 1);
      const background =
        typeof style.backColor === 'string' ? style.backColor : 'white';
      foreground =
        typeof style.foreColor === 'string' ? style.foreColor : '#305f9b';
      ctx.fillStyle = background;
      ctx.fillRect(left, top, width, cellHeight);
      ctx.fillStyle = '#000';
      ctx.fillRect(left + width - 1, top, 1, cellHeight);
      // Gantt headers close with a black edge one pixel lower (the row lines of the grid below
      // sit on the first pixel of the next row, and the header border joins them there).
      const gantt = '_isGanttSheet' in sheet;
      // Plain TableSheets close the header band with the same blue row line the data rows use
      // (trial #4f81bd at y29 over the data columns; the rowhdr keeps its black edge).
      if (gantt) ctx.fillStyle = '#000';
      else if (count === 1) ctx.fillStyle = '#4d89ce';
      else ctx.fillStyle = '#5b9bd5';
      ctx.fillRect(left, top + cellHeight - (gantt ? 0 : 1), width, 1);
      ctx.fillStyle = foreground;
      // Trial centre offset: the caption sits 10.5px left of the column centre (a 21px button reserve).
      const buttonWidth = gantt ? 21 : 16;
      ctx.fillText(
        String(sheet.getValue(row, anchor, 1) ?? ''),
        left + (width - (row === count - 1 ? buttonWidth * z : 0)) / 2,
        top + cellHeight / 2 + (gantt ? 1 : 0),
      );
      top += height;
    }
    if (
      col.index < tableSheet._groupColumnCount() &&
      tableSheet._groupColumnHasOutline(col.index)
    ) {
      drawOutline(
        ctx,
        col.position + 6 * z,
        (renderer.headerHeight - 16 * z) / 2,
        z,
        tableSheet._groupHeaderCollapsed(col.index),
      );
    }
    // Trial box (measured): 18x17 px with its right edge 2px inside the column edge; plain
    // TableSheets keep the 18x17 box at 18px from the edge.
    const ganttButton = '_isGanttSheet' in sheet;
    const x = col.position + col.size - (ganttButton ? 19 : 18) * z,
      y = renderer.headerHeight - 18 * z;
    ctx.strokeStyle = '#c4c4c4';
    ctx.strokeRect(x + 0.5, y + 0.5, (ganttButton ? 17 : 16) * z, 16 * z);
    ctx.fillStyle = foreground;
    ctx.beginPath();
    // Trial glyph: 5-row arrow, top edge on y+6 and tip on y+10 (rows 28..32 of the 40px header).
    ctx.moveTo(x + 4 * z, y + 6 * z);
    ctx.lineTo(x + 12 * z, y + 6 * z);
    ctx.lineTo(x + 8 * z, y + 11 * z);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
