import { _attach, _resize, _shift, _styleFor, fromJSON, toJSON } from './table-ops.ts';
import { Style, Range } from '../primitives.ts';
import { type Worksheet } from '../worksheet.ts';
import { HideRowFilter } from './filters.ts';
import { type JsonRecord } from '../serialization.ts';
import { TableColumn, TableTheme, TableThemes, themeByName } from './table-style.ts';
import { TableSlicerData } from './slicers/table-data.ts';
import { isValidTableName } from './table-name.ts';
import { tableMutationState } from './table-mutation-state.ts';
import { tableGrowRowCount, tableGrowColCount, tableGrow } from './table-growth.ts';
import { tableShowHeader, tableShowFooter, tableFilterButtonVisible, tableWriteFooterValues } from './table-header-footer.ts';
import { tableResetColumns, tableSetHeaderColumn, tableSyncNamesFromHeader } from './table-column-names.ts';
import { tableSetColumnFormula, tableSetColumnDataFormula, tableWriteDataFormulas } from './table-formulas.ts';
import { tableGetDirtyRows, tableShiftDirtyRows, tableClearPendingChanges } from './table-dirty-rows.ts';
import { tableBoundRecords, tableBindingValue, tableSetBindingValue } from './table-binding-values.ts';
import { tableRefreshBinding, tableBind, tableBindColumns } from './table-binding-refresh.ts';
import { tableParamIndex, tableCheckMoveConflict } from './table-mutation-validation.ts';
import { tableBlankColumnName } from './table-blank-column-name.ts';
import { tableInsertColumns } from './table-insert-columns.ts';
import { tableDeleteColumns } from './table-delete-columns.ts';
import { tableInsertRows, tableDeleteRows } from './table-mutate-rows.ts';

export interface TableOptions {
  showHeader?: boolean;
  showFooter?: boolean;
  useFooterDropDownList?: boolean;
  showResizeHandle?: boolean;
}

export class Table {
  sheet!: Worksheet;
  tableName = 'Table1';
  row = 0;
  col = 0;
  rowCount = 1;
  colCount = 1;
  options: Required<TableOptions> & { bandRows: boolean; bandColumns: boolean; highlightFirstColumn: boolean; highlightLastColumn: boolean; allowAutoExpand: boolean; autoGenerateColumns: boolean; bindingPath: string; expandBoundRows: boolean } = {
    showHeader: true,
    showFooter: false,
    useFooterDropDownList: false,
    showResizeHandle: false,
    bandRows: true,
    bandColumns: false,
    highlightFirstColumn: false,
    highlightLastColumn: false,
    allowAutoExpand: true,
    autoGenerateColumns: true,
    bindingPath: '',
    expandBoundRows: false,
  };
  tableStyle!: TableTheme;
  columns: TableColumn[] = [];
  filter: HideRowFilter;
  layoutStyles = new Map<number, JsonRecord>();
  dataSource: unknown = null;
  parsedFromJSON = false;
  reservedElement: unknown = undefined;
  /** Column indices the trial auto-named (`Column…`/derived names) on expansion. */
  _blankColumns = new Set<number>();

