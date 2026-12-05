import type { SlicerLike } from './pivot-table-sheet.ts';
import type { PivotFieldModel } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSlicerFieldModelMethods = {
  _sheetSlicer(name: string): SlicerLike | undefined {
    return this.sheet.slicers?.get(String(name));
  },
  _connectedPivots(slicer: SlicerLike): object[] {
    const get = slicer._connectedPivots;
    return typeof get === 'function' ? get.call(slicer) : [];
  },
  _ensureFieldModel(sourceName: string): PivotFieldModel | undefined {
    let model = this.models.find((m) => m.sourceName === sourceName);
    if (model) return model;
    const index = this.cache.fieldIndex.get(sourceName);
    if (index === undefined) return undefined;
    model = {
      sourceName,
      displayName: sourceName,
      area: -1,
      index: -1,
      dataType: this.cache.fields[index]!.dataType,
      isShowSubtotalTop: false,
    };
    this.models.push(model);
    return model;
  },
} satisfies ThisType<PivotTableState>;
