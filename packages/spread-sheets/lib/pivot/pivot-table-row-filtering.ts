import { PivotTableFieldType } from './types.ts';
import { filterRows } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotRowFilteringMethods = {
  /** Source rows matching the page-field selection plus the given path. */
  rowsFor(path: readonly (readonly [string, string | null])[]): number[] {
    const page: (readonly [string, string | null])[] = [];
    for (const model of this.areaFields(PivotTableFieldType.filterField)) {
      const filter = model.labelFilter;
      if (
        filter &&
        'textItem' in filter &&
        !filter.textItem.isAll &&
        filter.textItem.list.length
      ) {
        for (const item of filter.textItem.list)
          page.push([model.sourceName, String(item)]);
      }
    }
    const rows = filterRows(this.cache, [...page, ...path]);
    let out = rows;
    if (this.filteredRows)
      out = out.filter((row) => this.filteredRows!.has(row));
    const slicerRows = this._slicerRowFilter();
    if (slicerRows) out = out.filter((row) => slicerRows.has(row));
    return out;
  },
  /**
   * Rows kept by the label filters of the row and column fields: the trial
   * excludes filtered-out items from every aggregate, grand totals included.
   */
  computeFilteredRows(): void {
    this.filteredRows = undefined;
    const models = [
      ...this.areaFields(PivotTableFieldType.rowField),
      ...this.areaFields(PivotTableFieldType.columnField),
    ].filter(
      (model) =>
        model.labelFilter !== undefined || model.valueFilter !== undefined,
    );
    if (!models.length) return;
    const allowed = models.map((model) => this.filteredItemSet(model));
    const keep = new Set<number>();
    for (let row = 0; row < this.cache.rows.length; row++) {
      let included = true;
      for (const [index, model] of models.entries()) {
        const text = this.cache.rawText(row, model.sourceName);
        if (text == null || !allowed[index]!.has(text)) {
          included = false;
          break;
        }
      }
      if (included) keep.add(row);
    }
    this.filteredRows = keep;
  },
} satisfies ThisType<PivotTableState>;
