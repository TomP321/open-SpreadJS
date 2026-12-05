import type { SparklineFunctionEntry } from '../features/sparkline-ex.ts';
import type { Worksheet } from '../model.ts';
import type { CalcFunction } from './functions-api.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineCustomRegistryMethods {
  addFunction(fn: CalcFunction, sheet?: Worksheet): void;
  /**
   * SparklineEx registrations (`Workbook.addSparklineEx`) live in their own
   * table: the trial's `getCustomFunction`/`getRegisteredFunction` never see
   * them, but formula evaluation resolves them after the built-ins.
   */
  addSparklineFunction(fn: SparklineFunctionEntry): void;
  removeSparklineFunction(name: string): void;
  getSparklineFunction(name: string): CalcFunction | undefined;
  removeFunction(name: string, sheet?: Worksheet): void;
  /**
   * Drops the custom functions registered on one sheet (the public
   * `Worksheet.clearCustomFunctions`) or on the workbook
   * (`Workbook.clearCustomFunctions`). The other scope keeps its own entries,
   * exactly like the trial.
   */
  clearFunctions(sheet?: Worksheet): void;
  /** The public `Workbook.getCustomFunction`: workbook scope only. */
  getWorkbookFunction(name: string): CalcFunction | undefined;
  /** The public `Worksheet.getCustomFunction`: this sheet's scope only. */
  getSheetFunction(sheet: Worksheet, name: string): CalcFunction | undefined;
  registerGlobalFunction(fn: CalcFunction): void;
  removeGlobalFunction(name: string): void;
}

export const engineCustomRegistryMethods: EngineCustomRegistryMethods &
  ThisType<CalcEngine> = {
  addFunction(fn: CalcFunction, sheet?: Worksheet): void {
    if (sheet) {
      let map = this.sheetFunctions.get(sheet);
      if (!map) this.sheetFunctions.set(sheet, (map = new Map()));
      map.set(fn.name.toUpperCase(), fn);
    } else this.customFunctions.set(fn.name.toUpperCase(), fn);
  },

  addSparklineFunction(fn: SparklineFunctionEntry): void {
    this.sparklineFunctions.set(fn.name.toUpperCase(), fn);
  },

  removeSparklineFunction(name: string): void {
    this.sparklineFunctions.delete(String(name).toUpperCase());
  },

  getSparklineFunction(name: string): CalcFunction | undefined {
    return this.sparklineFunctions.get(String(name).toUpperCase());
  },

  removeFunction(name: string, sheet?: Worksheet): void {
    if (sheet) this.sheetFunctions.get(sheet)?.delete(name.toUpperCase());
    else this.customFunctions.delete(name.toUpperCase());
  },

  clearFunctions(sheet?: Worksheet): void {
    if (sheet) this.sheetFunctions.delete(sheet);
    else this.customFunctions.clear();
  },

  getWorkbookFunction(name: string): CalcFunction | undefined {
    return this.customFunctions.get(name.toUpperCase());
  },

  getSheetFunction(sheet: Worksheet, name: string): CalcFunction | undefined {
    return this.sheetFunctions.get(sheet)?.get(name.toUpperCase());
  },

  registerGlobalFunction(fn: CalcFunction): void {
    this.globalFunctions.set(fn.name.toUpperCase(), fn);
  },

  removeGlobalFunction(name: string): void {
    this.globalFunctions.delete(name.toUpperCase());
  },
};
