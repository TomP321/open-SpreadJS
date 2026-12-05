import type { Worksheet } from '../core-internals.ts';
import type { Bounds } from './types.ts';
import {
  cellFormula,
  mergeSpans,
  spanIsFormulaRow,
  spanIsFormulaCol,
} from './outline-analysis.ts';
import { parseColumnName } from './addresses.ts';

/* ------------------------------------------------------- auto outline -- */

/**
 * Group the detail rows/columns that feed same-line summary formulas inside
 * the region, mirroring the trial's Auto Outline: a cell whose formula
 * aggregates a vertical range of its own column makes those rows a group;
 * a horizontal range of its own row makes those columns a group.
 */
export function applyAutoOutline(
  sheet: Worksheet,
  region: Bounds,
): { rowGroups: number; colGroups: number } {
  const rowSpans: [number, number][] = [];
  const colSpans: [number, number][] = [];
  const endRow = region.row + region.rowCount,
    endCol = region.col + region.colCount;
  for (let r = region.row; r < endRow; r++) {
    for (let c = region.col; c < endCol; c++) {
      // Worksheet.getFormula hands back the text without its leading '='.
      const formula = cellFormula(sheet, r, c);
      if (!formula) continue;
      const ref = /([A-Za-z]{1,3})(\d+)(?::([A-Za-z]{1,3})(\d+))?/.exec(
        formula,
      );
      if (!ref) continue;
      const [, letter1, digits1, letter2, digits2] = ref;
      const col1 = parseColumnName(letter1!);
      if (!letter2 || !digits2) continue;
      const col2 = parseColumnName(letter2),
        row1 = Number(digits1) - 1,
        row2 = Number(digits2) - 1;
      // Vertical range inside the cell's own column -> the referenced rows are detail.
      if (col1 === col2 && col1 === c && col1 >= region.col && col1 < endCol) {
        rowSpans.push([
          Math.max(region.row, Math.min(row1, row2)),
          Math.min(endRow - 1, Math.max(row1, row2)),
        ]);
      }
      // Horizontal range inside the cell's own row -> the referenced columns are detail.
      if (
        col1 !== col2 &&
        row1 === row2 &&
        row1 === r &&
        r >= region.row &&
        r < endRow
      ) {
        colSpans.push([
          Math.max(region.col, Math.min(col1, col2)),
          Math.min(endCol - 1, Math.max(col1, col2)),
        ]);
      }
    }
  }
  const rowBlocks = mergeSpans(
    rowSpans.filter(([from, to]) => to > from),
  ).filter((span) => !spanIsFormulaRow(sheet, span, region));
  const colBlocks = mergeSpans(
    colSpans.filter(([from, to]) => to > from),
  ).filter((span) => !spanIsFormulaCol(sheet, span, region));
  for (const [start, end] of rowBlocks)
    if (end > start) sheet.rowOutlines.group(start, end - start + 1);
  for (const [start, end] of colBlocks)
    if (end > start) sheet.columnOutlines.group(start, end - start + 1);
  return { rowGroups: rowBlocks.length, colGroups: colBlocks.length };
}

/** True when either outline already groups a row/column (trial confirm case). */
export function sheetHasOutlines(sheet: Worksheet): boolean {
  const max = Math.min(sheet.getRowCount(), 400);
  for (let i = 0; i < max; i++)
    if (sheet.rowOutlines.getLevel(i) >= 0) return true;
  const maxCol = Math.min(sheet.getColumnCount(), 100);
  for (let i = 0; i < maxCol; i++)
    if (sheet.columnOutlines.getLevel(i) >= 0) return true;
  return false;
}
