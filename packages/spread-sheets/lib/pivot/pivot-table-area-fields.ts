import { PivotTableFieldType } from './types.ts';
import type { PivotFieldModel } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotAreaFieldsMethods = {
  areaFields(area: PivotTableFieldType): PivotFieldModel[] {
    return this.models
      .filter((model) => model.area === area)
      .sort((a, b) => a.index - b.index);
  },
} satisfies ThisType<PivotTableState>;
