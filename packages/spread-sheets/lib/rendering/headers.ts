import { drawTableSheetHeaders } from '../tablesheet/rendering.ts';
import { columnLabel, fontMetrics } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawHeaders(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
): void {
  const s = renderer.sheet!,
    selections = s.getSelections();
  if ('_isTableSheet' in s) {
    drawTableSheetHeaders(renderer, ctx);
    return;
  }
  // TASK 56 (`t56-sel` probe): header marking is pure membership in the STORED selection —
  // merged-span expansion belongs to the selection state itself (sheet-selection.ts), like the trial.
  const marks = selections;
  const baseFont = Number((14.6667 * renderer.zoom).toFixed(4));
  ctx.font = `${baseFont}px Calibri`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  const columnBandTop = renderer.colGutter;
  const columnBandHeight = Math.max(
    0,
    renderer.headerHeight - renderer.colGutter,
  );
  const rowBandLeft = renderer.rowGutter;
  const rowBandWidth = Math.max(0, renderer.headerWidth - renderer.rowGutter);
  for (const col of renderer.cols)
    if (renderer.headerHeight) {
      const selected = marks.some(
        (r) =>
          r.col === -1 ||
          (col.index >= r.col && col.index < r.col + r.colCount),
      );
      ctx.save();
      ctx.beginPath();
      ctx.rect(col.min, 0, col.max - col.min, renderer.headerHeight);
      ctx.clip();
      ctx.fillStyle = selected ? '#e1e1e1' : 'white';
      ctx.fillRect(col.position, columnBandTop, col.size, columnBandHeight);
      ctx.fillStyle = '#e1e6e1';
      ctx.fillRect(
        Math.round(col.position + col.size) - 1,
        columnBandTop,
        1,
        columnBandHeight,
      );
      ctx.fillStyle = '#ababab';
      ctx.fillRect(col.position, renderer.headerHeight - 1, col.size, 1);
      if (selected) {
        ctx.fillStyle = '#217346';
        ctx.fillRect(
          col.position - 1,
          renderer.headerHeight - 2,
          col.size + 1,
          2,
        );
      }
      ctx.fillStyle = selected ? '#217346' : '#444';
      ctx.font = `${selected ? 'bold ' : ''}${baseFont}px Calibri`;
      const text = s.getValue(0, col.index, 1);
      const headerFilter = s.rowFilter();
      let headerLabelWidth = col.size;
      if (headerFilter && headerFilter.range && headerFilter.range.row === 0) {
        // TASK 155 item 6: only a filter starting at row 0 lives in the column header (and only then
        // does the header text make room for its button); a filter starting lower paints its buttons
        // in the sheet rows, so the header keeps its full width.
        const index = col.index - headerFilter.range.col;
        if (
          index >= 0 &&
          index < headerFilter.range.colCount &&
          headerFilter.filterButtonVisible(col.index) !== false
        )
          headerLabelWidth -= Math.min(18, col.size - 4) + 2;
      }
      ctx.fillText(
        text == null ? columnLabel(col.index) : String(text),
        col.position + headerLabelWidth / 2 - 0.5,
        columnBandTop +
          fontMetrics(ctx.font).baseline +
          (columnBandHeight - fontMetrics(ctx.font).height - 3) / 2,
      );
      ctx.restore();
    }
  for (const row of renderer.rows)
    if (renderer.headerWidth) {
      const selected = marks.some(
        (r) =>
          r.row === -1 ||
          (row.index >= r.row && row.index < r.row + r.rowCount),
      );
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, row.min, renderer.headerWidth, row.max - row.min);
      ctx.clip();
      ctx.fillStyle = selected ? '#e1e1e1' : 'white';
      ctx.fillRect(rowBandLeft, row.position, rowBandWidth, row.size);
      ctx.fillStyle = '#e1e6e1';
      ctx.fillRect(
        rowBandLeft,
        Math.round(row.position + row.size) - 1,
        rowBandWidth,
        1,
      );
      ctx.fillStyle = '#ababab';
      ctx.fillRect(renderer.headerWidth - 1, row.position, 1, row.size);
      if (selected) {
        ctx.fillStyle = '#217346';
        ctx.fillRect(
          renderer.headerWidth - 2,
          row.position - 1,
          2,
          row.size + 1,
        );
      }
      ctx.fillStyle = selected ? '#217346' : '#444';
      ctx.font = `${selected ? 'bold ' : ''}${baseFont}px Calibri`;
      const text = s.getValue(row.index, 0, 2);
      ctx.fillText(
        text == null ? String(row.index + 1) : String(text),
        rowBandLeft + rowBandWidth / 2 - 0.5,
        row.position +
          fontMetrics(ctx.font).baseline +
          (row.size - fontMetrics(ctx.font).height - 3) / 2,
      );
      ctx.restore();
    }
  if (renderer.headerWidth && renderer.headerHeight) {
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, renderer.headerWidth - 1, renderer.headerHeight - 1);
    ctx.fillStyle = '#e1e1e1';
    ctx.beginPath();
    if (renderer.rowGutter || renderer.colGutter) {
      const bandHeight = Math.max(
        0,
        renderer.headerHeight - renderer.colGutter,
      );
      ctx.moveTo(renderer.headerWidth - 4, columnBandTop + 2);
      ctx.lineTo(renderer.headerWidth - 4, columnBandTop + bandHeight - 3);
      ctx.lineTo(
        renderer.headerWidth - 4 - (bandHeight - 6),
        columnBandTop + bandHeight - 3,
      );
    } else {
      ctx.moveTo(renderer.headerWidth - 3, 2);
      ctx.lineTo(renderer.headerWidth - 3, renderer.headerHeight - 3);
      ctx.lineTo(
        renderer.headerWidth - renderer.headerHeight + 2,
        renderer.headerHeight - 3,
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ababab';
    ctx.fillRect(renderer.headerWidth - 1, 0, 1, renderer.headerHeight);
    if (renderer.rowGutter)
      ctx.fillRect(0, renderer.headerHeight - 1, renderer.headerWidth, 1);
  }
  if (renderer.colGutter) {
    ctx.fillStyle = '#ababab';
    ctx.fillRect(0, renderer.colGutter - 1, renderer.viewWidth, 1);
  }
  if (renderer.rowGutter) {
    ctx.fillStyle = '#ababab';
    ctx.fillRect(renderer.rowGutter - 1, 0, 1, renderer.viewHeight);
  }
  if (s.rowOutlines._hasAny() || s.columnOutlines._hasAny())
    renderer.drawOutlines(ctx);
}
