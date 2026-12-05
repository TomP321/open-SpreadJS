import type { IPivotTablePosition } from './types.ts';
import type { PivotSheet } from './pivot-table-sheet.ts';
import type { PivotTable } from './pivot-table.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotIdentityPositionMethods = {
  // ------------------------------------------------------------------ API

  name(name?: string): string | void {
    if (name === undefined) return this.pivotName;
    const manager = this.sheet.pivotTables;
    manager?._rename?.(this.pivotName, String(name));
    this.pivotName = String(name);
  },
  position(
    row?: number,
    col?: number,
    sheetName?: string,
  ): IPivotTablePosition | void {
    if (row === undefined && col === undefined) {
      const top = this.layoutModel
        ? this.row + this.layoutModel.contentTop
        : this.row;
      const left = this.layoutModel
        ? this.col + this.layoutModel.contentLeft
        : this.col;
      return { row: top, col: left, sheetName: this.sheet.name() };
    }
    if (sheetName && this.sheet.parent?.getSheetFromName) {
      // The workbook lookup is opaque to the structural sheet interface; it returns a sheet or null.
      const target = this.sheet.parent.getSheetFromName(
        sheetName,
      ) as PivotSheet | null;
      if (target && target !== this.sheet) {
        const manager = this.sheet.pivotTables;
        // The state view is the same PivotTable instance with its private members exposed internally.
        manager?._detach?.(this as unknown as PivotTable);
        this.sheet = target;
        // The manager expects the nominal public class.
        target.pivotTables?._attach?.(this as unknown as PivotTable);
      }
    }
    if (typeof row === 'number') this.row = row;
    if (typeof col === 'number') this.col = col;
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotIdentityPositionApi {
  name(name?: string): string | void;
  /** Legge l'origine del contenuto o imposta l'ancoraggio con indici a partire da zero; il nome di un foglio di destinazione può spostare il report. */
  position(
    row?: number,
    col?: number,
    sheetName?: string,
  ): IPivotTablePosition | void;
}
