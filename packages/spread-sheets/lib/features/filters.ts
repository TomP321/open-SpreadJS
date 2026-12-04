/**
 * Sorting and row filters. The filter model mirrors the trial's public API and
 * serialisation, including its quirks (the header row participates in value
 * filtering and sortColumn reorders the whole range).
 */
import { Range } from '../primitives.ts';
import { SortState } from './filter-enums.ts';
import type { Worksheet } from '../worksheet.ts';
import { Condition } from './conditions.ts';
import { type JsonRecord } from '../serialization.ts';
import { sortRange } from './sort-range.ts';
import { filterApply } from './filter-apply.ts';
import { filterClear } from './filter-clear.ts';
import { filterJsonWrite } from './filter-json-write.ts';
import { filterJsonRead } from './filter-json-read.ts';
import { filterButtonVisibility } from './filter-button-visibility.ts';
import { filterEventArgs } from './filter-event-args.ts';
import { instanceProperties } from '../not-implemented.ts';

export type { SortInfo } from './sort-types.ts';
export { sortRange } from './sort-range.ts';
export { filterToJSON, filterFromJSON } from './filter-json.ts';

/** Public base filter shared by HideRowFilter (and table filters). */
export class RowFilterBase {
  readonly typeName: string = 'RowFilterBase';
  range: Range | null;
  extendedRange: Range | null;
  private items = new Map<number, Condition[]>();
  private filtered = new Set<number>();
  private filteredColumns = new Set<number>();
  private buttons = new Map<number, boolean>();
  private sort: { index: number; ascending: boolean; compareFunction: null } | null = null;
  private dialogVisible: JsonRecord = {};
  showFilterButton = true;
  private suppressFilteredOut = false;
  protected sheet?: Worksheet;
  private tableName?: string;
  _table(name: string): void { this.tableName = name; }
  constructor(range?: Range) {
    this.range = range ? new Range(range.row, range.col, range.rowCount, range.colCount) : null;
    this.extendedRange = this.range;
  }
  _attach(sheet: Worksheet): void {
    this.sheet = sheet;
    if (this.range) {
      this.extendedRange = new Range(this.range.row, this.range.col, this.range.rowCount, this.range.colCount);
      // The trial materialises button visibility on attach only while the
      // view is live; table filters always materialise it.
      if (!this.buttons.size && !sheet.isPaintSuspended())
        for (let c = 0; c < this.range.colCount; c++) this.buttons.set(c, true);
    }
  }
  private columnCount(): number {
    return this.range?.colCount ?? 0;
  }
  /**
   * TASK 75 (Set Filter probe + the published `filterButtonVisible(2, false)` example):
   * the sheet-level filter addresses its buttons by the ABSOLUTE sheet column, a table
   * filter by the table column index. Internally (and in the table JSON) the map stays
   * range-relative; only the public index and the sheet JSON shift by `range.col`.
   */
  private buttonOffset(): number {
    return this.tableName || !this.range || this.range.col < 0 ? 0 : this.range.col;
  }
  /** A public/serialised column -> the internal range-relative key. */
  private buttonKey(col: number): number {
    return col - this.buttonOffset();
  }
  /** The internal range-relative key -> the public/serialised column. */
  private buttonColumn(key: number): number {
    return key + this.buttonOffset();
  }
  filterButtonVisible(col?: number | boolean, value?: boolean): boolean | this {
    return filterButtonVisibility(this, col, value);
  }
  addFilterItem(col: number, condition: Condition | Condition[]): void {
    const list = Array.isArray(condition) ? condition : [condition];
    this.items.set(col, list);
  }
  removeFilterItems(col: number): void {
    this.items.delete(col);
    if (!this.filteredColumns.has(col)) return;
    this.filteredColumns.delete(col);
    // TASK 105 (trial probe): releasing a filtered column re-runs the filter so the
    // rows that column hid become visible again.
    this.filter();
  }
  getFilterItems(col: number): Condition[] {
    return [...(this.items.get(col) ?? [])];
  }
  getFilteredItems(): Condition[] {
    return [...this.filteredColumns].flatMap((column) => this.items.get(column) ?? []);
  }
  isFiltered(col?: number): boolean {
    if (col === undefined) return this.filtered.size > 0;
    return this.filteredColumns.has(col);
  }
  isRowFilteredOut(row: number): boolean {
    return this.filtered.has(row);
  }
  getSortState(col: number): number {
    if (!this.sort || this.sort.index !== col) return SortState.none;
    return this.sort.ascending ? SortState.ascending : SortState.descending;
  }
  filterDialogVisibleInfo(visibleInfo?: JsonRecord): JsonRecord | this {
    if (visibleInfo === undefined)
      return {
        sortByValue: true,
        sortByColor: true,
        filterByColor: true,
        filterByValue: true,
        listFilterArea: true,
        ...this.dialogVisible,
      };
    this.dialogVisible = { ...visibleInfo };
    return this;
  }
  _hasButtons(): boolean {
    return this.buttons.size > 0;
  }
  _clearButtons(): void {
    this.buttons.clear();
  }
  private setRowVisible(row: number, visible: boolean): void {
    /* Trial (TASK 75 sweep): a filter shows/hides rows behind the scenes — the restore path
     * leaves no `visible: true` record in the workbook, unlike the public setter.
     * TASK 139 (battery `g1.filter_api`, official rows `[{visible:false, isFilter:true}]`):
     * filter-hidden rows carry the `isFilter` marker; the restore path drops it. */
    if (visible) {
      this.sheet?._restoreRowVisibility(row);
      this.sheet?.rows.clearFilterHidden(row);
    } else {
      this.sheet?.setRowVisible(row, false);
      this.sheet?.rows.markFilterHidden(row);
    }
  }
  filter(col?: number): void {
    filterApply(this, col);
  }
  private eventArgs(columns: number[], action: number): JsonRecord {
    return filterEventArgs(this, columns, action);
  }
  unfilter(col?: number): void {
    filterClear(this, col);
  }
  reset(): void {
    this.items.clear();
    this.filtered.clear();
    this.filteredColumns.clear();
    this.buttons.clear();
    this.sort = null;
    this.dialogVisible = {};
    if (this.sheet && this.range)
      for (let row = this.range.row; row < this.range.row + this.range.rowCount; row++)
        this.sheet._restoreRowVisibility(row);
  }
  sortColumn(col: number, ascending: boolean): void {
    if (!this.sheet || !this.range) return;
    sortRange(this.sheet, this.range.row, this.range.col, this.range.rowCount, this.range.colCount, true, [
      { index: col, ascending },
    ]);
    this.sort = { index: col, ascending, compareFunction: null };
  }
  toJSON(): JsonRecord {
    return filterJsonWrite(this);
  }
  fromJSON(settings: object): void {
    filterJsonRead(this, settings);
  }
  openFilterDialog(hitInfo: unknown): void {
    // The public hit information is structural; keep the raw coordinates and defaults.
    const hit = hitInfo as { col?: number; x?: number; y?: number; row?: number };
    const view = this.sheet?._view();
    if (!view || !this.range) return;
    const column = Math.max(0, (hit.col ?? this.range.col) - this.range.col);
    const cell = view.cellRect(hit.row ?? this.range.row, this.range.col + column);
    view.interaction.openFilter(this, column, hit.x ?? cell.x, hit.y ?? cell.y, this.sheet!.getText(Math.max(0, this.range.row - 1), this.range.col + column));
  }
  /**
   * Overridable filter-action hook (TASK 105, trial probe of the documented
   * subclass recipe): `filter()` and `unfilter()` call it with the filtered-out
   * rows; the standard implementation applies the row visibility, and a user
   * subclass that replaces it opts out of the hiding, exactly like the trial.
   */
  onFilter(args: unknown): void {
    const sheet = this.sheet;
    if (!sheet || !this.range) return;
    // The public callback takes unknown; optional raw row lists retain the existing default.
    const filteredOut = new Set(((args as { filteredOutRows?: number[] })?.filteredOutRows ?? []));
    for (let row = this.range.row; row < this.range.row + this.range.rowCount; row++) this.setRowVisible(row, !filteredOut.has(row));
  }
}

export class HideRowFilter extends RowFilterBase {
  override readonly typeName: string = 'HideRowFilter';
  override filterDialogVisibleInfo(visibleInfo?: JsonRecord): JsonRecord | this {
    return super.filterDialogVisibleInfo(visibleInfo);
  }
}


// `RowFilterBase.range`/`extendedRange`/`typeName` are declared data properties:
// the trial stores them on every filter instance (probe t105 `filter`), the
// constructor above shadows these lazy prototype accessors with the real values.
instanceProperties(RowFilterBase, 'extendedRange', 'range', 'typeName');
