import type { ICalcItemInfo } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCalcItemApiMethods = {
  addCalcItem(sourceName: string, calcItemName: string, formula: string): void {
    const model = this.fieldFor(sourceName);
    const name = String(calcItemName ?? '').trim();
    const src = String(formula ?? '').trim();
    if (!model || !name || !src) return;
    model.calcItems ??= new Map();
    if (!model.calcItems.has(name))
      model.calcItems.set(name, {
        formula: src,
        priority: model.calcItems.size + 1,
      });
    this._materialiseCalcItems(model);
    this._apply();
  },
  getCalcItems(sourceName?: string): ICalcItemInfo[] {
    const out: ICalcItemInfo[] = [];
    for (const model of this.models) {
      if (
        sourceName !== undefined &&
        model.sourceName !== sourceName &&
        model.displayName !== sourceName
      )
        continue;
      for (const [calcItemName, info] of model.calcItems ?? [])
        out.push({
          sourceName: model.sourceName,
          calcItemName,
          formula: info.formula,
          priority: info.priority,
        });
    }
    return out;
  },
  removeCalcItem(sourceName: string, calcItemName: string): void {
    const model = this.fieldFor(sourceName);
    if (!model?.calcItems?.delete(calcItemName)) return;
    this._buildCache();
    this._apply();
  },
  /** Aggiorna la formula di un elemento esistente; il parametro priority non viene applicato. */
  updateCalcItem(
    sourceName: string,
    calcItemName: string,
    formula: string,
    priority?: number,
  ): void {
    const model = this.fieldFor(sourceName);
    const existing = model?.calcItems?.get(calcItemName);
    if (!model || !existing) return;
    existing.formula = String(formula ?? existing.formula);
    if (typeof priority === 'number') existing.priority = existing.priority;
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotCalcItemApiApi {
  /** Registra un elemento calcolato per un campo esistente; non sostituisce un elemento con lo stesso nome già presente. */
  addCalcItem(sourceName: string, calcItemName: string, formula: string): void;
  getCalcItems(sourceName?: string): ICalcItemInfo[];
  removeCalcItem(sourceName: string, calcItemName: string): void;
  /** Aggiorna la formula di un elemento esistente; il parametro priority non viene applicato. */
  updateCalcItem(
    sourceName: string,
    calcItemName: string,
    formula: string,
    priority?: number,
  ): void;
}
