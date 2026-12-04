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

/**
 * Holds conditions, active column offsets, excluded rows and sort state for
 * a sheet range or table. Override onFilter to customize how exclusions affect visibility.
 */
export class RowFilterBase {
  readonly typeName: string = 'RowFilterBase';
  /** Explicit data rectangle: every row in this range is eligible for filtering. */
  range: Range | null;
  /** Copy of the attached range; no automatic expansion to adjacent data. */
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
  /** Button visibility uses absolute sheet columns for a range filter, relative columns for a table filter. A boolean alone sets all buttons. */
  filterButtonVisible(col?: number | boolean, value?: boolean): boolean | this {
    return filterButtonVisibility(this, col, value);
  }
  /** Replaces the conditions for a zero-based range-relative column; call filter() to apply them. */
  addFilterItem(col: number, condition: Condition | Condition[]): void {
    const list = Array.isArray(condition) ? condition : [condition];
    this.items.set(col, list);
  }
  /** Removes the conditions and recalculates visibility if this range-relative column was active. */
  removeFilterItems(col: number): void {
    this.items.delete(col);
    if (!this.filteredColumns.has(col)) return;
    this.filteredColumns.delete(col);
    // TASK 105 (trial probe): releasing a filtered column re-runs the filter so the
    // rows that column hid become visible again.
    this.filter();
  }
  /** Returns a new array of the conditions for the range-relative column, including inactive conditions. */
  getFilterItems(col: number): Condition[] {
    return [...(this.items.get(col) ?? [])];
  }
  /** Conditions belonging to columns activated by filter(), not the matching cell values. */
  getFilteredItems(): Condition[] {
    return [...this.filteredColumns].flatMap((column) => this.items.get(column) ?? []);
  }
  /** With a relative column index, reports activation; without one, reports whether any rows are excluded. */
  isFiltered(col?: number): boolean {
    if (col === undefined) return this.filtered.size > 0;
    return this.filteredColumns.has(col);
  }
  /** Tests the absolute zero-based sheet row against the last evaluated exclusion set. */
  isRowFilteredOut(row: number): boolean {
    return this.filtered.has(row);
  }
  /** Returns SortState for the absolute column last passed to sortColumn, or none. */
  getSortState(col: number): number {
    if (!this.sort || this.sort.index !== col) return SortState.none;
    return this.sort.ascending ? SortState.ascending : SortState.descending;
  }
  /** Reads default dialog sections plus overrides, or replaces the overrides. This does not apply a filter. */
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
  /**
   * Evaluates the active columns (OR within a column, AND across columns).
   * @param col Optional zero-based offset within the range; omit to activate every configured column.
   * @remarks Requires attachment to a sheet. Emits filtering/filtered events around onFilter and may move the viewport.
   */
  filter(col?: number): void {
    filterApply(this, col);
  }
  private eventArgs(columns: number[], action: number): JsonRecord {
    return filterEventArgs(this, columns, action);
  }
  /**
   * Clears activation and restores row visibility without deleting the conditions.
   * @param col Optional range-relative column to deactivate.
   * @remarks Partial: clearing one column also clears the excluded-row set; call filter again to evaluate other active columns.
   */
  unfilter(col?: number): void {
    filterClear(this, col);
  }
  /** Clears conditions, selection, button overrides and sort state; restores visibility within the attached rectangle. */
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
  /** Sorts entire rows within the filter rectangle by an absolute zero-based sheet column and records the requested order. */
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
  /** Restores stored filter configuration and exclusions without reevaluating cell values or applying visibility. */
  fromJSON(settings: object): void {
    filterJsonRead(this, settings);
  }
  /** Opens the menu at a sheet hit position (absolute column and optional pixel x/y); no-op without a rendered view or range. */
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

/**
 * A row filter that uses the default visibility-changing hook. Attach it to
 * a worksheet with rowFilter before evaluating conditions.
 * @example
 * const filter = new GC.Spread.Sheets.Filter.HideRowFilter(new GC.Spread.Sheets.Range(1, 0, 4, 2));
 * sheet.rowFilter(filter);
 * filter.filter();
 */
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
