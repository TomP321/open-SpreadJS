import type { PivotFieldModel } from './engine.ts';
import { PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCalcValueMethods = {
  /**
   * Value of one context (pairs of axis field/items) for one value model:
   * raw aggregation, calculated-field formulas and calculated-item
   * contributions, with the trial's `calcItemAggregation` semantics.
   */
  cellValueFor(
    pairs: readonly (readonly [string, string])[],
    valueModel: PivotFieldModel,
  ): number | null {
    const calcLevel = pairs.findIndex(([field, item]) =>
      this.fieldFor(field)?.calcItems?.has(String(item)),
    );
    if (calcLevel >= 0) {
      if (this.options.calcItemAggregation === 1) return null;
      return this.evalCalcItem(pairs, calcLevel, valueModel);
    }
    const base = this.rawAggregate(pairs, valueModel);
    if (this.options.calcItemAggregation === 1) return base;
    let total = base;
    for (const model of this.models) {
      if (!model.calcItems?.size) continue;
      if (pairs.some(([field]) => field === model.sourceName)) continue;
      if (
        model.area !== PivotTableFieldType.rowField &&
        model.area !== PivotTableFieldType.columnField
      )
        continue;
      for (const name of model.calcItems.keys()) {
        const contribution = this.evalCalcItem(
          [...pairs, [model.sourceName, name]],
          pairs.length,
          valueModel,
        );
        if (contribution !== null) total = (total ?? 0) + contribution;
      }
    }
    return total;
  },
} satisfies ThisType<PivotTableState>;
