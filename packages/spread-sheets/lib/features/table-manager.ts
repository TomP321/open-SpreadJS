import type { Range } from '../primitives.ts';
import { type Worksheet } from '../worksheet.ts';
import { TableTheme, themeByName } from './table-style.ts';
import { Table, type TableOptions } from './table-model.ts';
import type { CustomTableThemeManager } from './table-custom-theme-manager.ts';
import { managerAdd, managerAddFromDataSource } from './table-manager-add.ts';
import { managerRemove } from './table-manager-remove.ts';
import { managerResize, managerMove } from './table-manager-position.ts';

import { tableManagerState } from './table-manager-state.ts';

/**
 * Gestisce le tabelle strutturate del foglio. Usa `sheet.tables` per creare,
 * cercare, ridimensionare o rimuovere tabelle; i nomi sono univoci nel foglio.
 * @example
 * const table = sheet.tables.add('Sales', 0, 0, 3, 2);
 * sheet.tables.remove(table, GC.Spread.Sheets.Tables.TableRemoveOptions.keepData);
 */
export class TableManager {
  tables: Table[] = [];
  constructor(private sheet: Worksheet) {}
  _hasAny(): boolean {
    return this.tables.length > 0;
  }
  /**
   * The theme a table gets when no style is passed: the trial builds it from
   * `Workbook.defaultTableTheme()`, falling back to the medium2 built-in.
   */
  _workbookTheme(): TableTheme | undefined {
    // WorkbookHost does not expose the optional concrete workbook theme API.
    const parent = this.sheet.parent as
      { defaultTableTheme?: () => TableTheme | null | undefined } | undefined;
    return parent?.defaultTableTheme?.() ?? undefined;
  }
  /**
   * Resolves a table style name: the trial answers built-in `TableThemes` names
   * first and the workbook's `customTableThemes` second, and builds a new table
   * from `Workbook.defaultTableTheme()` when no style is given.
   */
  _themeName(name: string): TableTheme | undefined {
    // WorkbookHost does not expose the optional concrete workbook theme manager.
    const parent = this.sheet.parent as
      { customTableThemes?: CustomTableThemeManager } | undefined;
    return themeByName(name) ?? parent?.customTableThemes?.get(name);
  }
  /** Crea una tabella da un rettangolo del foglio (compresi intestazione e piè di tabella); rifiuta nomi duplicati, sovrapposizioni ed estremi fuori dai limiti. */
  add(
    name?: string,
    row?: number,
    column?: number,
    rowCount?: number,
    columnCount?: number,
    style?: string | TableTheme,
    options?: TableOptions,
  ): Table {
    return managerAdd(
      tableManagerState(this),
      name,
      row,
      column,
      rowCount,
      columnCount,
      style,
      options,
    );
  }
  /** Crea una tabella associata in tempo reale a un array, con colonne dedotte dal primo record; i valori non vengono copiati nello storage delle celle. */
  addFromDataSource(
    name: string,
    row: number,
    column: number,
    dataSource: unknown,
    style?: TableTheme,
    options?: TableOptions,
  ): Table {
    return managerAddFromDataSource(
      this,
      name,
      row,
      column,
      dataSource,
      style,
      options,
    );
  }
  nextName(): string {
    let index = this.tables.length + 1;
    while (this.findByName(`Table${index}`)) index++;
    return `Table${index}`;
  }
  private static readonly ViewArea = 3;
  all(): Table[] {
    return [...this.tables];
  }
  /** Cerca la tabella che comprende una coordinata assoluta del foglio a partire da 0, comprese intestazione e piè di tabella. */
  find(row: number, column: number): Table | null {
    return (
      this.tables.find((table) => {
        const range = table.range();
        return (
          row >= range.row &&
          row < range.row + range.rowCount &&
          column >= range.col &&
          column < range.col + range.colCount
        );
      }) ?? null
    );
  }
  /** Cerca una tabella senza distinguere maiuscole e minuscole. */
  findByName(name: string): Table | null {
    return (
      this.tables.find(
        (table) => String(table.name()).toLowerCase() === name.toLowerCase(),
      ) ?? null
    );
  }
  /** Rimuove l'associazione della tabella; i flag conservano dati e/o stili diretti delle celle. Senza keepData, cancella i valori ed emette CellChanged nell'intervallo. */
  remove(table: Table | string, options: number): Table | null {
    return managerRemove(tableManagerState(this), table, options);
  }
  /** Modifica l'intero rettangolo; emette TableResizing annullabile, seguito da TableResized in caso di successo. */
  resize(table: Table | string, range: Range): void {
    managerResize(tableManagerState(this), table, range);
  }
  /** Riposiziona i limiti della tabella usando coordinate del foglio a partire da 0; non sposta i valori memorizzati delle celle. Emette gli eventi di ridimensionamento. */
  move(table: Table | string, row: number, column: number): void {
    managerMove(tableManagerState(this), table, row, column);
  }
  /** @remarks Parziale: restituisce la tabella (o il risultato della ricerca per nome); non esegue la conversione in tabella dati. */
  convertFromDataTable(table: Table | string): Table {
    return typeof table === 'string' ? this.findByName(table)! : table;
  }
  /** @remarks Parziale: restituisce la tabella (o il risultato della ricerca per nome); non esegue la conversione in tabella dati. */
  convertToDataTable(table: Table | string): Table {
    return typeof table === 'string' ? this.findByName(table)! : table;
  }
  _fromJSON(json: unknown): void {
    const records: unknown[] = Array.isArray(json) ? json : [];
    for (const raw of records) {
      const table = new Table();
      table.fromJSON(raw as object); // Forward raw JSON without narrowing the importer contract.
      table._attach(this.sheet);
      this.tables.push(table);
    }
  }
  _clear(): void {
    this.tables = [];
  }
  _shift(
    axis: 'row' | 'col',
    index: number,
    amount: number,
    remove: boolean,
    resize = false,
  ): void {
    for (const table of this.tables)
      table._shift(axis, index, amount, remove, resize);
  }
}
