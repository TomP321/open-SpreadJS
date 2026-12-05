import type { Worksheet } from '../model.ts';
import { getGlobalFunction } from './functions-api.ts';
import type { CalcFunction } from './functions-api.ts';
import { bindCustomFunctions } from './engine-deps.ts';
import type { FormulaCell } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineHostFunctionsMethods {
  getCustomFunction(name: string, sheet: Worksheet): CalcFunction | undefined;
  /** A user-registered function only (sheet, workbook or global custom scope). */
  getRegisteredFunction(
    name: string,
    sheet: Worksheet,
  ): CalcFunction | undefined;
  /**
   * The user function the formula cell at this position resolved when its
   * formula was parsed, or `undefined` when the name was not a registered
   * custom function then (built-ins and later registrations resolve live).
   */
  boundFunction(
    name: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): CalcFunction | undefined;
  bindCustomFunctions(cell: FormulaCell): void;
  /**
   * Re-creates the function bindings of a cell whose formula text did not
   * change. The trial re-parses on every `setFormula`, so a name whose
   * registration was removed in the meantime stops resolving there.
   */
  rebindFormula(sheet: Worksheet, row: number, col: number): void;
}

export const engineHostFunctionsMethods: EngineHostFunctionsMethods &
  ThisType<CalcEngine> = {
  getCustomFunction(name: string, sheet: Worksheet): CalcFunction | undefined {
    const upper = name.toUpperCase();
    return (
      this.sheetFunctions.get(sheet)?.get(upper) ??
      this.customFunctions.get(upper) ??
      this.globalFunctions.get(upper) ??
      getGlobalFunction(upper)
    );
  },

  getRegisteredFunction(
    name: string,
    sheet: Worksheet,
  ): CalcFunction | undefined {
    const upper = name.toUpperCase();
    return (
      this.sheetFunctions.get(sheet)?.get(upper) ??
      this.customFunctions.get(upper) ??
      this.globalFunctions.get(upper)
    );
  },

  boundFunction(
    name: string,
    sheet: Worksheet,
    row: number,
    col: number,
  ): CalcFunction | undefined {
    return this.formulas
      .get(this.key(sheet, row, col))
      ?.customs?.get(name.toUpperCase());
  },

  bindCustomFunctions(cell: FormulaCell): void {
    bindCustomFunctions(this, cell);
  },

  rebindFormula(sheet: Worksheet, row: number, col: number): void {
    const key = this.key(sheet, row, col);
    const cell = this.formulas.get(key);
    if (!cell) return;
    // Only the bindings are re-resolved: the formula text, the stored value and
    // any spill output stay, and the dependency graph is untouched.
    cell.customs = undefined;
    this.bindCustomFunctions(cell);
    this.pending.push({ sheet, row, col, key });
  },
};
