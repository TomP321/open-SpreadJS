import { Range } from '../primitives.ts';
import type { IPivotArea } from './types.ts';
import { PivotTableFieldType } from './types.ts';
import type { LayoutCell } from './layout.ts';
import {
  COLUMN_LABELS_CAPTION,
  GRAND_TOTAL_CAPTION,
} from './pivot-table-defaults.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotRangeAreasMethods = {
  /** @internal Pivot areas intersecting a sheet range (trial
   * `getRangePivotAreas` shape: one entry per touched area, fixed order). */
  _rangeAreas(range: Range): IPivotArea[] {
    if (!this.layoutModel) return [];
    const hits = new Set<string>();
    const rowFields = this.areaFields(PivotTableFieldType.rowField);
    const colFields = this.areaFields(PivotTableFieldType.columnField);
    const touched = new Map<string, LayoutCell[]>();
    const touch = (key: string, cell: LayoutCell): void => {
      hits.add(key);
      const list = touched.get(key) ?? [];
      list.push(cell);
      touched.set(key, list);
    };
    for (const cell of this.layoutModel.cells) {
      const r = this.row + cell.row,
        c = this.col + cell.col;
      if (!range.contains(r, c)) continue;
      if (
        cell.kind === 'corner' &&
        cell.text !== undefined &&
        cell.filterButton
      )
        touch('corner', cell);
      else if (cell.kind === 'corner') touch('first', cell);
      if (cell.filterButton && cell.kind === 'corner')
        touch('button-row', cell);
      if (cell.filterButton && cell.kind === 'colHeader')
        touch('button-col', cell);
      if (cell.kind === 'rowLabel' || cell.kind === 'subtotalLabel')
        touch('rowLabels', cell);
      if (cell.kind === 'grandLabel') touch('grandRow', cell);
      if (
        cell.kind === 'colHeader' &&
        cell.text !== undefined &&
        cell.text !== COLUMN_LABELS_CAPTION &&
        cell.text !== GRAND_TOTAL_CAPTION &&
        !/^ Total /.test(cell.text)
      )
        touch('colItemLabels', cell);
      if (
        cell.kind === 'colHeader' &&
        (cell.text === GRAND_TOTAL_CAPTION ||
          /^ Total /.test(String(cell.text ?? '')))
      )
        touch('grandCol', cell);
      if (cell.kind === 'colHeader' && cell.text === COLUMN_LABELS_CAPTION)
        touch('topRight', cell);
      if (
        cell.kind === 'value' ||
        cell.kind === 'subtotalValue' ||
        cell.kind === 'grandValue'
      )
        touch('data', cell);
    }
    const out: IPivotArea[] = [];
    if (hits.has('corner')) out.push({ type: 5, labelOnly: true });
    if (hits.has('button-row')) {
      const f = rowFields[rowFields.length - 1];
      if (f) out.push({ type: 1, labelOnly: true, fieldName: f.displayName });
    }
    if (hits.has('button-col')) {
      const f = colFields[0];
      if (f) out.push({ type: 1, labelOnly: true, fieldName: f.displayName });
    }
    if (hits.has('topRight')) out.push({ type: 7 });
    if (hits.has('colItemLabels')) {
      const f = colFields[0];
      if (f)
        out.push({
          labelOnly: true,
          references: [
            { fieldName: f.sourceName, items: this.allItemsOrdered(f) },
          ],
        });
    }
    if (hits.has('grandCol')) out.push({ labelOnly: true, grandCol: true });
    if (hits.has('rowLabels')) {
      const f = rowFields[rowFields.length - 1];
      if (f)
        out.push({
          labelOnly: true,
          references: [
            { fieldName: f.sourceName, items: this.allItemsOrdered(f) },
          ],
        });
    }
    if (hits.has('grandRow')) out.push({ labelOnly: true, grandRow: true });
    if (hits.has('data')) out.push({});
    return out;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotRangeAreasApi {
  /** @internal Pivot areas intersecting a sheet range (trial
   * `getRangePivotAreas` shape: one entry per touched area, fixed order). */
  _rangeAreas(range: Range): IPivotArea[];
}
