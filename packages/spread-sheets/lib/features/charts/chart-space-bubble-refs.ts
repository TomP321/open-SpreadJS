import type { JsonRecord, RectLike } from './types.ts';
import { rectToString } from './refs.ts';

/**
 * Bubble series consume TWO data lines each (trial-observed): the series row
 * provides y-values, the NEXT row provides the bubble sizes. The last series
 * without a size row falls back to literal 1s.
 */
export function bubbleRefsFor(
  rect: RectLike,
  sheetName: string,
  orientation: number,
): JsonRecord[] {
  const out: JsonRecord[] = [];
  const rows = rect.rowCount,
    cols = rect.colCount;
  /* Trial (TASK 75 sweep, `bubbleChart` over the single cell B2): a one-cell selection still
   * gets ONE series — the cell is the y reference, there is no x reference at all and the
   * bubble sizes fall back to the literal `1`. */
  if (rows === 1 && cols === 1)
    return [
      {
        name: '',
        category: '',
        value: rectToString(rect, sheetName),
        size: null,
      },
    ];
  if (orientation === 1) {
    for (let j = 1; j < cols; j += 2)
      out.push({
        name: rectToString(
          { row: rect.row, col: rect.col + j, rowCount: 1, colCount: 1 },
          sheetName,
        ),
        category: rectToString(
          { row: rect.row + 1, col: rect.col, rowCount: rows - 1, colCount: 1 },
          sheetName,
        ),
        value: rectToString(
          {
            row: rect.row + 1,
            col: rect.col + j,
            rowCount: rows - 1,
            colCount: 1,
          },
          sheetName,
        ),
        size:
          j + 1 < cols
            ? rectToString(
                {
                  row: rect.row + 1,
                  col: rect.col + j + 1,
                  rowCount: rows - 1,
                  colCount: 1,
                },
                sheetName,
              )
            : null,
      });
    return out;
  }
  for (let i = 1; i < rows; i += 2)
    out.push({
      name: rectToString(
        { row: rect.row + i, col: rect.col, rowCount: 1, colCount: 1 },
        sheetName,
      ),
      category: rectToString(
        { row: rect.row, col: rect.col + 1, rowCount: 1, colCount: cols - 1 },
        sheetName,
      ),
      value: rectToString(
        {
          row: rect.row + i,
          col: rect.col + 1,
          rowCount: 1,
          colCount: cols - 1,
        },
        sheetName,
      ),
      size:
        i + 1 < rows
          ? rectToString(
              {
                row: rect.row + i + 1,
                col: rect.col + 1,
                rowCount: 1,
                colCount: cols - 1,
              },
              sheetName,
            )
          : null,
    });
  return out;
}
