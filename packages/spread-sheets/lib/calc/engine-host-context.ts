import type { Worksheet } from '../model.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineHostContextMethods {
  /** Invalidates cached workbook options (reference style, dynamic arrays). */
  optionsChanged(): void;
  hasFormula(sheet: Worksheet, row: number, col: number): boolean;
  /** The cell's STORED (canonical English) formula — calc internals, never display text. */
  getFormulaText(sheet: Worksheet, row: number, col: number): string | null;
  workbookIndex(sheet: Worksheet): number;
  sheetCount(): number;
  enterName(): boolean;
  leaveName(): void;
}

export const engineHostContextMethods: EngineHostContextMethods &
  ThisType<CalcEngine> = {
  optionsChanged(): void {
    this.r1c1Cache = undefined;
    this.dynamicCache = undefined;
    this.lastParsed = undefined;
    if (this.formulas.size) this.recalculate(undefined, true, 0);
  },

  hasFormula(sheet: Worksheet, row: number, col: number): boolean {
    return sheet._getFormula(row, col) !== null;
  },

  getFormulaText(sheet: Worksheet, row: number, col: number): string | null {
    return sheet._getFormula(row, col);
  },

  workbookIndex(sheet: Worksheet): number {
    return this.workbook.getSheetIndex(sheet.name()) + 1;
  },

  sheetCount(): number {
    return this.workbook.getSheetCount();
  },

  enterName(): boolean {
    if (this.nameDepth > 32) return false;
    this.nameDepth++;
    return true;
  },

  leaveName(): void {
    this.nameDepth = Math.max(0, this.nameDepth - 1);
  },
};
