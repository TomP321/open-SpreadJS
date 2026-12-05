import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord, RectLike } from './types.ts';
import { headerEdgesOf, regionOf } from './chart-space-headers.ts';
import { rectToString } from './refs.ts';

/** Selection with no header edges (a full row or a full column per series, no `tx`, no `cat`). */
function headlessRefsFor(
  rect: RectLike,
  sheetName: string,
  orientation: number,
): JsonRecord[] {
  const out: JsonRecord[] = [];
  if (orientation === 1) {
    for (let j = 0; j < rect.colCount; j++)
      out.push({
        name: '',
        category: '',
        value: rectToString(
          {
            row: rect.row,
            col: rect.col + j,
            rowCount: rect.rowCount,
            colCount: 1,
          },
          sheetName,
        ),
      });
    return out;
  }
  for (let i = 0; i < rect.rowCount; i++)
    out.push({
      name: '',
      category: '',
      value: rectToString(
        {
          row: rect.row + i,
          col: rect.col,
          rowCount: 1,
          colCount: rect.colCount,
        },
        sheetName,
      ),
    });
  return out;
}

/**
 * Series references of a selection under the measured model. `data` is the (possibly trimmed)
 * data region, `names` is the edge that carries the series names (`null` = no name header),
 * `categories` the edge that carries the categories (`null` = no category header); with headers
 * on both edges the corner cell is excluded from both refs (`corner-blank`, `tails-both`).
 */
function edgeRefsFor(
  data: RectLike,
  sheetName: string,
  orientation: number,
  nameEdge: RectLike | null,
  categoryEdge: RectLike | null,
): JsonRecord[] {
  const cell = (row: number, col: number) =>
    rectToString({ row, col, rowCount: 1, colCount: 1 }, sheetName);
  const line = (row: number, col: number, rowCount: number, colCount: number) =>
    rectToString({ row, col, rowCount, colCount }, sheetName);
  const out: JsonRecord[] = [];
  if (orientation === 1) {
    for (let j = 0; j < data.colCount; j++)
      out.push({
        name: nameEdge ? cell(nameEdge.row, nameEdge.col + j) : '',
        category: categoryEdge
          ? line(categoryEdge.row, categoryEdge.col, categoryEdge.rowCount, 1)
          : '',
        value: line(data.row, data.col + j, data.rowCount, 1),
      });
    return out;
  }
  for (let i = 0; i < data.rowCount; i++)
    out.push({
      name: nameEdge ? cell(nameEdge.row + i, nameEdge.col) : '',
      category: categoryEdge
        ? line(categoryEdge.row, categoryEdge.col, 1, categoryEdge.colCount)
        : '',
      value: line(data.row + i, data.col, 1, data.colCount),
    });
  return out;
}

export function refsFor(
  rect: RectLike,
  sheetName: string,
  orientation: number,
  sheet?: Worksheet,
  explicitOrientation = false,
): JsonRecord[] {
  const edges = sheet ? headerEdgesOf(sheet, rect) : { top: true, left: true };
  const data = regionOf(rect, edges);
  if (!edges.top && !edges.left) {
    // Headless grids never eat a header line: the selection bounds every series.
    return headlessRefsFor(
      rect,
      sheetName,
      explicitOrientation ? orientation : Number(rect.rowCount > rect.colCount),
    );
  }
  const axis = explicitOrientation
    ? orientation
    : Number(data.rowCount > data.colCount);
  const both = edges.top && edges.left;
  const topEdge: RectLike = {
    row: rect.row,
    col: both ? rect.col + 1 : rect.col,
    rowCount: 1,
    colCount: both ? rect.colCount - 1 : rect.colCount,
  };
  const leftEdge: RectLike = {
    row: both ? rect.row + 1 : rect.row,
    col: rect.col,
    rowCount: both ? rect.rowCount - 1 : rect.rowCount,
    colCount: 1,
  };
  const topHeader = edges.top ? topEdge : null;
  const leftHeader = edges.left ? leftEdge : null;
  return edgeRefsFor(
    data,
    sheetName,
    axis,
    axis === 1 ? topHeader : leftHeader,
    axis === 1 ? leftHeader : topHeader,
  );
}
