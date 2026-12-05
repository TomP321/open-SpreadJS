import { recordView, type Worksheet } from '../core-internals.ts';
import {
  boundingRange,
  type SheetSelectionResult,
} from './special-selection-ranges.ts';
import type { Bounds } from '../data-engine.ts';

export function selectCurrentArray(
  sheet: Worksheet,
  scope: Bounds,
  activeRow: number,
  activeCol: number,
): SheetSelectionResult | null {
  // The trial grows the selection to the whole array-formula block of the active cell.
  const view = recordView(sheet);
  const info =
    typeof view.getFormulaInformation === 'function'
      ? view.getFormulaInformation(activeRow, activeCol)
      : undefined;
  if (!info || (!info.isArrayFormula && !info.baseRange)) return null;
  const base = info.baseRange;
  if (
    base &&
    base.row >= 0 &&
    base.col >= 0 &&
    base.rowCount > 0 &&
    base.colCount > 0
  ) {
    return {
      ranges: [
        {
          row: base.row,
          col: base.col,
          rowCount: base.rowCount,
          colCount: base.colCount,
        },
      ],
      active: { row: activeRow, col: activeCol },
    };
  }
  // The compatibility contract does not declare the optional getFormulas array helper.
  const getFormulas = view.getFormulas as
    | ((
        row: number,
        col: number,
        byRow: boolean,
        rowCount: number,
        colCount: number,
      ) => unknown[])
    | undefined;
  const arrayCell = (row: number, col: number): boolean => {
    if (getFormulas) {
      const infos = getFormulas.call(sheet, row, col, true, 1, 1);
      if (Array.isArray(infos) && infos.length > 0) return true;
    }
    const cellInfo =
      typeof view.getFormulaInformation === 'function'
        ? view.getFormulaInformation(row, col)
        : undefined;
    return !!cellInfo?.isArrayFormula;
  };
  if (!arrayCell(activeRow, activeCol)) return null;
  if (!arrayCell(activeRow, activeCol)) return null;
  const seen = new Set<string>([`${activeRow}:${activeCol}`]);
  const queue = [{ row: activeRow, col: activeCol }];
  const block = [{ row: activeRow, col: activeCol }];
  while (queue.length) {
    const cell = queue.shift()!;
    for (const [row, col] of [
      [cell.row - 1, cell.col],
      [cell.row + 1, cell.col],
      [cell.row, cell.col - 1],
      [cell.row, cell.col + 1],
    ]) {
      if (
        row < 0 ||
        col < 0 ||
        row >= sheet.getRowCount() ||
        col >= sheet.getColumnCount() ||
        seen.has(`${row}:${col}`)
      )
        continue;
      if (!arrayCell(row, col)) continue;
      seen.add(`${row}:${col}`);
      block.push({ row, col });
      queue.push({ row, col });
    }
  }
  return boundingRange(block, scope);
}
