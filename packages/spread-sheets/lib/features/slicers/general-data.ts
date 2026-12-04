/**
 * GeneralSlicerData: the two-dimensional data model behind slicers.
 * Filters are stored per column; a data row is visible only when it passes
 * every column's active filter. Index helpers work on "exclusive" (distinct)
 * values, matching the public trial behaviour.
 */
import { instanceProperties } from '../../not-implemented.ts';
import type { ISlicerConditional, ISlicerDataItem, ISlicerListener, ISlicerRangeConditional, SlicerCell } from './types.ts';
import type { ColumnFilter, RangeTable } from './data-filter-types.ts';
import { generalSlicerDataExclusive, generalSlicerDataExclusiveIndexOf, generalSlicerDataGetData, generalSlicerDataGetRowIndexes } from './data-exclusive.ts';
import { generalSlicerDataKeepColumnRows, generalSlicerDataVisibleRows, generalSlicerDataRowsKeptExcept } from './data-visible-rows.ts';
import { generalSlicerDataGetSelectedIndexes, generalSlicerDataGetFilteredIndexes, generalSlicerDataGetFilteredOutIndexes, generalSlicerDataGetFilteredOutRowIndexes } from './data-filter-indexes.ts';
import { generalSlicerDataDoFilter, generalSlicerDataDoUnfilter, generalSlicerDataClearPreview } from './data-filter-mutations.ts';
import { generalSlicerDataOnColumnNameChanged, generalSlicerDataOnColumnsRemoved, generalSlicerDataOnDataChanged } from './data-column-mutations.ts';
import { generalSlicerDataOnRowsAdded, generalSlicerDataWalkRangeTables, generalSlicerDataRangeTableStart, generalSlicerDataOnRowsRemoved } from './data-row-mutations.ts';
import { generalSlicerDataAggregateData } from './data-aggregate.ts';

/**
 * In-memory row matrix with per-column filters. A row survives only if it
 * passes every active filter; distinct values are grouped by display text.
 * @example
 * const data = new GC.Spread.Slicers.GeneralSlicerData([['West'], ['East']], ['Region']);
 * data.doFilter('Region', { exclusiveRowIndexes: [0] });
 */
export class GeneralSlicerData {
  columnNames: string[];
  data: SlicerCell[][];
  private filters = new Map<string, ColumnFilter>();
  private listeners: ISlicerListener[] = [];
  private suspended = false;
  private pending = false;
  /** Per-column distinct-value reference tables created by range filters. */
  private rangeTables: (RangeTable | undefined)[] = [];
  /** Never assigned: the trial's row-add cache walk dereferences a missing table. */
  private staleRangeTable?: unknown[][];

  constructor(data: SlicerCell[][], columnNames: string[]) {
    this.data = Array.isArray(data) ? data : [];
    this.columnNames = Array.isArray(columnNames) ? columnNames.slice() : [];
  }

  getColumnIndex(columnName: string): number {
    return this.columnNames.indexOf(columnName);
  }

  /** Re-read the underlying rows (tables/pivots override; the base data is fixed). */
  refresh(): void { /* base model is a snapshot */ }

  /** @remarks Partial: the base model always returns true; table and pivot models implement the no-data check. */
  hasRowForOtherColumns(_columnName: string, _exclusiveIndex: number): boolean { return true; }

  protected exclusive(columnName: string): string[] {
    return generalSlicerDataExclusive(this, columnName);
  }

  private exclusiveIndexOf(columnName: string, rowIndex: number): number {
    return generalSlicerDataExclusiveIndexOf(this, columnName, rowIndex);
  }

  /** Returns display text in source row order, optionally restricted by a value range (not by active filters). */
  getData(columnName: string, range?: ISlicerRangeConditional): string[] {
    return generalSlicerDataGetData(this, columnName, range);
  }

  /** Unique display texts in first-occurrence order; these positions are the zero-based exclusive indexes. */
  getExclusiveData(columnName: string): string[] {
    return this.exclusive(columnName);
  }

  /** Maps a zero-based exclusive index back to all matching zero-based matrix rows. */
  getRowIndexes(columnName: string, exclusiveRowIndex: number): number[] {
    return generalSlicerDataGetRowIndexes(this, columnName, exclusiveRowIndex);
  }

  /** Maps a zero-based matrix row to its distinct-text index. */
  getExclusiveRowIndex(columnName: string, rowIndex: number): number {
    return this.exclusiveIndexOf(columnName, rowIndex);
  }

  private keepColumnRows(columnName: string, filter: ColumnFilter | undefined): Set<number> {
    return generalSlicerDataKeepColumnRows(this, columnName, filter);
  }

  /** Rows surviving every active column filter (preview filters included). */
  protected visibleRows(): Set<number> {
    return generalSlicerDataVisibleRows(this);
  }

  /** Rows surviving every filter except the named column's own filter. */
  protected rowsKeptExcept(columnName: string): Set<number> {
    return generalSlicerDataRowsKeptExcept(this, columnName);
  }

