import type { Worksheet } from '../worksheet.ts';
import type { CellData } from '../sheet-common.ts';
import { clone } from '../primitives.ts';
import { VIEW } from './enums.ts';

export function snapshotCells(sheet: Worksheet): Map<string, CellData> {
  const out = new Map<string, CellData>();
  const area = sheet.areas.get(VIEW);
  if (!area) return out;
  for (const [row, col, cell] of area.cells.entries())
    out.set(`${row},${col}`, clone(cell));
  return out;
}

/** Cloned cell records for the cells inside a rectangle (existing cells only). */
export function captureRect(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): Map<string, CellData> {
  const out = new Map<string, CellData>();
  const area = sheet.areas.get(VIEW);
  if (!area) return out;
  for (const [r, c, cell] of area.cells.entries()) {
    if (r >= row && r < row + rowCount && c >= col && c < col + colCount)
      out.set(`${r},${c}`, clone(cell));
  }
  return out;
}
