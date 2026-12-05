/**
 * GeneralSlicerData: the two-dimensional data model behind slicers.
 * Filters are stored per column; a data row is visible only when it passes
 * every column's active filter. Index helpers work on "exclusive" (distinct)
 * values, matching the public trial behaviour.
 */
import { instanceProperties } from '../../not-implemented.ts';
import type {
  ISlicerConditional,
  ISlicerDataItem,
  ISlicerListener,
  ISlicerRangeConditional,
  SlicerCell,
} from './types.ts';
import type { ColumnFilter, RangeTable } from './data-filter-types.ts';
import {
  generalSlicerDataExclusive,
  generalSlicerDataExclusiveIndexOf,
  generalSlicerDataGetData,
  generalSlicerDataGetRowIndexes,
} from './data-exclusive.ts';
import {
  generalSlicerDataKeepColumnRows,
  generalSlicerDataVisibleRows,
  generalSlicerDataRowsKeptExcept,
} from './data-visible-rows.ts';
import {
  generalSlicerDataGetSelectedIndexes,
  generalSlicerDataGetFilteredIndexes,
  generalSlicerDataGetFilteredOutIndexes,
  generalSlicerDataGetFilteredOutRowIndexes,
} from './data-filter-indexes.ts';
import {
  generalSlicerDataDoFilter,
  generalSlicerDataDoUnfilter,
  generalSlicerDataClearPreview,
} from './data-filter-mutations.ts';
import {
  generalSlicerDataOnColumnNameChanged,
  generalSlicerDataOnColumnsRemoved,
  generalSlicerDataOnDataChanged,
} from './data-column-mutations.ts';
import {
  generalSlicerDataOnRowsAdded,
  generalSlicerDataWalkRangeTables,
  generalSlicerDataRangeTableStart,
  generalSlicerDataOnRowsRemoved,
} from './data-row-mutations.ts';
import { generalSlicerDataAggregateData } from './data-aggregate.ts';

