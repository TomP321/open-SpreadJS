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
 * Owns the structured tables of a worksheet. Use `sheet.tables` to create,
 * locate, resize or remove tables; names are unique within that worksheet.
 * @example
 * const table = sheet.tables.add('Sales', 0, 0, 3, 2);
 * sheet.tables.remove(table, GC.Spread.Sheets.Tables.TableRemoveOptions.keepData);
 */
export class TableManager {
  tables: Table[] = [];
  constructor(private sheet: Worksheet) {}
  _hasAny(): boolean { return this.tables.length > 0; }
  /**
   * The theme a table gets when no style is passed: the trial builds it from
   * `Workbook.defaultTableTheme()`, falling back to the medium2 built-in.
   */
  _workbookTheme(): TableTheme | undefined {
    // WorkbookHost does not expose the optional concrete workbook theme API.
    const parent = this.sheet.parent as { defaultTableTheme?: () => TableTheme | null | undefined } | undefined;
    return parent?.defaultTableTheme?.() ?? undefined;
  }
  /**
   * Resolves a table style name: the trial answers built-in `TableThemes` names
   * first and the workbook's `customTableThemes` second, and builds a new table
   * from `Workbook.defaultTableTheme()` when no style is given.
   */
  _themeName(name: string): TableTheme | undefined {
    // WorkbookHost does not expose the optional concrete workbook theme manager.
    const parent = this.sheet.parent as { customTableThemes?: CustomTableThemeManager } | undefined;
    return themeByName(name) ?? parent?.customTableThemes?.get(name);
  }
  /** Create a table from a sheet rectangle (including its header/footer); rejects duplicate names, overlaps and out-of-bounds ends. */
  add(
    name?: string,
    row?: number,
    column?: number,
    rowCount?: number,
    columnCount?: number,
    style?: string | TableTheme,
    options?: TableOptions,
  ): Table {
    return managerAdd(tableManagerState(this), name, row, column, rowCount, columnCount, style, options);
  }
  /** Create a live array-bound table with columns inferred from the first record; values are not copied into the cell store. */
  addFromDataSource(
    name: string,
    row: number,
    column: number,
    dataSource: unknown,
    style?: TableTheme,
    options?: TableOptions,
  ): Table {
    return managerAddFromDataSource(this, name, row, column, dataSource, style, options);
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
  /** Find the table covering an absolute zero-based sheet coordinate, including header/footer. */
  find(row: number, column: number): Table | null {
    return this.tables.find((table) => {
      const range = table.range();
      return row >= range.row && row < range.row + range.rowCount && column >= range.col && column < range.col + range.colCount;
    }) ?? null;
  }
  /** Looks up a table case-insensitively. */
  findByName(name: string): Table | null {
    return this.tables.find((table) => String(table.name()).toLowerCase() === name.toLowerCase()) ?? null;
  }
  /** Detach the table; flags preserve cell data and/or direct styles. Without keepData, clears values and emits CellChanged over the range. */
  remove(table: Table | string, options: number): Table | null {
    return managerRemove(tableManagerState(this), table, options);
  }
  /** Change the full rectangle; emits cancellable TableResizing followed by TableResized on success. */
  resize(table: Table | string, range: Range): void {
    managerResize(tableManagerState(this), table, range);
  }
  /** Reposition table bounds using zero-based sheet coordinates; does not relocate stored cell values. Emits the resize events. */
  move(table: Table | string, row: number, column: number): void {
    managerMove(tableManagerState(this), table, row, column);
  }
  /** @remarks Partial: returns the table (or name lookup); performs no data-table conversion. */
  convertFromDataTable(table: Table | string): Table { return typeof table === 'string' ? this.findByName(table)! : table; }
  /** @remarks Partial: returns the table (or name lookup); performs no data-table conversion. */
  convertToDataTable(table: Table | string): Table { return typeof table === 'string' ? this.findByName(table)! : table; }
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
  _shift(axis: 'row' | 'col', index: number, amount: number, remove: boolean, resize = false): void {
    for (const table of this.tables) table._shift(axis, index, amount, remove, resize);
  }
}
