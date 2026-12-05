import { calcFormulaFieldNames, parseCalcFormula } from './calc.ts';
import type { ICalcFieldInfo } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCalcFieldApiMethods = {
  // ------------------------------------------- (42) calc fields / items

  /**
   * Adds a calculated value field. Like the trial the formula may only
   * reference source (or other calculated) field names; an unresolvable
   * reference silently keeps the field un-added.
   */
  addCalcField(fieldName: string, formula: string): void {
    const name = String(fieldName ?? '').trim();
    const src = String(formula ?? '').trim();
    if (!name || !src || this.fieldFor(name) || this.cache.fieldIndex.has(name))
      return;
    if (!parseCalcFormula(src)) return;
    for (const ref of calcFormulaFieldNames(src))
      if (!this.cache.fieldIndex.has(ref) && !this.calcFields.has(ref)) return;
    this.calcFields.set(name, src);
    this._buildCache();
    this._apply();
  },
  getCalcFields(): ICalcFieldInfo[] {
    return [...this.calcFields.entries()].map(([fieldName, formula]) => {
      const model = this.models.find(
        (m) => m.sourceName === fieldName && m.area !== -1,
      );
      return { fieldName: model?.displayName ?? fieldName, formula };
    });
  },
  removeCalcField(fieldName: string): void {
    this.calcFields.delete(fieldName);
    this.models = this.models.filter((model) => model.sourceName !== fieldName);
    this._buildCache();
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotCalcFieldApiApi {
  /**
   * Adds a calculated value field. Like the trial the formula may only
   * reference source (or other calculated) field names; an unresolvable
   * reference silently keeps the field un-added.
   */
  addCalcField(fieldName: string, formula: string): void;
  getCalcFields(): ICalcFieldInfo[];
  removeCalcField(fieldName: string): void;
}
