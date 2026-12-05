import { Events } from '../events.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotChangeEventsMethods = {
  /** Slicers bound to this pivot adopt new/removed field items after a relayout. */
  _refreshSheetSlicers(): void {
    for (const slicer of this.sheet.slicers?.all() ?? []) {
      if (!slicer._refreshFromPivot) continue;
      if ((slicer._connectedPivots?.() ?? []).some((pivot) => pivot === this))
        slicer._refreshFromPivot();
    }
  },
  /** @internal after a JSON restore (slicers load before pivots): adopt their selections. */
  _resyncSlicers(): void {
    for (const slicer of this.sheet.slicers?.all() ?? []) {
      if (
        slicer._resyncFromPivot &&
        (slicer._connectedPivotNames?.() ?? []).includes(String(this.pivotName))
      )
        slicer._resyncFromPivot();
    }
  },
  _emitChanged(): void {
    const now = ++this._lastEmitted;
    void now;
    this.sheet._emit?.(Events.PivotTableChanged, {
      sheet: this.sheet,
      sheetName: this.sheet.name(),
      row: this.row,
      col: this.col,
      name: this.pivotName,
    });
  },
  /** @internal used when the workbook fires `PivotTableChanging`. */
  _emitChanging(): void {
    this.sheet._emit?.(Events.PivotTableChanging, {
      sheet: this.sheet,
      sheetName: this.sheet.name(),
      row: this.row,
      col: this.col,
      name: this.pivotName,
    });
  },
} satisfies ThisType<PivotTableState>;
export interface PivotChangeEventsApi {
  /** @internal after a JSON restore (slicers load before pivots): adopt their selections. */
  _resyncSlicers(): void;
  /** @internal used when the workbook fires `PivotTableChanging`. */
  _emitChanging(): void;
}
