import type { Worksheet } from '../worksheet.ts';
import { Style } from '../primitives.ts';
import { printCellHasContent, printTextAlign } from './cell-content.ts';
import type { PrintTargetContext, RectXYWH } from './target-context.ts';
import type { paintLayout } from './paint-layout.ts';
import { drawCellText } from './paint-cell-text.ts';

export function paintOverflow(
  ctx: PrintTargetContext,
  sheet: Worksheet,
  scale: number,
  area: RectXYWH,
  layout: ReturnType<typeof paintLayout>,
  cellFont: (style: Style) => string,
  pdfText: (
    text: string,
    value: unknown,
    style: Style,
    availWidth: number,
  ) => string,
): void {
  const { rows, columns, colLayout } = layout;
  // Overflow continuations printed from anchor cells outside this page's
  // column band (TASK 117 probe `v2-official-inv.pdf` page 4: `TOTALE …` is
  // painted at a negative offset on the band page its spill reaches, clipped
  // to the printable area).
  if (rows.length && columns.length) {
    const base = columns[0];
    const lastCol = columns[columns.length - 1];
    const xOf = (c: number): number =>
      base.x +
      (colLayout.prefixSum(c) - colLayout.prefixSum(base.index)) * scale;
    const areaRight = area.x + area.width;
    // A neighbouring cell contributes to this band only when its text is
    // wider than the cell itself (a real spill); plain cells fully outside
    // the band must NOT be painted here (probe `v2-official-center.pdf`: the
    // band page carries nothing but the spill tail).
    const spillWidth = (
      row: number,
      col: number,
    ): { text: string; w: number; align: string } | null => {
      const style = sheet.getStyle(row, col) ?? new Style();
      if (style.wordWrap) return null;
      const value = sheet.getValue(row, col);
      const text = pdfText(
        sheet.getText(row, col),
        value,
        style,
        colLayout.getSize(col) * scale,
      );
      if (!text) return null;
      ctx.font = cellFont(style);
      return {
        text,
        w: ctx.measureText(text).width,
        align: printTextAlign(style, value),
      };
    };
    for (const row of rows) {
      for (let c = base.index - 1; c >= 0; c--) {
        const width = colLayout.getSize(c) * scale;
        const x = xOf(c);
        if (!printCellHasContent(sheet, row.index, c)) {
          if (x + width < area.x - 3000) break;
          continue;
        }
        const info = spillWidth(row.index, c);
        if (
          info &&
          info.align !== 'right' &&
          info.w + 4 * scale > width &&
          Math.max(x + width, x + 2 * scale + info.w) >= area.x
        )
          drawCellText(
            ctx,
            info.text,
            sheet.getValue(row.index, c),
            sheet.getStyle(row.index, c) ?? new Style(),
            { x, y: row.y, width, height: row.height },
            sheet,
            scale,
            { row: row.index, col: c, colCount: 1 },
            { left: 0, right: 1 },
            area,
          );
        break;
      }
      for (let c = lastCol.index + 1; c < colLayout.count; c++) {
        const x = xOf(c);
        if (x > areaRight + 3000) break;
        if (!printCellHasContent(sheet, row.index, c)) continue;
        const width = colLayout.getSize(c) * scale;
        const info = spillWidth(row.index, c);
        if (
          info &&
          info.align !== 'left' &&
          info.w + 4 * scale > width &&
          Math.min(x, x + width - 2 * scale - info.w) <= areaRight
        )
          drawCellText(
            ctx,
            info.text,
            sheet.getValue(row.index, c),
            sheet.getStyle(row.index, c) ?? new Style(),
            { x, y: row.y, width, height: row.height },
            sheet,
            scale,
            { row: row.index, col: c, colCount: 1 },
            { left: 1, right: 0 },
            area,
          );
        break;
      }
    }
  }
}
