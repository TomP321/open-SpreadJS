import type { PivotFieldModel } from './engine.ts';
import { PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
import { sortTypeName } from './pivot-table-json-utils.ts';
import { asRecord } from '../object-access.ts';
const axisOf = (model: PivotFieldModel): string | undefined => {
  switch (model.area) {
    case PivotTableFieldType.rowField:
      return 'axisRow';
    case PivotTableFieldType.columnField:
      return 'axisCol';
    case PivotTableFieldType.filterField:
      return 'axisPage';
    default:
      return undefined;
  }
};

export function jsonFields(
  this: PivotTableState,
  cacheFields: string[],
  compactLayout: boolean,
  tabularLayout: boolean,
  pivotFilters: Record<string, unknown>[],
): Record<string, unknown>[] {
  const fields = cacheFields.map((name, index) => {
    const model = this.models.find(
      (m) => m.sourceName === name && m.area !== -1,
    );
    const entry: Record<string, unknown> = {
      insertBlankRow: false,
      name,
      fld: index,
      showAll: false,
    };
    if (!compactLayout) {
      entry.compact = false;
      if (tabularLayout) entry.outline = false;
    }
    const axis = model ? axisOf(model) : undefined;
    if (axis) entry.axis = axis;
    if (model) {
      if (model.sortInfo?.sortType !== undefined)
        entry.sortType = sortTypeName(model.sortInfo.sortType);
      if (model.area !== PivotTableFieldType.valueField)
        entry.subtotalTop = model.isShowSubtotalTop;
      if (model.valueFilter) entry.measureFilter = true;
      // TASK 116 (measured): the dialog number format of a field is carried as
      // `numberFormat` on the field entry (the trial writes "0.00%" for % of Grand Total).
      if (asRecord(model).formatter)
        entry.numberFormat = String(asRecord(model).formatter);
      const pivotFilter = this.pivotFilterJson(model, cacheFields);
      if (pivotFilter) pivotFilters.push(pivotFilter);
    }
    if (
      this.models.some(
        (m) =>
          m.sourceName === name && m.area === PivotTableFieldType.valueField,
      )
    ) {
      if (axis === undefined) entry.axis = 'axisValues';
      entry.dataField = true;
    }
    if (
      model &&
      model.area !== -1 &&
      model.area !== PivotTableFieldType.valueField
    )
      entry.items = this.serialiseItems(model);
    return entry;
  });
  return fields;
}