  /** Exclusive indexes the column filter keeps (null when the column has no filter). */
  getSelectedIndexes(columnName: string): number[] | null {
    return generalSlicerDataGetSelectedIndexes(this, columnName);
  }

  /** Distinct indexes surviving all active filters; the preview argument does not select a separate result. */
  getFilteredIndexes(columnName: string, _isPreview?: boolean): number[] {
    return generalSlicerDataGetFilteredIndexes(this, columnName, _isPreview);
  }

  /** Distinct indexes excluded by the chosen column scope; the preview argument is ignored. */
  getFilteredOutIndexes(columnName: string, filteredOutDataType: number, _isPreview?: boolean): number[] {
    return generalSlicerDataGetFilteredOutIndexes(this, columnName, filteredOutDataType, _isPreview);
  }

  getFilteredRanges(columnName: string): ISlicerRangeConditional[] {
    return this.filters.get(columnName)?.ranges ? this.filters.get(columnName)!.ranges!.map(r => ({ ...r })) : [];
  }

  /** @remarks Not implemented: always returns an empty array. */
  getFilteredOutRanges(_columnName: string): ISlicerRangeConditional[] {
    return [];
  }

  /** Returns zero-based source row indexes surviving all filters, in ascending order. */
  getFilteredRowIndexes(): number[] {
    return [...this.visibleRows()].sort((a, b) => a - b);
  }

  getFilteredOutRowIndexes(): number[] {
    return generalSlicerDataGetFilteredOutRowIndexes(this);
  }

  /** Replaces this column’s filter and notifies listeners; a preview also replaces the previous selection. */
  doFilter(columnName: string, conditional: ISlicerConditional, isPreview = false): void {
    generalSlicerDataDoFilter(this, columnName, conditional, isPreview);
  }

  doUnfilter(columnName: string): void {
    generalSlicerDataDoUnfilter(this, columnName);
  }

  /**
   * Trial: clearPreview drops preview filters but LEAVES their reference
   * tables behind (probe of 2026-11-14: onRowsAdded still throws afterwards).
   */
  clearPreview(): void {
    generalSlicerDataClearPreview(this);
  }

  inPreview(): boolean {
    for (const filter of this.filters.values()) if (filter.isPreview) return true;
    return false;
  }

  attachListener(listener: ISlicerListener): void {
    if (listener && !this.listeners.includes(listener)) this.listeners.push(listener);
  }

  detachListener(listener: ISlicerListener): void {
    this.listeners = this.listeners.filter(item => item !== listener);
  }

  protected getListeners(): ISlicerListener[] {
    return this.listeners;
  }

  /** Coalesces filter notifications until resume; suspension is a flag, not a nesting counter. */
  suspendFilteredEvents(): void {
    this.suspended = true;
  }

  resumeFilteredEvents(): void {
    this.suspended = false;
    if (this.pending) { this.pending = false; this.notifyFiltered(false); }
  }

  protected notifyFiltered(isPreview: boolean): void {
    if (this.suspended) { this.pending = true; return; }
    const rowIndexes = this.getFilteredRowIndexes();
    for (const listener of this.listeners.slice()) listener.onFiltered?.({ isPreview, rowIndexes });
  }

  onColumnNameChanged(oldName: string, newName: string): void {
    generalSlicerDataOnColumnNameChanged(this, oldName, newName);
  }

  onColumnsRemoved(colIndex: number, colCount: number): void {
    generalSlicerDataOnColumnsRemoved(this, colIndex, colCount);
  }

  /** Only the array form updates cell values; both forms notify data listeners without emitting a filter event. */
  onDataChanged(changedDataItems: ISlicerDataItem | ISlicerDataItem[]): void {
    generalSlicerDataOnDataChanged(this, changedDataItems);
  }

  /** Inserts empty matrix rows; with a cached range filter, may throw after insertion and before notification. */
  onRowsAdded(rowIndex: number, rowCount: number): void {
    generalSlicerDataOnRowsAdded(this, rowIndex, rowCount);
  }

  private walkRangeTables(starts: (number | null)[]): void {
    generalSlicerDataWalkRangeTables(this, starts);
  }

  /** Distinct cell values in the table's recorded column; 0 when cells went stale. */
  private rangeTableStart(table: RangeTable): number {
    return generalSlicerDataRangeTableStart(this, table);
  }

  onRowsRemoved(rowIndex: number, rowCount: number): void {
    generalSlicerDataOnRowsRemoved(this, rowIndex, rowCount);
  }

  onFiltered(): void {
    this.notifyFiltered(this.inPreview());
  }

  /** Aggregates the source column (not just visible rows), optionally limited by a value range. Unknown codes return zero. */
  aggregateData(columnName: string, aggregateType: number, range?: ISlicerRangeConditional): number {
    return generalSlicerDataAggregateData(this, columnName, aggregateType, range);
  }

  getListener(): ISlicerListener[] {
    return this.listeners.slice();
  }
}

// TASK 102: declared data properties; every instance stores its own columns and cells.
instanceProperties(GeneralSlicerData, 'columnNames', 'data');

export { shortDate } from './data-cell-values.ts';
