import { View } from './view.ts';
import { notImplemented } from '../not-implemented.ts';
import { parseFormula, type AstNode } from '../calc/parser.ts';
import type { Row, Column, Options, Relationship, ViewOptions } from './types.ts';
import { fieldParts } from './field-path.ts';
import type { DataManager } from './index.ts';
import { tableState } from './table-state.ts';
import { loadTableRows } from './fetch-table.ts';
import { readRemote, sendRemote } from './transport.ts';
import { reparentRow } from './reparent-row.ts';
import { evaluateColumnFormula } from './column-formula.ts';
import { insertTableItem, updateTableItem, removeTableItems } from './table-items.ts';
import { tableChanges, resetTableItem } from './table-changes.ts';
import { saveTableItem, cancelTableChanges } from './table-remote.ts';
import { applyBatchResponse } from './table-batch.ts';

/**
 * Data source shared by named views; loads local records or remote responses,
 * resolves calculated fields and tracks edits against the loaded data.
 * @remarks Column metadata is inferred at fetch time; index registration does not accelerate search.
 * @example
 * const table = new Data.DataManager().addTable('items', { data: [{ quantity: 2 }] });
 * await table.fetch();
 * const rows = table.search(2, 'quantity');
 */
export class Table {
  revision = 0;
  /** @remarks Partial: metadata is generated after fetch; it is undefined before loading and is not a complete column schema API. */
  columns: Record<string, Column> | undefined;
  views: Record<string, View> = {};
  private rows: Row[] | undefined;
  /** @internal Live row array for the workbook JSON serializer (TASK 80). */
  get _rowsValue(): Row[] | undefined { return this.rows; }
  /** Trial JSON member: table-level primary key name ('' when unset). */
  primaryKey?: string;
  private sourceRows: Row[] | undefined;
  private sourceItems = new Map<Row, Row>();
  private childParents = new Map<Row, Row>();
  private remoteSnapshot: { row: Row; values: Row; source?: Row; sourceValues?: Row }[] = [];
  private indexes = new Set<string>();
  private formulas = new Map<string, AstNode>();
  private expressionFormulas = new Map<string, AstNode>();
  private changes = new Map<Row, { type: 'insert' | 'update' | 'delete'; oldDataItem?: Row; index?: number }>();
  private sourceIndexes = new Map<Row, number>();
  private nextSourceIndex = 0;
  private tableName: string;
  private tableOptions: Options;
  get name(): string { return this.tableName; }
  set name(value: string) { this.tableName = value; }
  get options(): Options { return this.tableOptions; }
  set options(value: Options) { this.tableOptions = value; }
  constructor(name: string, options: Options, private manager?: DataManager) { this.tableName = name; this.tableOptions = options; }
  relatedTables(): Relationship[] { return this.manager?.relationships.filter(r => r.sourceTable === this || r.targetTable === this) ?? []; }
  /**
   * Load records and infer column metadata. A normal repeat call uses the cache;
   * reload rebuilds the records and clears pending changes.
   * @returns Loaded rows (shallow copies when schema columns are configured).
   * @throws NotImplemented if the resolved data source is not an array.
   */
  fetch(reload?: boolean): Promise<Row[]> { return this.fetchInternal(reload, false); }
  private async fetchInternal(reload: boolean | undefined, fromRefresh: boolean): Promise<Row[]> {
    if (this.rows && !reload) return this.options.schema?.columns ? this.rows.map(row => ({ ...row })) : this.rows;
    let data = this.options.data;
    if (this.options.remote) {
      const read = this.options.remote.read;
      if (typeof read === 'function') {
        // The dynamic remote-read option is callable; the transport contract supplies its argument shape.
        data = await (read as (options: object) => Promise<unknown>)({
          method: 'GET', ...(fromRefresh ? { fromRefreshRemoteData: true } : {}), reload,
          requestType: undefined, requestData: undefined,
        });
      } else data = await readRemote(read);
    }
    return loadTableRows.call(tableState(this), data);
  }
  hierarchyParent(row: Row): Row | undefined { return this.childParents.get(row); }
  reparentHierarchyRow(row: Row, parent?: Row, before?: Row): void {
    return reparentRow.call(tableState(this), row, parent, before);
  }
  /** Register a new projection of this table; omitting columns enables inferred columns after fetch. */
  addView(name: string, columnInfos?: (string | Column)[], includeDefaultColumns = true, options?: ViewOptions): View {
    const view = new View(name, columnInfos, includeDefaultColumns, options, this);
    this.views[name] = view;
    return view;
  }
  removeView(name: string): void { delete this.views[name]; }
  /** @remarks Partial: register field names only; no lookup index is built. */
  createIndexes(fields: string[]): void { for (const field of fields) this.indexes.add(field); }
  dropIndexes(fields: string[]): void { for (const field of fields) this.indexes.delete(field); }
  clearIndexes(): void { this.indexes.clear(); }
  getIndexes(): string[] { return [...this.indexes]; }
  /** Scan loaded rows for non-null field values whose string conversion equals that of value; indexes do not accelerate this scan. */
  search(value: unknown, field: string): Row[] { return (this.rows ?? []).filter(row => row[field] != null && String(row[field]) === String(value)); }
  /** Force a reload; function-based remote readers receive fromRefreshRemoteData. Pending changes are discarded. */
  refreshRemoteData(): Promise<Row[]> { return this.fetchInternal(true, true); }
  rowCount(): number { return this.rows?.length ?? 0; }
  length(): number { return this.rowCount(); }
  /** Return the live record at a zero-based table index, or undefined. */
  get(index: number): Row | undefined { return this.rows?.[index]; }
  /** Find a record by object identity, returning -1 for an unknown object. */
  indexOf(row: Row): number { return this.rows?.indexOf(row) ?? -1; }
  resolveValue(row: Row, path: string, evaluating = new Set<string>()): unknown {
    if (path === '=[@]') return row;
    if (path.startsWith('=')) {
      let formula = this.expressionFormulas.get(path);
      if (!formula) { formula = parseFormula(path); this.expressionFormulas.set(path, formula); }
      return this.evaluateFormula(row, formula, evaluating);
    }
    const parts = fieldParts(path);
    const resolve = (table: Table, current: Row, offset: number): unknown => {
      const part = parts[offset]!;
      if (offset === parts.length - 1) {
        if (Array.isArray(current) && /^\d+$/.test(part)) return current[Number(part) - 1];
        const formula = table.formulas.get(part);
        if (!formula) return current[part];
        if (evaluating.has(part)) return notImplemented('GC.Data circular calculated column');
        evaluating.add(part);
        try { return table.evaluateFormula(current, formula, evaluating); }
        finally { evaluating.delete(part); }
      }
      const relation = table.relatedTables().find(r => (r.sourceTable === table ? r.sourceRelationshipName : r.targetRelationshipName) === part);
      if (!relation) {
        const nested = Array.isArray(current) && /^\d+$/.test(part) ? current[Number(part) - 1] : current[part];
        // The resolver reads arbitrary object/array fields via the configured path, without a fixed schema.
        return nested != null && typeof nested === 'object' ? resolve(table, nested as Row, offset + 1) : undefined;
      }
      const forward = relation.sourceTable === table;
      const key = current[forward ? relation.sourceFieldName : relation.targetFieldName];
      const next = forward ? relation.targetTable : relation.sourceTable;
      const field = forward ? relation.targetFieldName : relation.sourceFieldName;
      const matches = key == null ? [] : (next.rows ?? []).filter(candidate => candidate[field] === key);
      if (!matches.length) return null;
      return forward || matches.length === 1 ? resolve(next, matches[0]!, offset + 1) : matches.map(match => resolve(next, match, offset + 1));
    };
    return resolve(this, row, 0);
  }
  evaluateFormula(row: Row, formula: AstNode, evaluating: Set<string>, scope?: Row[]): unknown {
    return evaluateColumnFormula.call(tableState(this), row, formula, evaluating, scope);
  }
  /** Insert a shallow copy at a zero-based table position and track it as an insertion. */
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
  /** Merge fields into the record at a zero-based table index, preserving first old values for change tracking. */
  updateItem(index: number, values: Row): void {
    return updateTableItem.call(tableState(this), index, values);
  }
  /** Remove zero-based table positions in descending order; remote auto-sync may send a delete request. */
  removeItems(indexes: number[]): void {
    return removeTableItems.call(tableState(this), indexes);
  }
  /** Return pending edits; updates include only changed fields and their original values. */
  getChanges(): { type: string; dataItem: Row; oldDataItem?: Row; index: number }[] {
    return tableChanges.call(tableState(this));
  }
  isInserted(index: number): boolean { const row = this.rows?.[index]; return !!row && this.changes.get(row)?.type === 'insert'; }
  isUpdated(index: number): boolean { const row = this.rows?.[index]; return !!row && this.changes.get(row)?.type === 'update'; }
  /** Revert an updated record at a zero-based table index; does not undo insertions or deletions. */
  resetItem(index: number): void {
    return resetTableItem.call(tableState(this), index);
  }
  /** Clear local tracking or start an asynchronous non-batch auto-sync save; other remote edits remain pending. */
  saveItem(index: number): void {
    return saveTableItem.call(tableState(this), index);
  }
  /** Restore the last loaded remote batch snapshot; has no effect on local or non-batch records. */
  async cancelChanges(): Promise<void> {
    return cancelTableChanges.call(tableState(this));
  }
  /** @remarks Partial: remote batch only. A complete non-null response array yields ChangesSubmitted; insert/update tracking remains, and deleted rows are restored. */
  async submitChanges(): Promise<{ data: Row[]; cancel: boolean; eventName: string } | undefined> {
    if (!this.options.remote || !this.options.batch || !this.changes.size) return;
    const changes = [...this.changes].map(([row, change]) => ({
      type: change.type, dataItem: { ...row },
      ...(change.oldDataItem ? { oldDataItem: { ...row, ...change.oldDataItem } } : {}),
      sourceIndex: this.sourceIndexes.get(row),
    }));
    const response = await sendRemote(this.options.remote.batch, changes, 'POST');
    return applyBatchResponse.call(tableState(this), response, changes);
  }
}
