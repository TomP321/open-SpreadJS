import { parseFormula, type AstNode } from '../calc/parser.ts';
import type { GroupDescription } from './group.ts';
import type { Filter } from './filter.ts';
import type { Row, Column, ViewOptions, SheetFilter } from './types.ts';
import type { Table } from './table.ts';
import { viewState } from './view-state.ts';
import { updateViewColumns } from './fetch-view.ts';
import { notImplemented } from '../not-implemented.ts';
import { fieldParts } from './field-path.ts';
import { hierarchyParents } from './hierarchy-parents.ts';
import { hierarchyLevels } from './hierarchy-levels.ts';
import { orderedRows } from './ordered-rows.ts';
import { hierarchyEdit } from './hierarchy-edit.ts';
import { editCustomHierarchy } from './custom-hierarchy-edit.ts';
import { insertCustomHierarchyItem } from './custom-hierarchy-insert.ts';
import { removeViewItem } from './remove-view-item.ts';

/**
 * Projection of a table with its own columns, sorting, filters and grouping.
 * Fetch before reading rows; edits are forwarded to the shared table.
 * @remarks Custom style rules are stored as metadata, not applied by the renderer.
 * @example
 * const view = table.addView('summary', ['amount']);
 * await view.fetch();
 * const visibleCount = view.visibleLength();
 */
