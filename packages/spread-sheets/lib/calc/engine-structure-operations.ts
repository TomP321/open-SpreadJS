import type { Worksheet } from '../model.ts';
import { adjustStructure, moveRange } from './engine-deps.ts';
import { calculate } from './engine-eval.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineStructureOperationsMethods {
  /** Clears every array-spill output on a sheet so a structural shift re-spills cleanly. */
  clearSpills(sheet: Worksheet): void;
  /** Re-points references to a moved range and moves formula cells with it. */
  moveRange(
    sheet: Worksheet,
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    rowCount: number,
    colCount: number,
  ): void;
  recalcAll(type?: number): void;
  calculate(type?: number, address?: string): void;
  /** Rewrites formulas after a structural change and rebuilds the graph. */
  adjustStructure(
    sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    amount: number,
    remove: boolean,
    crossStart?: number,
    crossEnd?: number,
  ): void;
}

export const engineStructureOperationsMethods: EngineStructureOperationsMethods &
  ThisType<CalcEngine> = {
  clearSpills(sheet: Worksheet): void {
    for (const cell of this.formulas.values())
      if (cell.sheet === sheet && cell.spill) this.clearSpill(cell);
  },

  moveRange(
    sheet: Worksheet,
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    rowCount: number,
    colCount: number,
  ): void {
    moveRange(this, sheet, fromRow, fromCol, toRow, toCol, rowCount, colCount);
  },

  recalcAll(type?: number): void {
    if (this.manual) return; // trial: `Worksheet.recalcAll()` is inert in Manual mode
    this.pending.length = 0;
    this.recalculate(undefined, true, type ?? 0);
  },

  calculate(type = 0, address?: string): void {
    calculate(this, type, address);
  },

  adjustStructure(
    sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    amount: number,
    remove: boolean,
    crossStart?: number,
    crossEnd?: number,
  ): void {
    adjustStructure(
      this,
      sheet,
      axis,
      index,
      amount,
      remove,
      crossStart,
      crossEnd,
    );
  },
};
