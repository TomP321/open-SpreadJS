import type { IPivotArea, IPivotItemInfo } from './types.ts';
import { filterRows } from './engine.ts';
import { Range } from '../primitives.ts';
import { mergeRanges } from './pivot-table-area-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotAreaRangesMethods = {
  getPivotDetails(pivotItemInfo: IPivotItemInfo[]): unknown[][] | void {
    if (!this.resolved) return;
    // Preserve the fixed two-element readonly path tuple expected by filterRows.
    const path = (pivotItemInfo ?? []).map(
      (info) => [info.fieldName, String(info.fieldItem)] as const,
    );
    const rows = filterRows(this.cache, path);
    const out: unknown[][] = [this.resolved.fields.slice()];
    for (const r of rows) out.push(this.resolved.rows[r]!.slice());
    return out;
  },
  getPivotAreaRanges(pivotArea: IPivotArea): Range[] {
    if (!this.layoutModel) return [];
    const model = this.layoutModel;
    const cells = this.layoutModel.cells.filter((cell) =>
      this.matchesArea(cell, pivotArea),
    );
    const ranges: Range[] = [];
    for (const cell of cells)
      ranges.push(new Range(this.row + cell.row, this.col + cell.col, 1, 1));
    void model;
    return mergeRanges(ranges);
  },
} satisfies ThisType<PivotTableState>;
export interface PivotAreaRangesApi {
  /** Restituisce l'intestazione e le righe sorgente corrispondenti al percorso di campi ed elementi specificato; undefined prima della risoluzione della sorgente. */
  getPivotDetails(pivotItemInfo: IPivotItemInfo[]): unknown[][] | void;
  /** Restituisce gli intervalli accorpati, in coordinate del foglio, delle celle di output correnti corrispondenti all'area. */
  getPivotAreaRanges(pivotArea: IPivotArea): Range[];
}
