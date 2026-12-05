import { View } from './view.ts';
import { notImplemented } from '../not-implemented.ts';
import { parseFormula, type AstNode } from '../calc/parser.ts';
import type {
  Row,
  Column,
  Options,
  Relationship,
  ViewOptions,
} from './types.ts';
import { fieldParts } from './field-path.ts';
import type { DataManager } from './index.ts';
import { tableState } from './table-state.ts';
import { loadTableRows } from './fetch-table.ts';
import { readRemote, sendRemote } from './transport.ts';
import { reparentRow } from './reparent-row.ts';
import { evaluateColumnFormula } from './column-formula.ts';
import {
  insertTableItem,
  updateTableItem,
  removeTableItems,
} from './table-items.ts';
import { tableChanges, resetTableItem } from './table-changes.ts';
import { saveTableItem, cancelTableChanges } from './table-remote.ts';
import { applyBatchResponse } from './table-batch.ts';

/**
 * Sorgente dati condivisa da viste con nome; carica record locali o risposte remote,
 * risolve i campi calcolati e tiene traccia delle modifiche ai dati caricati.
 * @remarks Parziale: i metadati delle colonne vengono dedotti durante fetch; la registrazione degli indici non accelera la ricerca.
 * @example
 * const table = new Data.DataManager().addTable('items', { data: [{ quantity: 2 }] });
 * await table.fetch();
 * const rows = table.search(2, 'quantity');
 */
