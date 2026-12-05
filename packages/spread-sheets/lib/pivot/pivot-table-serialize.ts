import type {
  IDimensionSubtotalsInfo,
  ISerializeFieldInfo,
  ISerializeInfo,
} from './types.ts';
import { PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSerializeMethods = {
  // ----------------------------------------------------------- serialize

  serialize(): ISerializeInfo {
    const fieldsInfo: ISerializeFieldInfo[][] = [
      this.areaFields(PivotTableFieldType.filterField).map((entry) =>
        this.serializeField(entry),
      ),
      this.areaFields(PivotTableFieldType.rowField).map((entry) =>
        this.serializeField(entry),
      ),
      this.areaFields(PivotTableFieldType.columnField).map((entry) =>
        this.serializeField(entry),
      ),
      this.areaFields(PivotTableFieldType.valueField).map((entry) =>
        this.serializeField(entry),
      ),
    ];
    const sortMaps: Record<string, unknown> = {};
    const sortTypes: Record<string, unknown> = {};
    for (const model of this.models) {
      // The trial keeps the sort direction per field in `sortTypes`; only richer
      // sort information (by value, custom lists, references) lands in `sortMaps`.
      if (model.isGroup && this.derived.get(model.sourceName)?.kind === 'text')
        sortMaps[model.sourceName] = Object.fromEntries(
          this.allItemsOrdered(model).map((_, i) => [String(i), i]),
        );
      if (!model.sortInfo || model.sortInfo.sortType === undefined) continue;
      sortTypes[model.sourceName] = model.sortInfo.sortType;
      if (Object.keys(model.sortInfo).some((key) => key !== 'sortType'))
        sortMaps[model.sourceName] = model.sortInfo;
    }
    const collapseItems: Record<string, Record<string, boolean>> = {};
    for (const [field, items] of this.collapsed)
      if (items.size)
        collapseItems[field] = Object.fromEntries(
          [...items].map((item) => [item, true]),
        );
    for (const [field, items] of this.expanded) {
      if (!items.size) continue;
      const entry = (collapseItems[field] ??= {});
      for (const item of items)
        if (entry[item] === undefined) entry[item] = false;
    }
    const optionsOut: Record<string, unknown> = { ...this.options };
    // The trial writes both spellings of the subtotals-position option.
    if (
      optionsOut.subtotalsPosition !== undefined &&
      optionsOut.subTotalsPosition === undefined
    )
      optionsOut.subTotalsPosition = optionsOut.subtotalsPosition;
    const info: ISerializeInfo = {
      options: optionsOut,
      layoutType: this.layout,
      pivotTablePosition: [this.row + this.axis.contentTop, this.col],
      theme: this.themeKey,
      valuePosition: { ...this.valuePos, display: this.valuesRowShown() },
      collapseItems,
      fieldsInfo,
      fieldSortMap: { sortMaps, sortTypes },
    };
    if (this.customStyles.length)
      info.styles = this.customStyles.map((entry) => ({
        pivotArea: entry.pivotArea,
        style: entry.style,
      }));
    // The runtime list retains opaque show-as payloads; serialization exposes them without normalization.
    if (this._showDataAsList.length)
      info.showDataAsList = this._showDataAsList.map((entry) => ({
        ...entry,
      })) as ISerializeInfo['showDataAsList'];
    const dimensionSubtotalsInfo: Record<string, IDimensionSubtotalsInfo> = {};
    for (const model of this.models)
      if (model.dimensionSubtotals)
        dimensionSubtotalsInfo[model.sourceName] = model.dimensionSubtotals;
    if (Object.keys(dimensionSubtotalsInfo).length)
      info.dimensionSubtotalsInfo = dimensionSubtotalsInfo;
    if (this._showNoData.size) {
      info.showNoDataInfo = {};
      for (const [field, shown] of this._showNoData)
        info.showNoDataInfo[field] = shown;
    }
    return info;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotSerializeApi {
  serialize(): ISerializeInfo;
}
