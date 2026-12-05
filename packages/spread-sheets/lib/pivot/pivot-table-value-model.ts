import type { PivotFieldModel } from './engine.ts';
import { PivotDataType, PivotTableFieldType, SubtotalType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotValueModelMethods = {
  /** Value-area model for a source name (its subtotal), or a sum fallback. */
  valueModelNamed(name: string): PivotFieldModel | undefined {
    const byDisplay = this.areaFields(PivotTableFieldType.valueField).find(
      (model) => model.displayName === name,
    );
    if (byDisplay) return byDisplay;
    const bySource = this.models.find(
      (model) =>
        model.sourceName === name &&
        model.area === PivotTableFieldType.valueField,
    );
    if (bySource) return bySource;
    if (this.calcFields.has(name))
      return this.models.find((model) => model.sourceName === name);
    const plain = this.models.find(
      (model) => model.sourceName === name && model.area === -1,
    );
    if (plain || this.cache.fieldIndex.has(name))
      return {
        sourceName: name,
        displayName: name,
        area: -1,
        index: -1,
        dataType: PivotDataType.number,
        isShowSubtotalTop: false,
        subtotal: SubtotalType.sum,
      };
    return undefined;
  },
} satisfies ThisType<PivotTableState>;