export class Table {
  revision = 0;
  /** @remarks Parziale: i metadati vengono generati dopo fetch; prima del caricamento valgono undefined e non costituiscono un'API completa per lo schema delle colonne. */
  columns: Record<string, Column> | undefined;
  views: Record<string, View> = {};
  private rows: Row[] | undefined;
  /** @internal Live row array for the workbook JSON serializer (TASK 80). */
  get _rowsValue(): Row[] | undefined {
    return this.rows;
  }
  /** Trial JSON member: table-level primary key name ('' when unset). */
  primaryKey?: string;
  private sourceRows: Row[] | undefined;
  private sourceItems = new Map<Row, Row>();
  private childParents = new Map<Row, Row>();
  private remoteSnapshot: {
    row: Row;
    values: Row;
    source?: Row;
    sourceValues?: Row;
  }[] = [];
  private indexes = new Set<string>();
  private formulas = new Map<string, AstNode>();
  private expressionFormulas = new Map<string, AstNode>();
  private changes = new Map<
    Row,
    { type: 'insert' | 'update' | 'delete'; oldDataItem?: Row; index?: number }
  >();
  private sourceIndexes = new Map<Row, number>();
  private nextSourceIndex = 0;
  private tableName: string;
  private tableOptions: Options;
  get name(): string {
    return this.tableName;
  }
  set name(value: string) {
    this.tableName = value;
  }
  get options(): Options {
    return this.tableOptions;
  }
  set options(value: Options) {
    this.tableOptions = value;
  }
  constructor(
    name: string,
    options: Options,
    private manager?: DataManager,
  ) {
    this.tableName = name;
    this.tableOptions = options;
  }
  relatedTables(): Relationship[] {
    return (
      this.manager?.relationships.filter(
        (r) => r.sourceTable === this || r.targetTable === this,
      ) ?? []
    );
  }
  /**
   * Carica i record e deduce i metadati delle colonne. Una chiamata successiva senza ricaricamento usa la cache;
   * reload ricostruisce i record e azzera le modifiche in sospeso.
   * @returns {Promise<Row[]>} - Le righe caricate (copie superficiali quando sono configurate le colonne dello schema).
   * @throws NotImplemented se la sorgente dati risolta non è un array.
   */
  fetch(reload?: boolean): Promise<Row[]> {
    return this.fetchInternal(reload, false);
  }
  private async fetchInternal(
    reload: boolean | undefined,
    fromRefresh: boolean,
  ): Promise<Row[]> {
    if (this.rows && !reload)
      return this.options.schema?.columns
        ? this.rows.map((row) => ({ ...row }))
        : this.rows;
    let data = this.options.data;
    if (this.options.remote) {
      const read = this.options.remote.read;
      if (typeof read === 'function') {
        // The dynamic remote-read option is callable; the transport contract supplies its argument shape.
        data = await (read as (options: object) => Promise<unknown>)({
          method: 'GET',
          ...(fromRefresh ? { fromRefreshRemoteData: true } : {}),
          reload,
          requestType: undefined,
          requestData: undefined,
        });
      } else data = await readRemote(read);
    }
    return loadTableRows.call(tableState(this), data);
  }
  hierarchyParent(row: Row): Row | undefined {
    return this.childParents.get(row);
  }
  reparentHierarchyRow(row: Row, parent?: Row, before?: Row): void {
    return reparentRow.call(tableState(this), row, parent, before);
  }
  /** Registra una nuova proiezione di questa tabella; omettendo columns, le colonne vengono dedotte dopo fetch. */
  addView(
    name: string,
    columnInfos?: (string | Column)[],
    includeDefaultColumns = true,
    options?: ViewOptions,
  ): View {
    const view = new View(
      name,
      columnInfos,
      includeDefaultColumns,
      options,
      this,
    );
    this.views[name] = view;
    return view;
  }
  removeView(name: string): void {
    delete this.views[name];
  }
  /** @remarks Parziale: registra solo i nomi dei campi; non costruisce un indice di ricerca. */
  createIndexes(fields: string[]): void {
    for (const field of fields) this.indexes.add(field);
  }
  dropIndexes(fields: string[]): void {
    for (const field of fields) this.indexes.delete(field);
  }
  clearIndexes(): void {
    this.indexes.clear();
  }
  getIndexes(): string[] {
    return [...this.indexes];
  }
  /** Scorre le righe caricate cercando valori non nulli del campo con la stessa conversione in stringa di value; gli indici non accelerano la scansione. */
  search(value: unknown, field: string): Row[] {
    return (this.rows ?? []).filter(
      (row) => row[field] != null && String(row[field]) === String(value),
    );
  }
  /** Forza un ricaricamento; i lettori remoti definiti come funzione ricevono fromRefreshRemoteData. Le modifiche in sospeso vengono scartate. */
  refreshRemoteData(): Promise<Row[]> {
    return this.fetchInternal(true, true);
  }
  rowCount(): number {
    return this.rows?.length ?? 0;
  }
  length(): number {
    return this.rowCount();
  }
  /** Restituisce il record effettivo all'indice di tabella in base zero, o undefined. */
  get(index: number): Row | undefined {
    return this.rows?.[index];
  }
  /** Cerca un record per identità dell'oggetto, restituendo -1 per un oggetto sconosciuto. */
  indexOf(row: Row): number {
    return this.rows?.indexOf(row) ?? -1;
  }
  resolveValue(
    row: Row,
    path: string,
    evaluating = new Set<string>(),
  ): unknown {
    if (path === '=[@]') return row;
    if (path.startsWith('=')) {
      let formula = this.expressionFormulas.get(path);
      if (!formula) {
        formula = parseFormula(path);
        this.expressionFormulas.set(path, formula);
      }
      return this.evaluateFormula(row, formula, evaluating);
    }
    const parts = fieldParts(path);
    const resolve = (table: Table, current: Row, offset: number): unknown => {
      const part = parts[offset]!;
      if (offset === parts.length - 1) {
        if (Array.isArray(current) && /^\d+$/.test(part))
          return current[Number(part) - 1];
        const formula = table.formulas.get(part);
        if (!formula) return current[part];
        if (evaluating.has(part))
          return notImplemented('GC.Data circular calculated column');
        evaluating.add(part);
        try {
          return table.evaluateFormula(current, formula, evaluating);
        } finally {
          evaluating.delete(part);
        }
      }
      const relation = table
        .relatedTables()
        .find(
          (r) =>
            (r.sourceTable === table
              ? r.sourceRelationshipName
              : r.targetRelationshipName) === part,
        );
      if (!relation) {
        const nested =
          Array.isArray(current) && /^\d+$/.test(part)
            ? current[Number(part) - 1]
            : current[part];
        // The resolver reads arbitrary object/array fields via the configured path, without a fixed schema.
        return nested != null && typeof nested === 'object'
          ? resolve(table, nested as Row, offset + 1)
          : undefined;
      }
      const forward = relation.sourceTable === table;
      const key =
        current[forward ? relation.sourceFieldName : relation.targetFieldName];
      const next = forward ? relation.targetTable : relation.sourceTable;
      const field = forward
        ? relation.targetFieldName
        : relation.sourceFieldName;
      const matches =
        key == null
          ? []
          : (next.rows ?? []).filter((candidate) => candidate[field] === key);
      if (!matches.length) return null;
      return forward || matches.length === 1
        ? resolve(next, matches[0]!, offset + 1)
        : matches.map((match) => resolve(next, match, offset + 1));
    };
    return resolve(this, row, 0);
  }
  evaluateFormula(
    row: Row,
    formula: AstNode,
    evaluating: Set<string>,
    scope?: Row[],
  ): unknown {
    return evaluateColumnFormula.call(
      tableState(this),
      row,
      formula,
      evaluating,
      scope,
    );
  }
  /** Inserisce una copia superficiale alla posizione di tabella in base zero e la registra come inserimento. */
  insertItem(index: number, item: Row): void {
    return insertTableItem.call(tableState(this), index, item);
  }
  private writeSource(row: Row, values: Row): void {
    const source = this.sourceItems.get(row);
    if (!source) return;
    for (const [key, value] of Object.entries(values)) {
      const column = this.options.schema?.columns?.[key];
      source[String(column?.dataName ?? key)] = value;
    }
  }
  /** Integra i campi nel record all'indice di tabella in base zero, conservando i valori originali per tracciare le modifiche. */
  updateItem(index: number, values: Row): void {
    return updateTableItem.call(tableState(this), index, values);
  }
  /** Rimuove le posizioni di tabella in base zero in ordine decrescente; l'auto-sync remoto può inviare una richiesta di cancellazione. */
  removeItems(indexes: number[]): void {
    return removeTableItems.call(tableState(this), indexes);
  }
  /** Restituisce le modifiche in sospeso; gli aggiornamenti includono solo i campi modificati e i valori originali. */
  getChanges(): {
    type: string;
    dataItem: Row;
    oldDataItem?: Row;
    index: number;
  }[] {
    return tableChanges.call(tableState(this));
  }
  isInserted(index: number): boolean {
    const row = this.rows?.[index];
    return !!row && this.changes.get(row)?.type === 'insert';
  }
  isUpdated(index: number): boolean {
    const row = this.rows?.[index];
    return !!row && this.changes.get(row)?.type === 'update';
  }
  /** Ripristina un record aggiornato all'indice di tabella in base zero; non annulla inserimenti o cancellazioni. */
  resetItem(index: number): void {
    return resetTableItem.call(tableState(this), index);
  }
  /** Azzera il tracciamento locale o avvia un salvataggio asincrono auto-sync non batch; le altre modifiche remote restano in sospeso. */
  saveItem(index: number): void {
    return saveTableItem.call(tableState(this), index);
  }
  /** Ripristina l'ultimo snapshot batch remoto caricato; non ha effetto sui record locali o non batch. */
  async cancelChanges(): Promise<void> {
    return cancelTableChanges.call(tableState(this));
  }
  /** @remarks Parziale: solo batch remoto. Un array di risposta completo e non nullo produce ChangesSubmitted; il tracciamento di inserimenti e aggiornamenti resta e le righe cancellate vengono ripristinate. */
  async submitChanges(): Promise<
    { data: Row[]; cancel: boolean; eventName: string } | undefined
  > {
    if (!this.options.remote || !this.options.batch || !this.changes.size)
      return;
    const changes = [...this.changes].map(([row, change]) => ({
      type: change.type,
      dataItem: { ...row },
      ...(change.oldDataItem
        ? { oldDataItem: { ...row, ...change.oldDataItem } }
        : {}),
      sourceIndex: this.sourceIndexes.get(row),
    }));
    const response = await sendRemote(
      this.options.remote.batch,
      changes,
      'POST',
    );
    return applyBatchResponse.call(tableState(this), response, changes);
  }
}
