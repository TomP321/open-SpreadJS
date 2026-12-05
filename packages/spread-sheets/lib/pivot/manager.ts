/**
 * `worksheet.pivotTables` — il gestore delle tabelle pivot del singolo foglio
 * (TASK 41 punto 1). Il gestore locale controlla che non ci siano nomi duplicati in fase di aggiunta.
 */
import type { Range } from '../primitives.ts';
import type { PivotTable, PivotSheet } from './pivot-table.ts';
import type { PivotTableTheme } from './theme.ts';
import type {
  IPivotAreasCollection,
  IPivotTableOption,
  PivotSource,
} from './types.ts';
import type { PivotTableLayoutType } from './types.ts';
import type { ManagerState } from './manager-state.ts';
import { addPivotTable } from './manager-add.ts';
import { restorePivotTable } from './manager-restore.ts';
import { findPivotTable, getRangePivotAreas } from './manager-queries.ts';
export { nextCacheId } from './manager-cache-id.ts';
/**
 * Registro dei report pivot del singolo foglio; usalo per creare, cercare e rimuovere
 * report senza dover costruire direttamente le cache dei dati sorgente.
 * @example
 * sheet.pivotTables.add('Summary', 'Data!A1:C10', 0, 0);
 * sheet.pivotTables.remove('Summary');
 */
export class PivotTableManager {
  private tables: PivotTable[] = [];
  private customSortList: string[] = [];
  constructor(private sheet: PivotSheet & object) {
    /* registered per worksheet */
  }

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
    void oldName;
    void newName;
  }

  /** @internal Whether the sheet has any pivot table (serialization fast path). */
  _hasAny(): boolean {
    return this.tables.length > 0;
  }

  /** @internal */
  _list(): PivotTable[] {
    return this.tables.slice();
  }

  /** Crea un report alle coordinate del foglio con indici a partire da zero; lancia un errore per nomi duplicati nel gestore. */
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
    return addPivotTable.call(
      this as unknown as ManagerState,
      name,
      sourceData,
      row,
      col,
      layout,
      theme,
      options,
    );
  }

  all(): PivotTable[] {
    return this.tables.slice();
  }

  /** Cerca senza distinzione tra maiuscole e minuscole; restituisce undefined se il nome non esiste, nonostante il tipo di ritorno dichiarato. */
  get(name: string): PivotTable {
    // The declared API returns PivotTable even though a missing name yields undefined.
    return this.findByName(name) as PivotTable;
  }

  /** Cerca un'area di pagina o di contenuto che include la cella (indici a partire da zero); restituisce null se assente. */
  findPivotTable(r: number, c: number): PivotTable {
    return findPivotTable(this.tables, r, c);
  }

  /** Rimuove il report e cancella i valori e gli stili che ha scritto; ignora i nomi inesistenti. */
  remove(name: string): void {
    const table = this.findByName(name);
    if (!table) return;
    table._dispose();
    this.tables = this.tables.filter((item) => item !== table);
  }

  /**
   * @internal Rebuild one pivot from a `sheet.toJSON().pivotTables[i]` entry
   * plus its workbook `pivotCaches` record (trial JSON shapes, item 4).
   */
  _restore(
    entry: Record<string, unknown>,
    cache: Record<string, unknown> | undefined,
  ): PivotTable | undefined {
    // Restore shares the same private state view as construction.
    return restorePivotTable.call(
      this as unknown as ManagerState,
      entry,
      cache,
    );
  }

  /** Legge o sostituisce l'elenco di ordinamento personalizzato del gestore; il getter restituisce una copia. */
  customList(customList?: string[]): string[] | void {
    if (customList === undefined) return this.customSortList.slice();
    this.customSortList = Array.isArray(customList)
      ? customList.map(String)
      : [];
  }

  /** Restituisce le aree pivot che intersecano l'intervallo del foglio, indicizzate per nome del report. */
  getRangePivotAreas(range: Range): IPivotAreasCollection {
    return getRangePivotAreas(this.tables, range);
  }

  private findByName(name: string): PivotTable | undefined {
    const wanted = String(name).toLowerCase();
    return this.tables.find(
      (table) => String(table.name()).toLowerCase() === wanted,
    );
  }
}
