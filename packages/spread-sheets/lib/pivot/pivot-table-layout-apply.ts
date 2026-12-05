import type { PivotFieldModel } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotLayoutApplyMethods = {
  /** Index of one item inside the field's serialized `items` list (0 -> null). */
  axisItemIndex(model: PivotFieldModel, item: string): number | null {
    const cacheIndex = this.cache.fieldIndex.get(model.sourceName);
    if (cacheIndex === undefined) return null;
    const position = this.allItemsOrdered(model).indexOf(item);
    return position <= 0 ? null : position;
  },
  /** @internal relayout + repaint (public-ish: used by the manager after a JSON restore). */
  _apply(): void {
    if (this.suspendCount > 0) {
      this._stale = true;
      return;
    }
    if (!this.sheet?.setValue) return;
    const previous = this.layoutModel;
    this.layoutModel = this.buildLayout();
    this.clearWritten(previous);
    for (const cell of this.layoutModel.cells) this.writeCell(cell, true);
    if (this.layoutModel.cells.length)
      this.written = this.layoutModel.cells.map((cell) => ({
        row: this.row + cell.row,
        col: this.col + cell.col,
      }));
    this.sheet._invalidate?.();
    for (const panel of this._panelInstances) {
      try {
        panel._onModelChanged();
      } catch {
        /* detached while rendering */
      }
    }
    this._refreshSheetSlicers();
    this._emitChanged();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotLayoutApplyApi {
  /** @internal relayout + repaint (public-ish: used by the manager after a JSON restore). */
  _apply(): void;
}
