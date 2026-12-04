import type { Worksheet } from '../model.ts';

/** Public `GC.Spread.Sheets.ICellsInfo` record. */
export interface CellsInfo {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
  sheetName: string;
}

/** Public `GC.Spread.Sheets.IFormulaInfo` record. */
export interface FormulaInfo {
  hasFormula?: boolean;
  baseRange?: { row: number; col: number; rowCount: number; colCount: number };
  isArrayFormula?: boolean;
  formula?: string;
  formulaWithCulture?: string;
  isDynamicArray?: boolean;
}

/** A whole-column or whole-row reference has no finite row/column extent. */
export const WHOLE = -1;

/** One collected reference, before it is turned into a public record. */
export interface Collected {
  sheet: Worksheet | string;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  /** The reference covers whole rows (columns) of the sheet. */
  rows: boolean;
  cols: boolean;
}
