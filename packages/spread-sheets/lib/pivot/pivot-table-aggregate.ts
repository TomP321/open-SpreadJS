import type { PivotFieldModel } from './engine.ts';
import { evaluateCalcFormula } from './calc.ts';
import type { CalcValue } from './calc.ts';
import {
  aggregateRows,
  roundPivotValue,
} from './pivot-table-aggregate-utils.ts';
import { SubtotalType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotAggregateMethods = {
  /** Aggregation (or calculated-field evaluation) for a plain context. */
  rawAggregate(
    pairs: readonly (readonly [string, string])[],
    valueModel: PivotFieldModel,
  ): number | null {
    const formula =
      valueModel.calcFormula ?? this.calcFields.get(valueModel.sourceName);
    if (formula) {
      const visiting = new Set<string>([valueModel.sourceName]);
      const evalRef = (
        name: string,
        refPairs: readonly (readonly [string, string])[],
      ): number | null => {
        if (visiting.has(name)) return null;
        const model = this.valueModelNamed(name);
        if (!model) return null;
        visiting.add(name);
        const result =
          model.calcFormula || this.calcFields.has(model.sourceName)
            ? this.rawAggregate(refPairs, model)
            : this.rawAggregateValue(refPairs, model);
        visiting.delete(name);
        return result;
      };
      const value = evaluateCalcFormula(formula, {
        field: (name): CalcValue => evalRef(name, pairs),
        item: (field, refItem): CalcValue => {
          const target = this.fieldFor(field);
          const source = target?.sourceName ?? field;
          const refPairs = pairs.filter(([name]) => name !== source);
          refPairs.push([source, String(refItem)]);
          return this.cellValueFor(refPairs, valueModel);
        },
      });
      return typeof value === 'number' && Number.isFinite(value)
        ? roundPivotValue(value)
        : null;
    }
    return this.rawAggregateValue(pairs, valueModel);
  },
  rawAggregateValue(
    pairs: readonly (readonly [string, string])[],
    valueModel: PivotFieldModel,
  ): number | null {
    const rows = this.rowsFor(pairs);
    if (!rows.length) return null;
    const subtotal = valueModel.subtotal ?? SubtotalType.sum;
    return aggregateRows(this.cache, rows, valueModel.sourceName, subtotal);
  },
} satisfies ThisType<PivotTableState>;
