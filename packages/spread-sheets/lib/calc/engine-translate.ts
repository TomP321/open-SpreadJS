import type { Worksheet } from '../model.ts';
import { astToText, parseFormula, translateRefs } from './parser.ts';
import { getActiveCalcLanguagePackage } from './language-packages.ts';
import { invalidateSheetRefs, renameSheetRefs } from './engine-ast.ts';
import {
  loadFormulas,
  registerStoredFormula,
  rebuildFormulas,
} from './engine-deps.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineTranslateMethods {
  /** Translates relative references for copy/fill. */
  translateFormula(formula: string, rows: number, columns: number): string;
  sheetRenamed(_sheet: Worksheet, oldName: string, newName: string): void;
  sheetRemoved(sheet: Worksheet): void;
  /** Clears all calculation state and re-registers stored formulas. */
  rebuildFormulas(calculate?: boolean): void;
  registerStoredFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    formula: string,
  ): void;
  /** Loads cached formula values without recalculating (JSON import). */
  loadFormulas(): void;
}

export const engineTranslateMethods: EngineTranslateMethods &
  ThisType<CalcEngine> = {
  translateFormula(formula: string, rows: number, columns: number): string {
    const r1c1 = this.isR1C1();
    try {
      const ast = parseFormula(formula, { r1c1 });
      return astToText(translateRefs(ast, rows, columns), { r1c1 });
    } catch {
      // Callers hand us either canonical stored text or the localized display text of the
      // active package; accept both and always return canonical English. Unparseable text
      // keeps the previous behaviour: returned unchanged (never throws).
      const language = getActiveCalcLanguagePackage();
      if (!language) return formula;
      try {
        const ast = parseFormula(formula, { r1c1, language });
        return astToText(translateRefs(ast, rows, columns), { r1c1 });
      } catch {
        return formula;
      }
    }
  },

  sheetRenamed(_sheet: Worksheet, oldName: string, newName: string): void {
    for (const cell of this.formulas.values()) {
      const ast = renameSheetRefs(cell.ast, oldName, newName);
      const text = astToText(ast, { r1c1: this.isR1C1() });
      if (text !== cell.text)
        cell.sheet._setFormulaText(cell.row, cell.col, text);
    }
    this.nameCache.clear();
    this.rebuildFormulas();
  },

  sheetRemoved(sheet: Worksheet): void {
    const name = sheet.name();
    for (const cell of [...this.formulas.values()]) {
      const ast = invalidateSheetRefs(cell.ast, name);
      const text = astToText(ast, { r1c1: this.isR1C1() });
      if (text !== cell.text)
        cell.sheet._setFormulaText(cell.row, cell.col, text);
    }
    this.rebuildFormulas();
  },

  rebuildFormulas(calculate = true): void {
    rebuildFormulas(this, calculate);
  },

  registerStoredFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    formula: string,
  ): void {
    registerStoredFormula(this, sheet, row, col, formula);
  },

  loadFormulas(): void {
    loadFormulas(this);
  },
};