  constructor(
    name?: string,
    row?: number,
    col?: number,
    rowCount?: number,
    colCount?: number,
    style?: string | TableTheme,
    options?: TableOptions,
  ) {
    this.tableName = name ?? 'Table1';
    this.row = row ?? 0;
    this.col = col ?? 0;
    this.rowCount = rowCount ?? 1;
    this.colCount = colCount ?? 1;
    if (options)
      for (const key of ['showHeader', 'showFooter', 'useFooterDropDownList', 'showResizeHandle'] as const)
        if (options[key] !== undefined) this.options[key] = options[key]!;
    if (this.options.showHeader) {
      this.row += 1;
      this.rowCount = Math.max(0, this.rowCount - 1);
    }
    if (this.options.showFooter) this.rowCount = Math.max(0, this.rowCount - 1);
    const selectedTheme = typeof style === 'string' ? themeByName(style) : style;
    // Built-in themes are installed dynamically; keep lazy fallback to the catalog.
    this.tableStyle = selectedTheme ?? (TableThemes.medium2 as TableTheme);
    this.filter = new HideRowFilter();
    this.filter.showFilterButton = true;
    this.resetColumns();
  }
  _attach(sheet: Worksheet): void {
    _attach(this, sheet);
  }
  _isAttached(): boolean {
    return !!this.sheet;
  }
  writeHeaderValues(): void {
    // TASK 132 (trial `t132-unbound/boundAfter/fds`): a table header is never a stored
    // cell — the trial answers the column name virtually (json `data` stays empty and
    // no dirty rows appear). Only the display needs a repaint.
    this.sheet?.invalidateLayout();
  }
  resetColumns(): void {
    tableResetColumns(this);
  }
  name(value?: string): unknown {
    if (value === undefined) return this.tableName;
    if (!isValidTableName(value)) throw new Error('The table name is not valid.');
    if (this.sheet && this.sheet.tables.findByName(value) && this.sheet.tables.findByName(value) !== this)
      throw new Error('The current worksheet already exists in a table with the same name.');
    this.tableName = value;
    this.sheet?._tablesChanged();
    return this;
  }
  range(): Range {
    const start = this.options.showHeader ? this.row - 1 : this.row;
    return new Range(
      start,
      this.col,
      this.rowCount + (this.options.showHeader ? 1 : 0) + (this.options.showFooter ? 1 : 0),
      this.colCount,
    );
  }
  dataRange(): Range {
    return new Range(this.row, this.col, this.rowCount, this.colCount);
  }
  headerIndex(): number {
    return this.options.showHeader ? this.row - 1 : -1;
  }
  footerIndex(): number {
    return this.options.showFooter ? this.row + this.rowCount : -1;
  }
  /**
   * Internal (Designer table row commands): grow/shrink the table's own row span without touching
   * sheet row metadata. The caller has already shifted the cells inside the table's columns
   * (`Worksheet._shiftRowsInColumns`), matching the trial's Insert/Delete Table Rows behaviour.
   */
  _growRowCount(delta: number): void {
    tableGrowRowCount(this, delta);
  }
  /** Internal mirror of `_growRowCount` for the table's columns. */
  _growColCount(delta: number): void {
    tableGrowColCount(this, delta);
  }
  showHeader(value?: boolean): unknown {
    return tableShowHeader(this, value);
  }
  showFooter(value?: boolean, isFooterInserted?: boolean): unknown {
    return tableShowFooter(this, value, isFooterInserted);
  }
  useFooterDropDownList(value?: boolean): unknown {
    if (value === undefined) return this.options.useFooterDropDownList;
    this.options.useFooterDropDownList = value;
    return this;
  }
  showResizeHandle(value?: boolean): unknown {
    if (value === undefined) return this.options.showResizeHandle;
    if (this.options.showResizeHandle === value) return this;
    this.options.showResizeHandle = value;
    this.sheet?._tablesChanged(); // TASK 109: the corner handle is a paint-level option
    return this;
  }
  bandRows(value?: boolean): unknown {
    if (value === undefined) return this.options.bandRows;
    if (this.options.bandRows === value) return this;
    this.options.bandRows = value;
    this.sheet?._tablesChanged(); // TASK 109: bands live in the resolved-style cache
    return this;
  }
  bandColumns(value?: boolean): unknown {
    if (value === undefined) return this.options.bandColumns;
    if (this.options.bandColumns === value) return this;
    this.options.bandColumns = value;
    this.sheet?._tablesChanged();
    return this;
  }
  highlightFirstColumn(value?: boolean): unknown {
    if (value === undefined) return this.options.highlightFirstColumn;
    if (this.options.highlightFirstColumn === value) return this;
    this.options.highlightFirstColumn = value;
    this.sheet?._tablesChanged();
    return this;
  }
  highlightLastColumn(value?: boolean): unknown {
    if (value === undefined) return this.options.highlightLastColumn;
    if (this.options.highlightLastColumn === value) return this;
    this.options.highlightLastColumn = value;
    this.sheet?._tablesChanged();
    return this;
  }
  allowAutoExpand(value?: boolean): unknown {
    if (value === undefined) return this.options.allowAutoExpand;
    this.options.allowAutoExpand = value;
    return this;
  }
  autoGenerateColumns(value?: boolean): unknown {
    if (value === undefined) return this.options.autoGenerateColumns;
    this.options.autoGenerateColumns = value;
    return this;
  }
  expandBoundRows(value?: boolean): unknown {
    if (value === undefined) return this.options.expandBoundRows;
    this.options.expandBoundRows = value;
    return this;
  }
  bindingPath(value?: string): unknown {
    if (value === undefined) return this.options.bindingPath;
    this.options.bindingPath = value;
    this._refreshBinding();
    return this;
  }
  style(value?: string | TableTheme): unknown {
    if (value === undefined) {
      // A cleared style (`style(null)`, the gallery's Clear) reads back as null.
      if (!this.tableStyle) return null;
      const copy = new TableTheme(this.tableStyle.toJSON());
      return copy;
    }
    this.tableStyle = typeof value === 'string' ? themeByName(value) ?? this.tableStyle : value;
    this.sheet?.invalidateLayout();
    return this;
  }
  getStyleName(): string | undefined {
    const name = this.tableStyle?.name?.();
    return name ? String(name).toLowerCase() : undefined;
  }
  filterButtonVisible(tableColumnIndex?: number | boolean, value?: boolean): unknown {
    return tableFilterButtonVisible(this, tableColumnIndex, value);
  }
  rowFilter(): HideRowFilter {
    this.filter._table(this.tableName);
    return this.filter;
  }
  getColumnName(tableColumnIndex: number): string {
    return String(this.columns[tableColumnIndex]?.name() ?? '');
  }
  setColumnName(tableColumnIndex: number, name: string): this {
    const column = this.columns[tableColumnIndex];
    if (column) {
      column.name(name);
      if (this.options.showHeader) this.sheet?.setValue(this.headerIndex(), this.col + tableColumnIndex, name);
      this.sheet?._tablesChanged();
    }
    return this;
  }
  getColumnDataField(tableColumnIndex: number): string {
    return String(this.columns[tableColumnIndex]?.dataField() ?? '');
  }
  setColumnDataField(tableColumnIndex: number, dataField: string): this {
    this.columns[tableColumnIndex]?.dataField(dataField);
    return this;
  }
  getColumnFormula(tableColumnIndex: number): string {
    const fields = this.columns[tableColumnIndex].fields;
    return String(fields.formula ?? fields.footerFormula ?? '');
  }
  setColumnFormula(tableColumnIndex: number, formula: string): this {
    return tableSetColumnFormula(this, tableColumnIndex, formula);
  }
  setColumnDataFormula(tableColumnIndex: number, formula: string | null): this {
    return tableSetColumnDataFormula(this, tableColumnIndex, formula);
  }
  writeDataFormulas(): void {
    tableWriteDataFormulas(this);
  }
  getColumnValue(tableColumnIndex: number): unknown {
    const column = this.columns[tableColumnIndex];
    return column?.fields.value ?? null;
  }
  setColumnValue(tableColumnIndex: number, value: object): this {
    const column = this.columns[tableColumnIndex];
    if (column) column.fields.value = value;
    return this;
  }
  columnLayoutStyle(tableColumnIndex: number, value?: JsonRecord): unknown {
    if (value === undefined) return this.layoutStyles.get(tableColumnIndex) ?? {};
    this.layoutStyles.set(tableColumnIndex, value);
    return this;
  }
  layoutStyle(value?: JsonRecord): unknown {
    if (value === undefined) return Object.fromEntries(this.layoutStyles);
    for (const [index, style] of Object.entries(value))
      // The public layout record is open; preserve the original nested values.
      this.layoutStyles.set(Number(index), style as JsonRecord);
    return this;
  }
  writeFooterValues(): void {
    tableWriteFooterValues(this);
  }
  getBindingSource(): object | null {
    // Keep the raw binding source even if a caller passed a primitive via the binding API.
    return (this.dataSource as object) ?? null;
  }
  /** TASK 132: pending `getDirtyRows` snapshots keyed by data-row index. */
  _dirtyOriginals = new Map<number, object>();
  /** True when the cell is a data cell of this table and the table is data-bound. */
  _isBoundDataCell(row: number, col: number): boolean {
    if (!this.sheet || !this.boundRecords()) return false;
    const data = this.dataRange();
    return data.col <= col && col < data.col + data.colCount && data.row <= row && row < data.row + data.rowCount;
  }
  /**
   * TASK 132 (trial `t132-f40ba-live`): writing a header cell renames the column; a
   * name collision renames the WRITTEN column to `value + 1-based position`
   * (`10,10,10` -> `10,102,103`), and blanking a header renames it to `Column<id>`.
   */
  _setHeaderColumn(index: number, value: unknown): void {
    tableSetHeaderColumn(this, index, value);
  }
  /**
   * TASK 132 (trial `t132-unbound`): the header row IS the column name — a cell write
   * to a table header renames the column instead of touching the cell store.
   */
  headerColumnAt(row: number, col: number): TableColumn | undefined {
    const header = this.headerIndex();
    if (header < 0 || row !== header || col < this.col || col >= this.col + this.colCount) return undefined;
    return this.columns[col - this.col];
  }
  getDirtyRows(): { row: number; originalItem: unknown; item: unknown }[] {
    return tableGetDirtyRows(this);
  }
  /** Shift the dirty-record keys when data rows are inserted/removed. */
  private _shiftDirtyRows(index: number, amount: number, remove: boolean): void {
    tableShiftDirtyRows(this, index, amount, remove);
  }
  clearPendingChanges(): void {
    tableClearPendingChanges(this);
  }
  isTableLayoutDirty(): boolean {
    return false;
  }
  /** The shared slicer-data model for this table (created on first use). */
  _slicerData?: TableSlicerData;
  getSlicerData(): unknown {
    if (!this._slicerData) this._slicerData = new TableSlicerData(this);
    return this._slicerData;
  }
  adjustTableRangeForBind(): void { this._refreshBinding(); }
  boundRecords(): Record<string, unknown>[] | null {
    return tableBoundRecords(this);
  }
  _refreshBinding(): void {
    tableRefreshBinding(this);
  }
  _bindingValue(row: number, col: number): { value: unknown } | undefined {
    return tableBindingValue(this, row, col);
  }
  _setBindingValue(row: number, col: number, value: unknown): void {
    tableSetBindingValue(this, row, col, value);
  }
  bind(columns: TableColumn[], path?: string, dataSource?: object | string): this {
    return tableBind(this, columns, path, dataSource);
  }
  bindColumns(columns: TableColumn[]): void {
    tableBindColumns(this, columns);
  }
  /**
   * TASK 132 (trial `t132-q4b/p2/p3`): the trial carries a `sort` method on Table; it
   * answers `undefined` and reorders neither a bound table's records nor an unbound
   * table's cells (the documented sorting entry points are `sheet.sortRange` and the
   * row filter's `sortColumn`).
   */
  sort(_fields: unknown): void {}

