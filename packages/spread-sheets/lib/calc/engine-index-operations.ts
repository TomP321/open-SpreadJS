import { CalcArray } from './values.ts';
import { indexFormula, removeFormula, unindexFormula } from './engine-deps.ts';
import { applySpill, clearSpill, spillBlocked } from './engine-eval.ts';
import type { FormulaCell } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineIndexOperationsMethods {
  indexFormula(sheetId: number, row: number, col: number, key: string): void;
  unindexFormula(sheetId: number, row: number, col: number, key: string): void;
  addCellDependency(cell: FormulaCell, dependencyKey: string): void;
  removeFormula(key: string): void;
  clearSpill(cell: FormulaCell): void;
  spillBlocked(cell: FormulaCell, rowCount: number, colCount: number): boolean;
  applySpill(cell: FormulaCell, array: CalcArray): void;
}

export const engineIndexOperationsMethods: EngineIndexOperationsMethods &
  ThisType<CalcEngine> = {
  indexFormula(sheetId: number, row: number, col: number, key: string): void {
    indexFormula(this, sheetId, row, col, key);
  },

  unindexFormula(sheetId: number, row: number, col: number, key: string): void {
    unindexFormula(this, sheetId, row, col, key);
  },

  addCellDependency(cell: FormulaCell, dependencyKey: string): void {
    cell.cellDeps.push(dependencyKey);
    const existing = this.cellDependents.get(dependencyKey);
    if (existing === undefined)
      this.cellDependents.set(dependencyKey, cell.key);
    else if (typeof existing === 'string') {
      if (existing !== cell.key)
        this.cellDependents.set(dependencyKey, new Set([existing, cell.key]));
    } else existing.add(cell.key);
  },

  removeFormula(key: string): void {
    removeFormula(this, key);
  },

  clearSpill(cell: FormulaCell): void {
    clearSpill(this, cell);
  },

  spillBlocked(cell: FormulaCell, rowCount: number, colCount: number): boolean {
    return spillBlocked(this, cell, rowCount, colCount);
  },

  applySpill(cell: FormulaCell, array: CalcArray): void {
    applySpill(this, cell, array);
  },
};