export class View {
  _tableName(): string | undefined { return this.table?.name; }
  /** @remarks Partial: stores the option; does not itself apply or enable filtering. */
  autoFilter = false;
  /** @remarks Partial: stores the option; sorting is applied by sort(), independently of this flag. */
  autoSort = true;
  private columnInfos: Column[];
  private pinnedColumns = new Set<Column>();
  /** @internal Typed seams for the workbook JSON serializer (TASK 80); returns the live structures. */
  get _columnInfos(): Column[] { return this.columnInfos; }
  get _pinnedColumns(): Set<Column> { return this.pinnedColumns; }
  get _pinnedRows(): Set<Row> { return this.pinnedRows; }
  get _rows(): Row[] | undefined { return this.table?._rowsValue; }
  private explicitColumns: (string | Column)[] | undefined;
  private defaultColumns: boolean;
  private styleRules: Record<string, { style?: object; rule?: object }> = Object.fromEntries(
    Object.entries({ pin: 1024, primaryKey: 2048, readonly: 4, required: 4096 }).map(([name, state]) =>
      [name, { rule: { area: 1, direction: 2, state }, style: { decoration: { icons: [{ src: '' }] } } }])
  );
  private sorts: { field: string; ascending?: boolean; compare?: (a: unknown, b: unknown, ascending: boolean) => number }[] | undefined;
  private filters: Filter[] = [];
  private groups: GroupDescription[] = [];
  private pinnedRows = new Set<Row>();
  private sheetFilters: SheetFilter[] = [];
  private hierarchyFilterRows = new Set<Row>();
  private filteredHierarchyInsertions = new Set<Row>();
  private listeners = new Set<() => void>();
  onChanged(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  private cachedRows?: Row[];
  private summaryValues = new WeakMap<Row, Record<string, unknown>>();
  private summaryFormulas = new Map<string, AstNode>();
  private cachedRevision = -1;
  setSheetFilters(filters: SheetFilter[]): void {
    this.sheetFilters = filters; this.hierarchyFilterRows.clear(); this.filteredHierarchyInsertions.clear(); this.cachedRows = undefined;
  }
  constructor(public name: string, columns?: (string | Column)[], includeDefaultColumns = true, private options?: ViewOptions, private table?: Table) {
    this.defaultColumns = !columns || (columns.length === 0 && includeDefaultColumns !== false);
    this.explicitColumns = columns?.map(column => typeof column === 'string' ? column : { ...column });
    const defaults = Object.values(table?.columns ?? {});
    let selectedColumns: (string | Column)[];
    if (columns?.length) selectedColumns = columns;
    else selectedColumns = this.defaultColumns ? defaults : [];
    this.columnInfos = selectedColumns.map(column => {
      if (typeof column === 'string') return { name: column, value: column, width: this.options?.defaultColumnWidth ?? 60 };
      return { ...column, ...(column.value?.startsWith('=') ? { name: column.name ?? column.value, readonly: true } : {}),
        width: column.width ?? this.options?.defaultColumnWidth ?? 60 };
    });
  }
  /**
   * Load the underlying table and referenced related tables, returning one row array per loaded table and notifying change listeners.
   * @throws NotImplemented when constructed without a table.
   */
  async fetch(reload?: boolean): Promise<Row[][]> {
    if (!this.table) return notImplemented('GC.Data.View.fetch without table');
    const rows = await this.table.fetch(reload);
    updateViewColumns.call(viewState(this), this.table);
    const results = [rows];
    const loaded = new Set<Table>([this.table]);
    const expressions = [
      ...this.columnInfos.map(column => String(column.value ?? column.name ?? '')),
      ...Object.values(this.table.options.schema?.columns ?? {}).map(column => String(column.value ?? '')),
    ];
    const paths = expressions.flatMap(expression => expression.startsWith('=')
      ? [...expression.matchAll(/\[@((?:\[[^\]]*\]|[^\]])+)\]|\[([^\]#@:,[]+)\]/g)]
        .map(match => match[1] ?? match[2]!) : [expression]);
    for (const expression of paths) {
      const path = fieldParts(expression);
      let current = this.table;
      for (const alias of path.slice(0, -1)) {
        const relation = current.relatedTables().find(r => (r.sourceTable === current ? r.sourceRelationshipName : r.targetRelationshipName) === alias);
        if (!relation) break;
        current = relation.sourceTable === current ? relation.targetTable : relation.sourceTable;
        if (!loaded.has(current)) { results.push(await current.fetch(reload)); loaded.add(current); }
      }
    }
    this.cachedRows = undefined;
    for (const listener of this.listeners) listener();
    return results;
  }
  /** Return columns in display order, or one column at the given zero-based position (undefined when out of bounds). */
  getColumn(index?: number): Column | Column[] {
    const columns = this.pinnedColumns.size
      ? [...this.columnInfos.filter(column => this.pinnedColumns.has(column)),
        ...this.columnInfos.filter(column => !this.pinnedColumns.has(column))] : this.columnInfos;
    return index === undefined ? columns : columns[index]!;
  }
  /** Toggle distinct valid display-column indexes; return the total number pinned. */
  togglePinnedColumns(indexes: number[]): number {
    // getColumn without an index returns the column array; keep its public union signature intact.
    const columns = this.getColumn() as Column[];
    for (const index of new Set(indexes)) {
      const column = columns[index];
      if (!column) continue;
      if (this.pinnedColumns.has(column)) this.pinnedColumns.delete(column); else this.pinnedColumns.add(column);
    }
    return this.pinnedColumns.size;
  }
  addColumn(column: string | Column): void {
    this.columnInfos.push(typeof column === 'string' ? { name: column, value: column } : { ...column });
  }
  removeColumn(column: string): void { this.columnInfos = this.columnInfos.filter(info => info.name !== column); }
  _moveColumn(from: number, to: number): void {
    // The no-index call returns the array in display order, not a single column.
    const columns = this.getColumn() as Column[];
    const source = columns[from], target = columns[to];
    if (!source || !target || source === target) return;
    const sourceIndex = this.columnInfos.indexOf(source);
    this.columnInfos.splice(sourceIndex, 1);
    this.columnInfos.splice(this.columnInfos.indexOf(target), 0, source);
    for (const listener of this.listeners) listener();
  }
  /** @remarks Partial: store rule and style metadata by name without applying custom state rules to the renderer. */
  addStyleRule(name: string, style?: object, rule?: object): void { this.styleRules[name] = { style, rule }; }
  /** Return one named rule or the live registry when name is omitted. */
  getStyleRule(name?: string): object | undefined { return name === undefined ? this.styleRules : this.styleRules[name]; }
  removeStyleRule(name: string): void { delete this.styleRules[name]; }
  clearStyleRules(): void { this.styleRules = {}; }
  /** Number of loaded table rows, including those filtered out of this view. */
  length(): number { return this.table?.rowCount() ?? 0; }
  /** Number of records in the filtered projection, not the number of on-screen rendered rows. */
  visibleLength(): number { return this.orderedRows().length; }
  private hierarchyParents(rows: Row[]): Map<Row, Row> {
    return hierarchyParents.call(viewState(this), rows);
  }
  hierarchyLevels(): number[] {
    return hierarchyLevels.call(viewState(this));
  }
  hierarchyRow(index: number): object | undefined { return this.orderedRows()[index]; }
  hasHierarchy(): boolean { return !!this.table?.options.schema?.hierarchy; }
  hierarchyOutlineColumn(): string | undefined {
    const outline = this.table?.options.schema?.hierarchy?.outlineColumn;
    return typeof outline === 'string' ? outline : outline?.value;
  }
  private orderedRows(): Row[] {
    if (this.cachedRows && this.cachedRevision === this.table?.revision) return this.cachedRows;
    return orderedRows.call(viewState(this));
  }
  hierarchyEdit(operation: string, index: number, item?: Row, withChildren = true): void {
    return hierarchyEdit.call(viewState(this), operation, index, item, withChildren);
  }
  private editCustomHierarchy(operation: string, index: number, item?: Row, withChildren = true): void {
    return editCustomHierarchy.call(viewState(this), operation, index, item, withChildren);
  }
  private insertCustomHierarchyItem(operation: string, index: number, item?: Row): void {
    return insertCustomHierarchyItem.call(viewState(this), operation, index, item);
  }
  /** Group matching records in first-seen order; collapse metadata does not hide the detail records here. */
  groupBy(groups: GroupDescription[]): void {
    this.cachedRows = undefined;
    this.groups = groups.map(group => ({ ...group }));
  }
  removeGroupBy(): void { this.groups = []; this.cachedRows = undefined; }
  /** Toggle zero-based view row positions and return the visible pinned count; hierarchy views do not support this operation. */
  togglePinnedRows(indexes: number[]): number | undefined {
    // TASK 97 TS-1: on hierarchy views the trial's pinned-rows feature is inert —
    // togglePinnedRows changes nothing and returns undefined, while flat views
    // return the pinned-row count (probe .probe/hier-probe2.json cases F/G).
    if (this.hasHierarchy()) return undefined;
    const rows = this.orderedRows();
    for (const index of new Set(indexes)) {
      const row = rows[index];
      if (!row) continue;
      if (this.pinnedRows.has(row)) this.pinnedRows.delete(row); else this.pinnedRows.add(row);
    }
    this.cachedRows = undefined;
    return this.orderedRows().filter(row => this.pinnedRows.has(row)).length;
  }
  /** Append predicates combined with AND, or clear them using no argument or an empty array; return the visible row count. */
  filter(filters?: Filter | Filter[]): number {
    this.cachedRows = undefined;
    let next: Filter[];
    if (!filters) next = [];
    else next = Array.isArray(filters) ? filters : [filters];
    if (!next.length) this.filters = [];
    else this.filters.push(...next.map(filter => ({ ...filter })));
    return this.visibleLength();
  }
  /** Resolve projected fields and calculated summaries for a zero-based view position; return an empty record if absent. */
  getRowData(index: number): Row {
    const row = this.orderedRows()[index];
    if (!row || !this.table || this.filteredHierarchyInsertions.has(row)) return {};
    const result: Row = {};
    this.groups.forEach((group, index) => {
      result[`${group.field}__${index}`] = this.table!.resolveValue(row, group.field);
      // GroupDescription exposes dynamic metadata; summaryFields carries formula descriptors by contract.
      const summaries = (group.summaryFields ?? []) as { formula: string }[];
      if (!summaries.length) return;
      const existing = this.summaryValues.get(row);
      if (existing && summaries.every((summary, i) => `${summary.formula}__${i}__${group.field}__${index}` in existing)) {
        Object.assign(result, existing);
        return;
      }
      const matching = this.orderedRows().filter(candidate => this.groups.slice(0, index + 1).every(item =>
        Object.is(this.table!.resolveValue(candidate, item.field), this.table!.resolveValue(row, item.field))));
      summaries.forEach((summary, summaryIndex) => {
        if (typeof summary.formula !== 'string') return;
        let formula = this.summaryFormulas.get(summary.formula);
        if (!formula) {
          formula = parseFormula(summary.formula);
          this.summaryFormulas.set(summary.formula, formula);
        }
        const value = this.table!.evaluateFormula(row, formula, new Set(), matching);
        const key = `${summary.formula}__${summaryIndex}__${group.field}__${index}`;
        result[key] = value;
        for (const candidate of matching) {
          const cached = this.summaryValues.get(candidate) ?? {};
          cached[key] = value;
          this.summaryValues.set(candidate, cached);
        }
      });
    });
    for (const column of this.columnInfos) {
      const field = column.value ?? column.name;
      if (typeof field !== 'string') continue;
      const value = this.table.resolveValue(row, field);
      if (value !== undefined) result[field] = value;
    }
    return result;
  }
  /** Replace the sort descriptions when supplied, or return the current descriptions without arguments. */
  sort(sorts?: { field: string; ascending?: boolean; compare?: (a: unknown, b: unknown, ascending: boolean) => number }[]):
    { field: string; ascending?: boolean; compare?: (a: unknown, b: unknown, ascending: boolean) => number }[] | undefined {
    if (sorts !== undefined) { this.sorts = sorts.map(sort => ({ ...sort })); this.cachedRows = undefined; }
    return this.sorts;
  }
  /** Insert at a table index, unlike updateItem and removeItem which use view indexes. */
  insertItem(index: number, item: Row): void { this.table?.insertItem(index, item); }
  private tableIndex(index: number): number {
    const row = this.orderedRows()[index];
    return row ? this.table?.indexOf(row) ?? -1 : -1;
  }
  /** Merge values into the underlying record at a zero-based view position. */
  updateItem(index: number, item: Row): void { this.table?.updateItem(this.tableIndex(index), item); }
  /** Remove the record at a zero-based view position and its hierarchy descendants from the underlying table. */
  removeItem(index: number): void {
    return removeViewItem.call(viewState(this), index);
  }
  /** Return pending table edits with non-deletion indexes mapped to this view (-1 if filtered out). */
  getChanges(): ReturnType<Table['getChanges']> {
    const rows = this.orderedRows();
    return (this.table?.getChanges() ?? [])
      .map(change => change.type === 'delete' ? change : ({ ...change, index: rows.indexOf(this.table!.get(change.index)!) }))
      .sort((a, b) => a.index - b.index);
  }
  isInserted(index: number): boolean { return this.table?.isInserted(this.tableIndex(index)) ?? false; }
  isUpdated(index: number): boolean { return this.table?.isUpdated(this.tableIndex(index)) ?? false; }
  /** Reset an updated record using its zero-based view position. */
  resetItem(index: number): void { this.table?.resetItem(this.tableIndex(index)); }
  /** Save an individual record using its zero-based view position; remote auto-sync completes asynchronously. */
  saveItem(index: number): void { this.table?.saveItem(this.tableIndex(index)); }
  async cancelChanges(): Promise<void> { await this.table?.cancelChanges(); }
  async submitChanges(): ReturnType<Table['submitChanges']> { return this.table?.submitChanges(); }
}
