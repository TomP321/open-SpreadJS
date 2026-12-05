import type { ISerializeInfo } from './types.ts';
import { DEFAULT_OPTIONS } from './pivot-table-defaults.ts';
import {
  PivotDataType,
  PivotTableFieldType,
  PivotTableLayoutType,
} from './types.ts';
import { getBuiltInTheme } from './pivot-table-style-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotDeserializeMethods = {
  deserialize(serializeInfo: ISerializeInfo): void {
    if (!serializeInfo) return;
    this.options = { ...DEFAULT_OPTIONS, ...(serializeInfo.options ?? {}) };
    this.layout = serializeInfo.layoutType ?? PivotTableLayoutType.compact;
    if (
      Array.isArray(serializeInfo.pivotTablePosition) &&
      serializeInfo.pivotTablePosition.length >= 2
    ) {
      this.row = Number(serializeInfo.pivotTablePosition[0]);
      this.col = Number(serializeInfo.pivotTablePosition[1]);
    }
    this.themeKey = serializeInfo.theme ?? 'light0';
    this.themeObject =
      getBuiltInTheme(this.themeKey) ??
      this.sheet.parent?.customPivotTableThemes?.get(this.themeKey);
    if (serializeInfo.valuePosition)
      this.valuePos = { ...serializeInfo.valuePosition };
    this.collapsed.clear();
    this.expanded.clear();
    for (const [field, items] of Object.entries(
      serializeInfo.collapseItems ?? {},
    )) {
      // Legacy collapse state accepts both arrays and keyed flags; retain the fixed tuples and dynamic record.
      const entries = Array.isArray(items)
        ? items.map((x) => [String(x), true] as const)
        : Object.entries(items as Record<string, unknown>).map(
            ([name, on]) => [name, !!on] as const,
          );
      const on = new Set(entries.filter(([, v]) => v).map(([k]) => k));
      const off = new Set(entries.filter(([, v]) => !v).map(([k]) => k));
      if (on.size) this.collapsed.set(field, on);
      if (off.size) this.expanded.set(field, off);
    }
    this.overwrite.clear();
    this.customStyles = serializeInfo.styles ?? [];
    this._showDataAsList = serializeInfo.showDataAsList ?? [];
    // The serialized show-no-data map holds boolean flags in an open public record; preserve the raw values.
    this._showNoData = new Map(
      Object.entries(serializeInfo.showNoDataInfo ?? {}) as [string, boolean][],
    );
    for (const model of this.models) {
      model.area = -1;
      model.index = -1;
      model.subtotal = undefined;
      model.labelFilter = undefined;
      model.valueFilter = undefined;
      model.sortInfo = undefined;
      model.isShowSubtotalTop = false;
      model.isShowSubtotal = undefined;
      model.dimensionSubtotals = undefined;
    }
    const areas = [
      PivotTableFieldType.filterField,
      PivotTableFieldType.rowField,
      PivotTableFieldType.columnField,
      PivotTableFieldType.valueField,
    ];
    (serializeInfo.fieldsInfo ?? []).forEach((entries, area) => {
      if (area >= areas.length) return;
      (entries ?? []).forEach((entry, index) => {
        let model = this.models.find((m) => m.sourceName === entry.sourceName);
        if (!model) {
          model = {
            sourceName: entry.sourceName,
            displayName: entry.displayName ?? entry.sourceName,
            area: -1,
            index: -1,
            dataType: PivotDataType.string,
            isShowSubtotalTop: false,
          };
          this.models.push(model);
        }
        model.displayName = entry.displayName ?? entry.sourceName;
        model.area = areas[area]!;
        model.index = index;
        model.subtotal = entry.subtotal;
        // Serialized filters may carry internal kind tags not declared in the public JSON type.
        // Restore the original payload (do not synthesize a tag or otherwise normalize it).
        model.labelFilter = entry.labelFilter as typeof model.labelFilter;
        model.valueFilter = entry.valueFilter as typeof model.valueFilter;
        model.sortInfo = entry.sortInfo;
        model.isShowSubtotalTop = entry.isShowSubtotalTop === true;
        if (entry.isShowSubtotal !== undefined)
          model.isShowSubtotal = entry.isShowSubtotal;
        const dimension =
          serializeInfo.dimensionSubtotalsInfo?.[entry.sourceName];
        if (dimension) model.dimensionSubtotals = dimension;
      });
    });
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotDeserializeApi {
  deserialize(serializeInfo: ISerializeInfo): void;
}
