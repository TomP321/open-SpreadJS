import type { PivotSource } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotInitializationMethods = {
  /** @internal initial wiring performed by the manager. */
  _init(source: PivotSource, row: number, col: number): void {
    this.sourceInput = source;
    this.row = row;
    this.col = col;
    this._buildCache();
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotInitializationApi {
  /** @internal initial wiring performed by the manager. */
  _init(source: PivotSource, row: number, col: number): void;
}
