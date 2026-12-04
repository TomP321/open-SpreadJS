import type { IPivotArea, IPivotItemInfo } from './types.ts';
import { filterRows } from './engine.ts';
import { Range } from '../primitives.ts';
import { mergeRanges } from './pivot-table-area-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotAreaRangesMethods = {
  getPivotDetails(pivotItemInfo: IPivotItemInfo[]): unknown[][] | void {
    if (!this.resolved) return;
    // Preserve the fixed two-element readonly path tuple expected by filterRows.
    const path = (pivotItemInfo ?? []).map(info => [info.fieldName, String(info.fieldItem)] as const);
    const rows = filterRows(this.cache, path);
    const out: unknown[][] = [this.resolved.fields.slice()];
    for (const r of rows) out.push(this.resolved.rows[r]!.slice());
    return out;
  },
  getPivotAreaRanges(pivotArea: IPivotArea): Range[] {
    if (!this.layoutModel) return [];
    const model = this.layoutModel;
    const cells = this.layoutModel.cells.filter(cell => this.matchesArea(cell, pivotArea));
    const ranges: Range[] = [];
    for (const cell of cells)
      ranges.push(new Range(this.row + cell.row, this.col + cell.col, 1, 1));
    void model;
    return mergeRanges(ranges);
  },
} satisfies ThisType<PivotTableState>;
export interface PivotAreaRangesApi {
  /** Returns source header and rows matching the specified field/item path; undefined before source resolution. */
  getPivotDetails(pivotItemInfo: IPivotItemInfo[]): unknown[][] | void;
  /** Returns merged worksheet-coordinate ranges of current output cells matching the area. */
  getPivotAreaRanges(pivotArea: IPivotArea): Range[];
}
