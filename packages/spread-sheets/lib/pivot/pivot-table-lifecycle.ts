import type { LayoutCell } from './layout.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotLifecycleMethods = {
  /** @internal current virtual cells, for the renderer hooks and the manager. */
  _layoutCells(): LayoutCell[] {
    return this.layoutModel?.cells ?? [];
  },
  /** @internal removes every cell the pivot wrote. */
  _dispose(): void {
    for (const cell of this.written) {
      this.sheet.setValue(cell.row, cell.col, null);
      this.sheet.setStyle(cell.row, cell.col, null);
    }
    this.written = [];
    this.layoutModel = undefined;
    this.sheet._invalidate?.();
  },
  refresh(): void {
    this._buildCache();
    this._apply();
  },
  _markStale(): void {
    if (this.suspendCount > 0) {
      this._stale = true;
      return;
    }
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotLifecycleApi {
  /** @internal current virtual cells, for the renderer hooks and the manager. */
  _layoutCells(): LayoutCell[];
  /** @internal removes every cell the pivot wrote. */
  _dispose(): void;
  /** Ricostruisce la cache sorgente e riapplica il layout del report al foglio. */
  refresh(): void;
}
