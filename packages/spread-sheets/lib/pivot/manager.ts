/**
 * `worksheet.pivotTables` — the sheet-scoped pivot table manager
 * (TASK 41 item 1). Names must be unique across the whole workbook.
 */
import type { Range } from '../primitives.ts';
import type { PivotTable, PivotSheet } from './pivot-table.ts';
import type { PivotTableTheme } from './theme.ts';
import type { IPivotAreasCollection, IPivotTableOption, PivotSource } from './types.ts';
import type { PivotTableLayoutType } from './types.ts';
import type { ManagerState } from './manager-state.ts';
import { addPivotTable } from './manager-add.ts';
import { restorePivotTable } from './manager-restore.ts';
import { findPivotTable, getRangePivotAreas } from './manager-queries.ts';
export { nextCacheId } from './manager-cache-id.ts';
export class PivotTableManager {
  private tables: PivotTable[] = [];
  private customSortList: string[] = [];
  constructor(private sheet: PivotSheet & object) { /* registered per worksheet */ }

  /** @internal */
  _attach(table: PivotTable): void {
    if (!this.tables.includes(table)) this.tables.push(table);
  }

  /** @internal */
  _detach(table: PivotTable): void {
    const index = this.tables.indexOf(table);
    if (index >= 0) this.tables.splice(index, 1);
  }

  /** @internal */
  _rename(oldName: string, newName: string): void {
    void oldName; void newName;
  }

  /** @internal Whether the sheet has any pivot table (serialization fast path). */
  _hasAny(): boolean { return this.tables.length > 0; }

  /** @internal */
  _list(): PivotTable[] { return this.tables.slice(); }

  add(
    name: string,
    sourceData: PivotSource,
    row: number,
    col: number,
    layout?: PivotTableLayoutType,
    theme?: string | PivotTableTheme,
    options?: IPivotTableOption,
  ): PivotTable {
    // The extracted operation uses the manager's private state without changing its public type.
    return addPivotTable.call(this as unknown as ManagerState, name, sourceData, row, col, layout, theme, options);
  }

  all(): PivotTable[] { return this.tables.slice(); }

  get(name: string): PivotTable {
    // The declared API returns PivotTable even though a missing name yields undefined.
    return this.findByName(name) as PivotTable;
  }

  findPivotTable(r: number, c: number): PivotTable {
    return findPivotTable(this.tables, r, c);
  }

  remove(name: string): void {
    const table = this.findByName(name);
    if (!table) return;
    table._dispose();
    this.tables = this.tables.filter(item => item !== table);
  }

  /**
   * @internal Rebuild one pivot from a `sheet.toJSON().pivotTables[i]` entry
   * plus its workbook `pivotCaches` record (trial JSON shapes, item 4).
   */
  _restore(entry: Record<string, unknown>, cache: Record<string, unknown> | undefined): PivotTable | undefined {
    // Restore shares the same private state view as construction.
    return restorePivotTable.call(this as unknown as ManagerState, entry, cache);
  }

  /** Workbook-scoped custom sort list shared with the sort engine. */
  customList(customList?: string[]): string[] | void {
    if (customList === undefined) return this.customSortList.slice();
    this.customSortList = Array.isArray(customList) ? customList.map(String) : [];
  }

  /** Trial shape: `{ [pivotTableName]: IPivotArea[] }` (areas intersecting). */
  getRangePivotAreas(range: Range): IPivotAreasCollection {
    return getRangePivotAreas(this.tables, range);
  }

  private findByName(name: string): PivotTable | undefined {
    const wanted = String(name).toLowerCase();
    return this.tables.find(table => String(table.name()).toLowerCase() === wanted);
  }
}