  /* ---- table-scoped structural changes (trial-observed, probes f40c..f40e) ---- */

  /**
   * Integer coercion of a structural-change argument (probes f40c..f40af): a
   * non-numeric string reads as 0, `undefined`/`null` read as 0, but a real
   * negative number is rejected with the axis' range error.
   */
  private _paramIndex(value: unknown, name: 'col' | 'row'): number {
    return tableParamIndex(tableMutationState(this), value, name);
  }

  private _rangeError(name: 'col' | 'row'): Error {
    return new Error(name === 'col' ? 'The param col out of data range of table.' : 'The param row out of data range of table.');
  }

  /**
   * Trial rule (probes f40h-name-decide2 t1, f40c-delete-semantics): the cells a
   * table mutation shifts may only move inside the acting table's own band — an
   * occupied source cell whose destination lands in another table's band is
   * refused.
   */
  private _checkMoveConflict(axis: 'row' | 'col', sourceStart: number, sourceEnd: number, delta: number, crossStart: number, crossEnd: number): void {
    tableCheckMoveConflict(this, axis, sourceStart, sourceEnd, delta, crossStart, crossEnd);
  }

  private _nextColumnId(): number {
    // The fluent getter returns unknown; Math.max performs the original numeric coercion.
    return this.columns.reduce((max, column) => Math.max(max, column.id() as number), 0) + 1;
  }