/**
 * Matrice di righe in memoria con filtri per colonna. Una riga resta visibile solo se
 * supera tutti i filtri attivi; i valori distinti vengono raggruppati per testo visualizzato.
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
  refresh(): void {
    /* base model is a snapshot */
  }

  /** @remarks Parziale: il modello base restituisce sempre true; i modelli di tabella e pivot verificano l'assenza di dati. */
  hasRowForOtherColumns(_columnName: string, _exclusiveIndex: number): boolean {
    return true;
  }

  protected exclusive(columnName: string): string[] {
    return generalSlicerDataExclusive(this, columnName);
  }

  private exclusiveIndexOf(columnName: string, rowIndex: number): number {
    return generalSlicerDataExclusiveIndexOf(this, columnName, rowIndex);
  }

  /** Restituisce il testo visualizzato nell'ordine delle righe sorgente, limitabile a un intervallo di valori (non dai filtri attivi). */
  getData(columnName: string, range?: ISlicerRangeConditional): string[] {
    return generalSlicerDataGetData(this, columnName, range);
  }

  /** Testi visualizzati univoci in ordine di prima occorrenza; queste posizioni sono gli indici esclusivi in base zero. */
  getExclusiveData(columnName: string): string[] {
    return this.exclusive(columnName);
  }

  /** Riconduce un indice esclusivo in base zero a tutte le righe corrispondenti della matrice (indici in base zero). */
  getRowIndexes(columnName: string, exclusiveRowIndex: number): number[] {
    return generalSlicerDataGetRowIndexes(this, columnName, exclusiveRowIndex);
  }

  /** Riconduce una riga della matrice in base zero all'indice del suo testo distinto. */
  getExclusiveRowIndex(columnName: string, rowIndex: number): number {
    return this.exclusiveIndexOf(columnName, rowIndex);
  }

  private keepColumnRows(
    columnName: string,
    filter: ColumnFilter | undefined,
  ): Set<number> {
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

  /** Indici distinti che superano tutti i filtri attivi; il parametro preview non seleziona un risultato separato. */
  getFilteredIndexes(columnName: string, _isPreview?: boolean): number[] {
    return generalSlicerDataGetFilteredIndexes(this, columnName, _isPreview);
  }

  /** Indici distinti esclusi in base all'ambito di colonne scelto; il parametro preview viene ignorato. */
  getFilteredOutIndexes(
    columnName: string,
    filteredOutDataType: number,
    _isPreview?: boolean,
  ): number[] {
    return generalSlicerDataGetFilteredOutIndexes(
      this,
      columnName,
      filteredOutDataType,
      _isPreview,
    );
  }

  getFilteredRanges(columnName: string): ISlicerRangeConditional[] {
    return this.filters.get(columnName)?.ranges
      ? this.filters.get(columnName)!.ranges!.map((r) => ({ ...r }))
      : [];
  }

  /** @remarks Non implementato: restituisce sempre un array vuoto. */
  getFilteredOutRanges(_columnName: string): ISlicerRangeConditional[] {
    return [];
  }

  /** Restituisce gli indici in base zero delle righe sorgente che superano tutti i filtri, in ordine crescente. */
  getFilteredRowIndexes(): number[] {
    return [...this.visibleRows()].sort((a, b) => a - b);
  }

  getFilteredOutRowIndexes(): number[] {
    return generalSlicerDataGetFilteredOutRowIndexes(this);
  }

  /** Sostituisce il filtro di questa colonna e notifica i listener; anche l'anteprima sostituisce la selezione precedente. */
  doFilter(
    columnName: string,
    conditional: ISlicerConditional,
    isPreview = false,
  ): void {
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
    for (const filter of this.filters.values())
      if (filter.isPreview) return true;
    return false;
  }

  attachListener(listener: ISlicerListener): void {
    if (listener && !this.listeners.includes(listener))
      this.listeners.push(listener);
  }

  detachListener(listener: ISlicerListener): void {
    this.listeners = this.listeners.filter((item) => item !== listener);
  }

  protected getListeners(): ISlicerListener[] {
    return this.listeners;
  }

  /** Raggruppa le notifiche dei filtri fino a resume; la sospensione è un flag, non un contatore di chiamate annidate. */
  suspendFilteredEvents(): void {
    this.suspended = true;
  }

  resumeFilteredEvents(): void {
    this.suspended = false;
    if (this.pending) {
      this.pending = false;
      this.notifyFiltered(false);
    }
  }

  protected notifyFiltered(isPreview: boolean): void {
    if (this.suspended) {
      this.pending = true;
      return;
    }
    const rowIndexes = this.getFilteredRowIndexes();
    for (const listener of this.listeners.slice())
      listener.onFiltered?.({ isPreview, rowIndexes });
  }

  onColumnNameChanged(oldName: string, newName: string): void {
    generalSlicerDataOnColumnNameChanged(this, oldName, newName);
  }

  onColumnsRemoved(colIndex: number, colCount: number): void {
    generalSlicerDataOnColumnsRemoved(this, colIndex, colCount);
  }

  /** Solo la forma ad array aggiorna i valori delle celle; entrambe notificano i listener dei dati senza emettere un evento di filtro. */
  onDataChanged(changedDataItems: ISlicerDataItem | ISlicerDataItem[]): void {
    generalSlicerDataOnDataChanged(this, changedDataItems);
  }

  /** Inserisce righe vuote nella matrice; con un filtro per intervallo in cache, può lanciare un errore dopo l'inserimento e prima della notifica. */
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

  /** Aggrega la colonna sorgente (non solo le righe visibili), limitabile a un intervallo di valori. I codici sconosciuti restituiscono zero. */
  aggregateData(
    columnName: string,
    aggregateType: number,
    range?: ISlicerRangeConditional,
  ): number {
    return generalSlicerDataAggregateData(
      this,
      columnName,
      aggregateType,
      range,
    );
  }

  getListener(): ISlicerListener[] {
    return this.listeners.slice();
  }
}

// TASK 102: declared data properties; every instance stores its own columns and cells.
instanceProperties(GeneralSlicerData, 'columnNames', 'data');

export { shortDate } from './data-cell-values.ts';
