import type { CalcEngine, FormulaCell } from './engine.ts';
import { CalcArray, error, ErrorCode } from './values.ts';
import type { Worksheet } from '../worksheet.ts';

export function applySpill(engine: CalcEngine, cell: FormulaCell, array: CalcArray): void {
    const rowCount = array.rowCount;
    const colCount = array.colCount;
    if (rowCount <= 1 && colCount <= 1) {
      engine.clearSpill(cell);
      cell.spill = { rowCount: 1, colCount: 1, cells: [] };
      cell.value = array.at(0, 0);
      cell.sheet._setCalculatedValue(cell.row, cell.col, cell.value);
      return;
    }
    if (engine.spillBlocked(cell, rowCount, colCount)) {
      engine.clearSpill(cell);
      cell.value = error(ErrorCode.spill);
      cell.sheet._setCalculatedValue(cell.row, cell.col, cell.value);
      return;
    }
    engine.clearSpill(cell);
    const cells: { sheet: Worksheet; row: number; col: number }[] = [];
    for (let r = 0; r < rowCount; r++)
      for (let c = 0; c < colCount; c++) {
        if (!r && !c) continue;
        const row = cell.row + r,
          col = cell.col + c;
        const value = array.at(r, c);
        cell.sheet._setCalculatedValue(row, col, value);
        engine.spillOwners.set(engine.key(cell.sheet, row, col), cell.key);
        engine.spillTouched.add(engine.key(cell.sheet, row, col));
        cells.push({ sheet: cell.sheet, row, col });
      }
    cell.spill = { rowCount, colCount, cells };
    cell.value = array.at(0, 0);
    cell.sheet._setCalculatedValue(cell.row, cell.col, cell.value);
}

export function clearSpill(engine: CalcEngine, cell: FormulaCell): void {
    if (!cell.spill) return;
    for (const target of cell.spill.cells) {
      const targetKey = engine.key(target.sheet, target.row, target.col);
      if (engine.spillOwners.get(targetKey) === cell.key) {
        engine.spillOwners.delete(targetKey);
        target.sheet._setCalculatedValue(target.row, target.col, null);
      }
    }
    cell.spill = undefined;
}

export function spillBlocked(engine: CalcEngine, cell: FormulaCell, rowCount: number, colCount: number): boolean {
    if (cell.row + rowCount - 1 >= cell.sheet.getRowCount()) return true;
    if (cell.col + colCount - 1 >= cell.sheet.getColumnCount()) return true;
    for (let r = 0; r < rowCount; r++)
      for (let c = 0; c < colCount; c++) {
        if (!r && !c) continue;
        const row = cell.row + r,
          col = cell.col + c;
        const formula = engine.formulas.get(engine.key(cell.sheet, row, col));
        if (formula && formula !== cell) return true;
        const owner = engine.spillOwners.get(engine.key(cell.sheet, row, col));
        const value = cell.sheet.getValue(row, col);
        if (owner === cell.key) continue;
        if (value !== null && value !== undefined) return true;
      }
    return false;
}
