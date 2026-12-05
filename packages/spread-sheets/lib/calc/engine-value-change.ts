import type { Worksheet } from '../model.ts';
import { registerExistingFormula } from './engine-deps.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineValueChangeMethods {
  valueChanged(sheet: Worksheet, row: number, col: number): void;
  /** Called before a user write so spill ownership can be revoked. */
  cellWriting(sheet: Worksheet, row: number, col: number): void;
  /** Registers a formula already present in a cell (e.g. after JSON import). */
  registerExistingFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    formula: string,
  ): void;
}

export const engineValueChangeMethods: EngineValueChangeMethods &
  ThisType<CalcEngine> = {
  valueChanged(sheet: Worksheet, row: number, col: number): void {
    this.detachSpillCell(sheet, row, col, true);
    const key = this.key(sheet, row, col);
    const storeFormula = sheet._getFormula(row, col);
    // A plain value write over a formula cell removes its registration.
    if (this.formulas.has(key)) {
      if (storeFormula === null) this.removeFormula(key);
    } else if (storeFormula && !sheet._arrayFormula(row, col)) {
      // While the calculation service is suspended the write queue keeps one
      // notification per cell (latest wins), so a `setFormula` + `setValue`
      // pair on the same cell arrives here as a value notification only - the
      // formula text is already in the store but was never registered.
      // Register it now; the evaluation pass below overwrites the plain value
      // with the formula result, matching the un-suspended behaviour.
      this.formulaChanged(sheet, row, col, storeFormula);
    }
    this.pending.push({ sheet, row, col, key });
  },

  cellWriting(sheet: Worksheet, row: number, col: number): void {
    this.detachSpillCell(sheet, row, col, true);
  },

  registerExistingFormula(
    sheet: Worksheet,
    row: number,
    col: number,
    formula: string,
  ): void {
    registerExistingFormula(this, sheet, row, col, formula);
  },
};
