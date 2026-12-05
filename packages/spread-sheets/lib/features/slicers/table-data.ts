/**
 * TableSlicerData: a GeneralSlicerData bound to a worksheet table. Filtering
 * through the slicer writes value-equality conditions into the table's
 * HideRowFilter, so the slicer hides table rows exactly like the trial's
 * filter menu does (and stays consistent with it).
 */
import {} from '../../primitives.ts';
import { GeneralSlicerData } from './general-data.ts';
import type { ISlicerConditional } from './types.ts';
import type { Table } from '../tables.ts';
import type { Worksheet } from '../../worksheet.ts';
import { buildNames, buildMatrix } from './table-data-matrix.ts';
import {
  tableSlicerDataGetSelectedIndexes,
  tableSlicerDataSyncToTable,
  tableSlicerDataClearFromTable,
} from './table-data-filter.ts';
import {
  tableSlicerDataRefresh,
  tableSlicerDataOnCellChanged,
} from './table-data-refresh.ts';
import { tableVisibleRows } from './table-data-visible-rows.ts';

/**
 * Modello di filtro per valori distinti basato su una tabella del foglio. Le
 * selezioni confermate aggiornano il filtro delle righe della tabella confrontando i testi senza distinzione tra maiuscole e minuscole.
 * @remarks I filtri in anteprima restano nel modello dati; selezionare nessuno o tutti rimuove il filtro della colonna della tabella.
 */
export class TableSlicerData extends GeneralSlicerData {
  private tableRef: Table;

  constructor(table: Table) {
    const sheet = table.sheet;
    super(buildMatrix(table), buildNames(table));
    this.tableRef = table;
    // Table.name() is a fluent unknown-returning accessor; the getter returns the raw name.
    if (sheet && table.filter) table.filter._table(table.name() as string);
  }

  getTable(): Table {
    return this.tableRef;
  }

  get sheet(): Worksheet {
    return this.tableRef.sheet;
  }

  refresh(): void {
    tableSlicerDataRefresh(this);
  }

  /** Applica localmente un'anteprima o sincronizza un filtro confermato con la tabella di appartenenza. */
  override doFilter(
    columnName: string,
    conditional: ISlicerConditional,
    isPreview = false,
  ): void {
    super.doFilter(columnName, conditional, isPreview);
    if (!isPreview) this.syncToTable(columnName);
  }

  override doUnfilter(columnName: string): void {
    super.doUnfilter(columnName);
    this.clearFromTable(columnName);
  }

  /** Exclusive indexes the table filter currently keeps for the column. */
  getSelectedIndexes(columnName: string): number[] | null {
    return tableSlicerDataGetSelectedIndexes(this, columnName);
  }

  /**
   * True when the exclusive value still has at least one row visible under
   * every other column's filter (the trial's "no data" flag for items).
   */
  hasRowForOtherColumns(columnName: string, exclusiveIndex: number): boolean {
    const rows = this.getRowIndexes(columnName, exclusiveIndex);
    const kept = this.rowsKeptExcept(columnName);
    return rows.some((row) => kept.has(row));
  }

  /**
   * Trial parity: the no-data flags reflect the TABLE's real filter state, so a
   * filter applied through the filter menu (or another slicer) greys this
   * slicer's items just like in the trial. This column's OWN filter never greys
   * its own items (the trial keeps the current selection fully coloured).
   */
  protected override rowsKeptExcept(columnName: string): Set<number> {
    const filter = this.rowFilter();
    const colIndex = this.tableColumnIndex(columnName);
    if (!filter || typeof filter.getFilterItems !== 'function' || colIndex < 0)
      return super.rowsKeptExcept(columnName);
    return tableVisibleRows(this, filter, colIndex);
  }

  rowFilter() {
    return this.tableRef.filter;
  }

  tableColumnIndex(columnName: string): number {
    return this.columnNames.indexOf(columnName);
  }

  /** Re-read table cells (sheet edits) and re-apply every slicer column. */
  _onCellChanged(row: number, col: number): void {
    tableSlicerDataOnCellChanged(this, row, col);
  }

  private syncToTable(columnName: string): void {
    tableSlicerDataSyncToTable(this, columnName);
  }

  private clearFromTable(columnName: string): void {
    tableSlicerDataClearFromTable(this, columnName);
  }

  /** Map a sheet row inside the data range to the slicer data row. */
  toDataRow(sheetRow: number): number {
    const data = this.tableRef.dataRange();
    return sheetRow - data.row;
  }
}

export { displayText } from './table-data-matrix.ts';
export { displayTextOf } from './table-data-matrix.ts';
