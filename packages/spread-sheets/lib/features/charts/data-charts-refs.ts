import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord, RectLike } from './types.ts';
import { headerEdgesOf } from './chart-space-headers.ts';
import { rectToString } from './refs.ts';

/**
 * TASK 75 r4 (chart-preview probes over 7 selection shapes): a DataChart takes the FIRST line
 * of the selection along the orientation axis as its category dimension and every remaining
 * line as one series. The header edges only decide whether the corner line is excluded from
 * both and whether the series carry a name — `tx` appears only when the selection has headers
 * on BOTH edges (a text top row *and* a text left column). A one-line selection has no
 * category dimension at all. `strDimDir`/`numDimDir` are the orientation (`0` down a column,
 * `1` along a row); a missing `strDim` reports `0`.
 *
 * TASK 75 r5: the header edges are the trial's measured rule (`headerEdgesOf` — a BLANK corner
 * makes BOTH edges headers, otherwise the LAST cell of an edge decides), not "every cell of the
 * edge is text". The blank-corner grid `A1:D4` is exactly the TASK 39 fixture the DataCharts
 * model was first measured on (`strDim $B$1:$D$1`, `numDim $B$2:$D$2`, `tx $A$2`).
 */
export function dataRefsFor(
  rect: RectLike,
  sheetName: string,
  sheet?: Worksheet,
): JsonRecord[] {
  const line = (value: RectLike) => rectToString(value, sheetName);
  if (rect.rowCount === 1 || rect.colCount === 1)
    return [
      {
        name: '',
        category: '',
        value: line(rect),
        dir: rect.rowCount === 1 ? 1 : 0,
      },
    ];
  const edges = sheet ? headerEdgesOf(sheet, rect) : { top: true, left: true };
  const top = edges.top,
    left = edges.left;
  const dataRows = rect.rowCount - (top ? 1 : 0);
  const dataCols = rect.colCount - (left ? 1 : 0);
  const byColumns = dataRows > dataCols;
  const dir = byColumns ? 0 : 1;
  const refs: JsonRecord[] = [];
  if (byColumns) {
    const category = line({
      row: top ? rect.row + 1 : rect.row,
      col: rect.col,
      rowCount: dataRows,
      colCount: 1,
    });
    for (let col = rect.col + 1; col < rect.col + rect.colCount; col++)
      refs.push({
        name: top ? line({ row: rect.row, col, rowCount: 1, colCount: 1 }) : '',
        category,
        value: line({
          row: top ? rect.row + 1 : rect.row,
          col,
          rowCount: dataRows,
          colCount: 1,
        }),
        dir,
      });
    return refs;
  }
  const category = line({
    row: rect.row,
    col: left ? rect.col + 1 : rect.col,
    rowCount: 1,
    colCount: dataCols,
  });
  for (let row = rect.row + 1; row < rect.row + rect.rowCount; row++)
    refs.push({
      name: left ? line({ row, col: rect.col, rowCount: 1, colCount: 1 }) : '',
      category,
      value: line({
        row,
        col: left ? rect.col + 1 : rect.col,
        rowCount: 1,
        colCount: dataCols,
      }),
      dir,
    });
  return refs;
}