  /**
   * Column name the trial gives to an inserted column whose header cell is blank.
   * Trial model (probes f40ba-name-a1, f40c, f40e, f40h, f40x-seq-A/B):
   * - base: the name of the column left of the insertion point. When that left
   *   neighbour is itself a blank the trial created, its LAST character is cut
   *   (with leading zeros dropped): `02` -> ``, `12` -> `1`, `Column12` -> `Column1`.
   * - appended number: the 1-based position the first shifted column lands on;
   *   for a tail insertion the left neighbour's trailing number + 1.
   * - when the result collides with an existing name, the trial shortens the base
   *   to the left name minus its last character and appends that last digit + 1
   *   (`10,102,103` insert at 1 -> `11`).
   * - with no usable numeric context the trial counts `Column1, Column2, …`
   *   (continuing the table's existing `Column<n>` counter).
   */
  private _blankColumnName(
    insertAt: number,
    offsetInBlock: number,
    originalColCount: number,
    originalHeaders: string[],
    originalBlankIndices: Set<number>,
    leftNeighborName: string | undefined,
    leftIsBlank: boolean,
    usedNames: Set<string>,
  ): string {
    return tableBlankColumnName(insertAt, offsetInBlock, originalColCount, originalHeaders, originalBlankIndices, leftNeighborName, leftIsBlank, usedNames);
  }

