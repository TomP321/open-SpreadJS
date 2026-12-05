import type { Worksheet } from '../worksheet.ts';
import type { PrintInfo } from './print-info.ts';
import { Style } from '../primitives.ts';
import { resolveColor } from '../colors.ts';
import type { PrintTargetContext, RectXYWH } from './target-context.ts';
import { drawBorders } from './paint-borders.ts';
import { drawCellText } from './paint-cell-text.ts';
import type { paintLayout } from './paint-layout.ts';

export function paintCellGrid(
  ctx: PrintTargetContext,
  sheet: Worksheet,
  pi: PrintInfo,
  scale: number,
  area: RectXYWH,
  layout: ReturnType<typeof paintLayout>,
  pdfText: (
    text: string,
    value: unknown,
    style: Style,
    availWidth: number,
  ) => string,
): void {
  const { rows, columns, contentRight, contentBottom } = layout;
  if (pi.showGridLine() && rows.length && columns.length) {
    ctx.fillStyle = resolveColor(sheet.options.gridline.color);
    const top = rows[0].y,
      left = columns[0].x;
    for (const col of columns)
      ctx.fillRect(
        Math.round(col.x + col.width) - 1,
        top,
        1,
        contentBottom - top,
      );
    for (const row of rows)
      ctx.fillRect(
        left,
        Math.round(row.y + row.height) - 1,
        contentRight - left,
        1,
      );
  }
  for (const row of rows)
    for (const col of columns) {
      const style = sheet.getStyle(row.index, col.index);
      const back = style?.backColor
        ? resolveColor(String(style.backColor))
        : '';
      if (back && back !== 'transparent') {
        ctx.fillStyle = back;
        ctx.fillRect(col.x, row.y, col.width, row.height);
      }
    }
  for (const row of rows) {
    for (const col of columns) {
      const style = sheet.getStyle(row.index, col.index) ?? new Style();
      const span = sheet.getSpan(row.index, col.index);
      if (span && (span.row !== row.index || span.col !== col.index)) continue;
      const rect: RectXYWH = {
        x: col.x,
        y: row.y,
        width: span ? spanColumnsWidth(columns, span) : col.width,
        height: span ? spanRowsHeight(rows, span) : row.height,
      };
      const text = pdfText(
        sheet.getText(row.index, col.index),
        sheet.getValue(row.index, col.index),
        style,
        rect.width,
      );
      if (text)
        drawCellText(
          ctx,
          text,
          sheet.getValue(row.index, col.index),
          style,
          rect,
          sheet,
          scale,
          {
            row: row.index,
            col: col.index,
            colCount: span ? span.colCount : 1,
          },
          undefined,
          area,
        );
      if (pi.showBorder()) drawBorders(ctx, style, rect, scale);
    }
  }
}

function spanColumnsWidth(
  columns: { index: number; x: number; width: number }[],
  span: { col: number; colCount: number },
): number {
  const first = columns.find((c) => c.index === span.col);
  if (!first) return 0;
  let end = first.x + first.width;
  for (let i = 1; i < span.colCount; i++) {
    const next = columns.find((c) => c.index === span.col + i);
    if (next) end = Math.max(end, next.x + next.width);
  }
  return end - first.x;
}
function spanRowsHeight(
  rows: { index: number; y: number; height: number }[],
  span: { row: number; rowCount: number },
): number {
  const first = rows.find((r) => r.index === span.row);
  if (!first) return 0;
  let end = first.y + first.height;
  for (let i = 1; i < span.rowCount; i++) {
    const next = rows.find((r) => r.index === span.row + i);
    if (next) end = Math.max(end, next.y + next.height);
  }
  return end - first.y;
}
