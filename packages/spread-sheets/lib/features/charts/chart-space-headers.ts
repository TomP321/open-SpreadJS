import type { Worksheet } from '../../worksheet.ts';
import type { RectLike } from './types.ts';
import { parseRanges } from './refs.ts';

/**
 * Trial header/orientation model (TASK 54 probe `.probe/t54/probe-t54-chart-header.json`,
 * 30 measured grid/range combinations through `charts.add` + the chartSpace refs; TASK 53
 * `.probe/t53/probe-chart-bars.json` for the header fixtures):
 *
 * 1. an edge of the selection is a HEADER when
 *    - the corner cell (top-left of the range) is BLANK, which makes BOTH edges headers, or
 *    - the LAST cell of that edge holds text (`D1` for the top row, `A4` for the left column).
 *      Text in the middle of an edge does not count: `B1` alone or `B1+C1` stay headless,
 *      while `D1` alone or `C1+D1` give a header row (measured, `top-partial-*`, `top-B1C1`,
 *      `top-C1D1`, `left-A3-only`, `left-A2A3`, `left-A3A4`).
 * 2. trimming must leave a data region: a one-line selection (`A1:D1`) keeps everything as
 *    data (`single-row`, `single-col`).
 * 3. the series axis is decided by the shape of the DATA region (range minus the header
 *    edges): taller than wide -> every data COLUMN is one series, otherwise every data ROW.
 *    This reproduces the TASK 53 range table (headers on both edges -> the range rule) and the
 *    single-header cases, where the other edge is NOT trimmed (`A1:D4` with only the top row
 *    as header -> 3 row series spanning `$A$2:$D$2` etc.).
 * 4. role of an edge: for row series the top edge carries the categories and the left edge the
 *    series names; for column series it is the other way round. A header that carries names is
 *    not a category header (`wide-left-only`: names `$A$1`,`$A$2`, `cat` absent). With headers
 *    on both edges the corner cell belongs to neither ref.
 * 5. no headers at all -> HEADLESS: no `tx`, no `cat`, every series spans a full row/column.
 * 6. an explicit `dataOrientation` always wins over the shape rule.
 */
export interface HeaderEdges {
  top: boolean;
  left: boolean;
}

export function cellIsText(
  sheet: Worksheet,
  row: number,
  col: number,
): boolean {
  const value = sheet.getValue(row, col);
  return typeof value === 'string' && value.trim() !== '';
}

function cellIsBlank(sheet: Worksheet, row: number, col: number): boolean {
  const value = sheet.getValue(row, col);
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '')
  );
}

export function headerEdgesOf(sheet: Worksheet, rect: RectLike): HeaderEdges {
  /* TASK 109: a qualified rect (`Sheet!A1`) detects its headers on its own sheet. */
  // RectLike omits the optional sheet name carried by qualified parsed rectangles.
  const qualified = (rect as { sheet?: string }).sheet;
  // The sheet host may expose the workbook lookup without declaring it in its structural type.
  if (qualified)
    sheet =
      (
        sheet.parent as
          { getSheetFromName?: (name: string) => Worksheet | null } | undefined
      )?.getSheetFromName?.(qualified) ?? sheet;
  const { row, col, rowCount, colCount } = rect;
  const cornerBlank = cellIsBlank(sheet, row, col);
  const top =
    colCount > 1 && (cornerBlank || cellIsText(sheet, row, col + colCount - 1));
  const left =
    rowCount > 1 && (cornerBlank || cellIsText(sheet, row + rowCount - 1, col));
  if (rowCount - (top ? 1 : 0) <= 0 || colCount - (left ? 1 : 0) <= 0)
    return { top: false, left: false };
  return { top, left };
}

/** Data region of a selection after the measured header edges are taken off. */
export function regionOf(rect: RectLike, edges: HeaderEdges): RectLike {
  return {
    row: rect.row + (edges.top ? 1 : 0),
    col: rect.col + (edges.left ? 1 : 0),
    rowCount: rect.rowCount - (edges.top ? 1 : 0),
    colCount: rect.colCount - (edges.left ? 1 : 0),
  };
}

/**
 * Orientation the trial picks on its own when `charts.add(...)` gets no `dataOrientation`
 * (TASK 53 `.probe/t53/probe-chart-bars.json`, TASK 54 `.probe/t54/probe-t54-chart-header.json`):
 * it is the shape of the DATA REGION, i.e. the selection minus its header edges.
 *
 * | range    | headers        | data region | trial series names            | orientation |
 * | -------- | -------------- | ----------- | ----------------------------- | ----------- |
 * | `A1:B4`  | both (blank A1)| 3x1         | `Sheet1!$B$1`                 | columns (1) |
 * | `A1:C4`  | both           | 3x2         | `$B$1`, `$C$1`                | columns (1) |
 * | `A1:D2`  | both           | 1x3         | `$A$2`                        | rows (0)    |
 * | `A1:D4`  | both           | 3x3         | `$A$2`, `$A$3`, `$A$4`        | rows (0)    |
 * | `A1:D4`  | none (numeric) | 4x4         | - (headless full rows)        | rows (0)    |
 * | `A1:B4`  | none (numeric) | 4x2         | - (headless full columns)     | columns (1) |
 * | `A1:D4`  | top only       | 3x4         | - (`cat $A$1:$D$1`)           | rows (0)    |
 * | `A1:D4`  | left only      | 4x3         | - (`cat $A$1:$A$4`)           | columns (1) |
 * | `A1:B4`  | top only       | 3x2         | `$A$1`, `$B$1`                | columns (1) |
 * | `A1:D2`  | left only      | 2x3         | `$A$1`, `$A$2`                | rows (0)    |
 *
 * i.e. taller than wide -> every data COLUMN becomes a series, otherwise every data ROW does.
 * An explicit `dataOrientation` always wins.
 */
export function autoOrientation(dataRange: string, sheet?: Worksheet): number {
  const rect = parseRanges(dataRange)[0];
  if (!rect) return 0;
  if (!sheet) return rect.rowCount > rect.colCount ? 1 : 0;
  const data = regionOf(rect, headerEdgesOf(sheet, rect));
  return data.rowCount > data.colCount ? 1 : 0;
}
