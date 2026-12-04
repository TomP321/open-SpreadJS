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

  /** Trial: item greys out when other columns' filters remove all its rows. */
  hasRowForOtherColumns(_columnName: string, _exclusiveIndex: number): boolean { return true; }

  protected exclusive(columnName: string): string[] {
    return generalSlicerDataExclusive(this, columnName);
  }

  private exclusiveIndexOf(columnName: string, rowIndex: number): number {
    return generalSlicerDataExclusiveIndexOf(this, columnName, rowIndex);
  }

  getData(columnName: string, range?: ISlicerRangeConditional): string[] {
    return generalSlicerDataGetData(this, columnName, range);
  }

  getExclusiveData(columnName: string): string[] {
    return this.exclusive(columnName);
  }

  getRowIndexes(columnName: string, exclusiveRowIndex: number): number[] {
    return generalSlicerDataGetRowIndexes(this, columnName, exclusiveRowIndex);
  }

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

  getFilteredIndexes(columnName: string, _isPreview?: boolean): number[] {
    return generalSlicerDataGetFilteredIndexes(this, columnName, _isPreview);
  }

  getFilteredOutIndexes(columnName: string, filteredOutDataType: number, _isPreview?: boolean): number[] {
    return generalSlicerDataGetFilteredOutIndexes(this, columnName, filteredOutDataType, _isPreview);
  }

  getFilteredRanges(columnName: string): ISlicerRangeConditional[] {
    return this.filters.get(columnName)?.ranges ? this.filters.get(columnName)!.ranges!.map(r => ({ ...r })) : [];
  }

  getFilteredOutRanges(_columnName: string): ISlicerRangeConditional[] {
    return [];
  }

  getFilteredRowIndexes(): number[] {
    return [...this.visibleRows()].sort((a, b) => a - b);
  }

  getFilteredOutRowIndexes(): number[] {
    return generalSlicerDataGetFilteredOutRowIndexes(this);
  }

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

  onDataChanged(changedDataItems: ISlicerDataItem | ISlicerDataItem[]): void {
    generalSlicerDataOnDataChanged(this, changedDataItems);
  }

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
