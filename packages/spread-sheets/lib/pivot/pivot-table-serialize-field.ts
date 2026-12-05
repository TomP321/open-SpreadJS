import type { PivotFieldModel } from './engine.ts';
import type { ISerializeFieldInfo } from './types.ts';
import { PivotTableFieldType } from './types.ts';
import { stripFilterKind } from './pivot-table-json-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSerializeFieldMethods = {
  serializeField(model: PivotFieldModel): ISerializeFieldInfo {
    const out: ISerializeFieldInfo & { sortMap?: Record<string, number> } = {
      sourceName: model.sourceName,
      displayName: model.displayName,
    };
    if (model.area === PivotTableFieldType.valueField) {
      if (model.subtotal !== undefined) out.subtotal = model.subtotal;
    } else {
      out.isShowSubtotalTop = model.isShowSubtotalTop;
    }
    if (model.isGroup && this.derived.get(model.sourceName)?.kind === 'text')
      out.sortMap = Object.fromEntries(
        this.allItemsOrdered(model).map((_, i) => [String(i), i]),
      );
    if (model.labelFilter) out.labelFilter = stripFilterKind(model.labelFilter);
    if (model.valueFilter) out.valueFilter = stripFilterKind(model.valueFilter);
    if (model.sortInfo) out.sortInfo = model.sortInfo;
    if (model.isShowSubtotal !== undefined && model.isShowSubtotal)
      out.isShowSubtotal = true;
    return out;
  },
} satisfies ThisType<PivotTableState>;
