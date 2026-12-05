/**
 * `worksheet.pivotTables` — the sheet-scoped pivot table manager
 * (TASK 41 item 1). The local manager checks names for duplicates on add.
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
/**
 * Sheet-scoped registry of pivot reports; use it to create, locate and remove
 * reports without constructing their source caches yourself.
 * @example
 * sheet.pivotTables.add('Summary', 'Data!A1:C10', 0, 0);
 * sheet.pivotTables.remove('Summary');
 */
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

  /** Creates a report at zero-based sheet coordinates; duplicate names in this manager throw. */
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

  /** Case-insensitive lookup; returns undefined for a missing name despite the declared return type. */
  get(name: string): PivotTable {
    // The declared API returns PivotTable even though a missing name yields undefined.
    return this.findByName(name) as PivotTable;
  }

  /** Finds a page or content area containing the zero-based cell; returns null if absent. */
  findPivotTable(r: number, c: number): PivotTable {
    return findPivotTable(this.tables, r, c);
  }

  /** Removes the report and clears the values and styles it wrote; missing names are ignored. */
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

  /** Reads or replaces this manager’s custom sort list; the getter returns a copy. */
  customList(customList?: string[]): string[] | void {
    if (customList === undefined) return this.customSortList.slice();
    this.customSortList = Array.isArray(customList) ? customList.map(String) : [];
  }

  /** Returns intersecting pivot areas keyed by report name for a worksheet range. */
  getRangePivotAreas(range: Range): IPivotAreasCollection {
    return getRangePivotAreas(this.tables, range);
  }

  private findByName(name: string): PivotTable | undefined {
    const wanted = String(name).toLowerCase();
    return this.tables.find(table => String(table.name()).toLowerCase() === wanted);
  }
}
