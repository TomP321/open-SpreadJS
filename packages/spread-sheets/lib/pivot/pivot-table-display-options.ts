import { DataPosition } from './types.ts';
import type { IDataPosition } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotDisplayOptionsMethods = {
  showNoData(cacheFieldName: string, isShow: boolean): boolean {
    const model = this.fieldFor(cacheFieldName);
    if (!model) return false;
    if (isShow === undefined) return model.showNoData ?? false;
    model.showNoData = !!isShow;
    this._showNoData.set(cacheFieldName, !!isShow);
    return !!isShow;
  },
  dataPosition(positionType?: DataPosition, positionIndex?: number, display?: boolean): IDataPosition | void {
    if (positionType === undefined) return { ...this.valuePos, display: this.valuesRowShown() };
    this.valuePos = { positionType, positionIndex: positionIndex ?? 0, display: display ?? false };
    this._apply();
  },
  // ------------------------------------------------------------ collapsing

  collapse(fieldName: string, item: string, isCollapse?: boolean): boolean | void {
    const model = this.fieldFor(fieldName);
    const key = model?.sourceName ?? fieldName;
    let set = this.collapsed.get(key);
    if (isCollapse === undefined) return !!set?.has(String(item));
    if (!set) { set = new Set(); this.collapsed.set(key, set); }
    if (isCollapse) {
      set.add(String(item));
      this.expanded.get(key)?.delete(String(item));
    } else {
      if (set.delete(String(item)))
        (this.expanded.get(key) ?? this.expanded.set(key, new Set()).get(key)!).add(String(item));
    }
    this._apply();
    return !!isCollapse;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotDisplayOptionsApi {
  /** Reads or stores the include-empty-items flag. @remarks Metadata only; layout does not consult this flag. */
  showNoData(cacheFieldName: string, isShow: boolean): boolean;
  /** Reads or places the value field grouping on an axis at a zero-based index and relayouts. */
  dataPosition(positionType?: DataPosition, positionIndex?: number, display?: boolean): IDataPosition | void;
  /** Reads or updates the collapsed state of a named field item; setting it relayouts. */
  collapse(fieldName: string, item: string, isCollapse?: boolean): boolean | void;
}
