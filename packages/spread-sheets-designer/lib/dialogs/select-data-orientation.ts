import type { DesignerApi as Designer } from '../designer-api.ts';
import type {
  SelectDataDraft,
  SelectDataSeriesDraft,
} from './select-data-types.ts';
import type { GC } from '@mescius/spread-sheets';
import { refBounds, sheetOf, A1 } from './select-data-references.ts';

/** The data rectangle the chart plots (the union of the series and the category range). */
function dataBounds(
  designer: Designer,
  data: SelectDataDraft,
): {
  sheet: GC.Spread.Sheets.Worksheet;
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
} | null {
  const ranges = [
    data.range,
    ...(data.series ?? []).map((item) => item.values),
    data.categoryRange,
  ];
  for (const ref of ranges) {
    const bounds = refBounds(ref);
    if (!bounds) continue;
    const sheet = sheetOf(designer, bounds.sheet);
    if (!sheet) continue;
    const category = refBounds(data.categoryRange);
    const firstRow = category ? Math.min(category.row, bounds.row) : bounds.row;
    const firstCol = category ? Math.min(category.col, bounds.col) : bounds.col;
    const lastRow = Math.max(
      firstRow,
      bounds.row + bounds.rowCount - 1,
      ...(data.series ?? []).map((item) => {
        const b = refBounds(item.values);
        return b ? b.row + b.rowCount - 1 : firstRow;
      }),
    );
    const lastCol = Math.max(
      firstCol,
      bounds.col + bounds.colCount - 1,
      ...(data.series ?? []).map((item) => {
        const b = refBounds(item.values);
        return b ? b.col + b.colCount - 1 : firstCol;
      }),
    );
    return {
      sheet,
      row: firstRow,
      col: firstCol,
      rowCount: lastRow - firstRow + 1,
      colCount: lastCol - firstCol + 1,
    };
  }
  return null;
}

/** Series after the orientation flip: columns become the series, rows the categories (or back). */
export function flippedSeries(
  designer: Designer,
  data: SelectDataDraft,
): SelectDataSeriesDraft[] {
  const bounds = dataBounds(designer, data);
  if (!bounds) return data.series ?? [];
  const rowsFirst = data.rowsAsSeries !== false;
  const out: SelectDataSeriesDraft[] = [];
  const { sheet, row, col, rowCount, colCount } = bounds;
  const prefix = `${sheet.name()}!`;
  if (rowsFirst)
    for (let c = col + 1; c < col + colCount; c++)
      out.push({
        name: `${prefix}${A1(row, c)}`,
        values: columnRange(prefix, row + 1, c, rowCount - 1),
      });
  else
    for (let r = row + 1; r < row + rowCount; r++)
      out.push({
        name: `${prefix}${A1(r, col)}`,
        values: rowRange(prefix, r, col + 1, colCount - 1),
      });
  return out;
}

export function flippedCategories(
  designer: Designer,
  data: SelectDataDraft,
): string[] {
  const bounds = dataBounds(designer, data);
  if (!bounds) return data.categories ?? [];
  const rowsFirst = data.rowsAsSeries !== false;
  const { sheet, row, col, rowCount, colCount } = bounds;
  const out: string[] = [];
  if (rowsFirst)
    for (let r = row + 1; r < row + rowCount; r++)
      out.push(String(sheet.getValue(r, col) ?? ''));
  else
    for (let c = col + 1; c < col + colCount; c++)
      out.push(String(sheet.getValue(row, c) ?? ''));
  return out;
}

const columnRange = (
  prefix: string,
  row: number,
  col: number,
  count: number,
): string => `${prefix}${A1(row, col)}:${A1(row + count - 1, col)}`;
const rowRange = (
  prefix: string,
  row: number,
  col: number,
  count: number,
): string => `${prefix}${A1(row, col)}:${A1(row, col + count - 1)}`;
