import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSlicerConnectionsMethods = {
  /** @internal whether a (field,item) still has data rows under the OTHER slicers. */
  _slicerItemHasData(
    fieldName: string,
    key: string,
    exceptField: string,
  ): boolean {
    const selectionRows = this._slicerRowFilter(exceptField);
    if (!selectionRows) return true;
    const index = this.cache.fieldIndex.get(fieldName);
    if (index === undefined) return false;
    const field = this.cache.fields[index]!;
    const item = field.itemIndex.get(key);
    if (item === undefined) return false;
    return field.buckets[item]!.some((row) => selectionRows.has(row));
  },
  /** Slicer members of the `PivotTable` contract: sheet slicers bound to this table. */
  connectSlicer(name: string): void {
    this._sheetSlicer(name)?._connectPivot?.(this);
  },
  disconnectSlicer(name: string): void {
    this._sheetSlicer(name)?._disconnectPivot?.(this);
  },
  isConnectedSlicer(name: string): boolean {
    const slicer = this._sheetSlicer(name);
    return (
      !!slicer &&
      (slicer._connectedPivotNames?.() ?? []).includes(String(this.pivotName))
    );
  },
  getAllSlicers(): unknown[] {
    const out: unknown[] = [];
    for (const slicer of this.sheet.slicers?.all() ?? [])
      if (this._connectedPivots(slicer).some((pivot) => pivot === this))
        out.push(slicer);
    return out;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotSlicerConnectionsApi {
  /** @internal whether a (field,item) still has data rows under the OTHER slicers. */
  _slicerItemHasData(
    fieldName: string,
    key: string,
    exceptField: string,
  ): boolean;
  /** Slicer members of the `PivotTable` contract: sheet slicers bound to this table. */
  connectSlicer(name: string): void;
  disconnectSlicer(name: string): void;
  isConnectedSlicer(name: string): boolean;
  getAllSlicers(): unknown[];
}
