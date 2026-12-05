import type { Worksheet } from '../model.ts';
import {
  circularReferences,
  dependentsOfCell,
  formulaCellAt,
  formulaInformationOf,
  precedentsOf,
  type CellsInfo,
  type FormulaInfo,
} from './engine-introspect.ts';
import type { FormulaCell } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineIntrospectionOperationsMethods {
  /** The formula cell registered at this position, if any. */
  formulaCellAt(
    sheet: Worksheet,
    row: number,
    col: number,
  ): FormulaCell | undefined;
  /** Ranges the formula at this cell reads, in the trial's source order. */
  precedentsOf(sheet: Worksheet, row: number, col: number): CellsInfo[];
  /** Formula cells that read this cell, in the trial's registration order. */
  dependentsOfCell(sheet: Worksheet, row: number, col: number): CellsInfo[];
  /** Stored formula details of one cell, in the trial's key order. */
  formulaInformationOf(
    sheet: Worksheet,
    row: number,
    col: number,
    storedFormula?: string | null,
  ): FormulaInfo;
  /** Cells the calculation engine currently considers circular. */
  circularReferences(): CellsInfo[];
  /** Drops a workbook-scoped or sheet-scoped custom function. */
  removeCustomFunction(name: string, sheet?: Worksheet): void;
}

export const engineIntrospectionOperationsMethods: EngineIntrospectionOperationsMethods &
  ThisType<CalcEngine> = {
  formulaCellAt(
    sheet: Worksheet,
    row: number,
    col: number,
  ): FormulaCell | undefined {
    return formulaCellAt(this, sheet, row, col);
  },

  precedentsOf(sheet: Worksheet, row: number, col: number): CellsInfo[] {
    return precedentsOf(this, sheet, row, col);
  },

  dependentsOfCell(sheet: Worksheet, row: number, col: number): CellsInfo[] {
    return dependentsOfCell(this, sheet, row, col);
  },

  formulaInformationOf(
    sheet: Worksheet,
    row: number,
    col: number,
    storedFormula?: string | null,
  ): FormulaInfo {
    return formulaInformationOf(this, sheet, row, col, storedFormula);
  },

  circularReferences(): CellsInfo[] {
    return circularReferences(this);
  },

  removeCustomFunction(name: string, sheet?: Worksheet): void {
    this.removeFunction(name, sheet);
  },
};
