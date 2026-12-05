import type { PivotFieldModel } from './engine.ts';
import { evaluateCalcFormula } from './calc.ts';
import type { CalcValue } from './calc.ts';
import { roundPivotValue } from './pivot-table-aggregate-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCalcItemValueMethods = {
  /** Evaluates `Field[Item]`-style calculated-item formulas in a context. */
  evalCalcItem(
    pairs: readonly (readonly [string, string])[],
    level: number,
    valueModel: PivotFieldModel,
  ): number | null {
    const [sourceName, item] = pairs[level]!;
    const model = this.fieldFor(sourceName);
    const info = model?.calcItems?.get(String(item));
    if (!info) return null;
    const value = evaluateCalcFormula(info.formula, {
      field: (name): CalcValue => {
        const target = this.fieldFor(name);
        const source = target?.sourceName ?? name;
        if (!this.cache.fieldIndex.has(source)) return null;
        // The fallback is a partial measure descriptor; the aggregation path reads only its supplied fields.
        return this.rawAggregate(
          pairs,
          this.valueModelNamed(source) ??
            ({
              sourceName: source,
              subtotal: valueModel.subtotal,
            } as PivotFieldModel),
        );
      },
      item: (field, refItem): CalcValue => {
        const target = this.fieldFor(field);
        const source = target?.sourceName ?? field;
        const base = pairs.filter(([name]) => name !== source);
        base.push([source, String(refItem)]);
        return this.cellValueFor(base, valueModel);
      },
    });
    return typeof value === 'number' && Number.isFinite(value)
      ? roundPivotValue(value)
      : null;
  },
} satisfies ThisType<PivotTableState>;