  /**
   * Re-read header cell values into the table's column names (the trial syncs a
   * table's names with its header row lazily; probe f40ba-name-a1: header values
   * written *after* `tables.add` become the column names, duplicates get the
   * 1-based column index appended: `10, 102, 103`). Bound (data-source) tables
   * keep their binding-derived names.
   */
  _syncNamesFromHeader(): void {
    tableSyncNamesFromHeader(this);
  }

  insertColumns(col: number, count: number, isInsertAfter?: boolean): void {
    tableInsertColumns(tableMutationState(this), col, count, isInsertAfter);
  }

  deleteColumns(col: number, count: number): void {
    tableDeleteColumns(tableMutationState(this), col, count);
  }

  insertRows(row: number, count: number, isInsertAfter?: boolean): void {
    tableInsertRows(tableMutationState(this), row, count, isInsertAfter);
  }

  deleteRows(row: number, count: number): void {
    tableDeleteRows(tableMutationState(this), row, count);
  }

  /** Internal: auto-expands by rows/columns. */
  _grow(rows: number, cols: number): void {
    tableGrow(this, rows, cols);
  }

  /** Internal: applies a new range (TableManager.resize). */
  _resize(range: Range): void {
    _resize(this, range);
  }
  /** Internal: repositions the table without reordering its columns. */
  _move(row: number, col: number): void {
    this.row = row + (this.options.showHeader ? 1 : 0);
    this.col = col;
    if (this.sheet) this.writeHeaderValues();
  }
  /** Internal: shifts table bounds after a row/column structural change. */
  _shift(axis: 'row' | 'col', index: number, amount: number, remove: boolean, resize = false): void {
    _shift(this, axis, index, amount, remove, resize);
  }

  /** Resolved role style for a sheet cell; null when the cell is outside this table. */
  _styleFor(row: number, col: number): Style | null {
    return _styleFor(this, row, col);
  }
  toJSON(): JsonRecord {
    return toJSON(this);
  }
  fromJSON(settings: object): void {
    fromJSON(this, settings);
  }
}
