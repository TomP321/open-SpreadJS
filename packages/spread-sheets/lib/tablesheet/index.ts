import { Worksheet } from '../worksheet.ts';
import { ownMembers } from '../not-implemented.ts';
import type { Workbook } from '../workbook.ts';
import { View } from '../data/index.ts';
import { convertSchemaValue } from '../data/schema.ts';
import { Range, Style } from '../primitives.ts';
import { TableTheme, TableThemes } from '../features/table-style.ts';
import { ruleFromJSON } from '../features/conditional-formatting.ts';
import { DefaultDataValidator } from '../features/data-validation.ts';
import type { SortInfo, RowAction, FilterInfo } from './sheet-types.ts';
import { COMPOSED_ROW_ACTION } from './sheet-defaults.ts';
import { sheetState } from './sheet-state.ts';
import { applyFreeHeaderArea } from './sheet-free-header.ts';
import { applyNamedCellTemplate, refreshTemplateRules } from './sheet-templates.ts';
import { _serializeSortFilter } from './sheet-sort-filter-json.ts';
import { _serializeBuiltInNames, _serializeBoundCells } from './sheet-bound-json.ts';
import { updateGroupHeaderWidth, updateGroupVisibility, updateHierarchyVisibility } from './sheet-visibility.ts';
import { expandGroup, expandGroupItem, expandHierarchyLevel } from './sheet-expansion.ts';
import { sort } from './sheet-sort.ts';
import { filter } from './sheet-filter.ts';
import { setDataView, editHierarchy, _hasOutlineColumn } from './sheet-binding.ts';

/**
 * Combined getter/setter members return `undefined` in set mode on the trial even
 * though the d.ts declares the getter's type (probed black-box). Typed `never` so
 * every such site reads as one honest, documented assertion instead of a cast pair.
 */
const setModeResult = undefined as never;

/** Feature modules register here so a tab JSON can be upgraded to a specialized subclass. */type SheetTabJSONHook = (sheet: TableSheet, settings: Record<string, unknown>) => void;
let sheetTabJSONHook: SheetTabJSONHook | undefined;
export function registerSheetTabJSONHook(hook: SheetTabJSONHook): void { sheetTabJSONHook = hook; }


/**
 * Data-backed worksheet tab: viewport cells read and write a View rather than
 * independent cell records. The tab adds a trailing insertion row and supports
 * field grouping, filtering, hierarchy and pinned rows/columns.
 * @remarks Fetch the view before relying on its rows. Constructor options are not
 * applied by this implementation; alternate group layout modes are not implemented.
 * For parent, level and children-path hierarchies, editing requires a rowOrder
 * field (and a primary key for parent hierarchies).
 * @example
 * const view = workbook.dataManager().addTable('sales', { data: [{ amount: 10 }] }).addView('detail');
 * await view.fetch();
 * const sheet = new GC.Spread.Sheets.TableSheet.TableSheet('Sales', view);
 */
export class TableSheet extends Worksheet {
  readonly _isTableSheet = true;
  private view?: View;
  private freeHeader?: Worksheet;
  private unsubscribe?: () => void;
  private viewListeners = new Set<() => void>();
  private filters: FilterInfo[] = [];
  private sorts: SortInfo[] = [];
  private groups: { field: string; [key: string]: unknown }[] = [];
  private outlinePosition = 1;
  private baseRowHeaderWidth?: number;
  private detailsVisible = true;
  private columnVisibility = new Map<string, boolean>();
  private collapsedGroups = new Set<string>();
  private hiddenGroupRows = new Set<number>();
  private hiddenHierarchyRows = new Set<number>();
  private collapsedHierarchy = new Set<object>();
  private hierarchyLevels: number[] = [];
  private actions: RowAction[] = [COMPOSED_ROW_ACTION];
  // Themes are installed dynamically under string keys; light2 is a TableTheme.
  private tableTheme = TableThemes.light2 as TableTheme;
  private templateStyles = new Map<string, Partial<Style>>();
  private templateNames = new Map<string, string>();
  private templateRules = new Map<string, { rules: NonNullable<ReturnType<typeof ruleFromJSON>>[];
    validators: DefaultDataValidator[]; states: { state: number; style: Partial<Style> }[] }>();
  /** Creates an initially empty tab; optionally binds a view immediately. The options argument is ignored. */
  constructor(name = 'TableSheet1', view?: View, _options?: object) {
    super(name);
    this.defaults.rowHeight = 30;
    this.defaults.colHeaderRowHeight = 30;
    this.setRowCount(0);
    this.setColumnCount(0);
    if (view) this.setDataView(view);
  }
  /**
   * Builds the tab from its SSJSON. Before the shared sheet JSON is applied, a feature module's
   * registered hook may upgrade this generic instance to its specialized subclass (a tab JSON
   * carrying a `gantt` section becomes a `GanttSheet`); afterwards the (possibly upgraded)
   * instance gets its `_afterTabJSON` chance to apply the feature section.
   */
  override fromJSON(settings: object): void {
    // Tab JSON is an open settings record at this extension boundary.
    sheetTabJSONHook?.(this, settings as Record<string, unknown>);
    super.fromJSON(settings);
    // Feature hooks may have upgraded the instance to a subclass with this optional member.
    (this as { _afterTabJSON?: (settings: object) => void })._afterTabJSON?.(settings);
  }
  /** Replaces the view subscription and refreshes dimensions, visibility and existing grouping. Does not fetch data. */
  setDataView(view: View): void {
    setDataView.call(sheetState(this), view);
  }
  _onDataViewChanged(listener: () => void): () => void {
    this.viewListeners.add(listener);
    return () => this.viewListeners.delete(listener);
  }
  /** With worksheet JSON, replaces the custom column header, copying its heights and spans; without it, returns the header JSON if present. */
  applyFreeHeaderArea(sheetJson?: object): object | undefined {
    return applyFreeHeaderArea.call(sheetState(this), sheetJson);
  }
  /** Returns the bound view. Despite the non-null type, the result is undefined before binding. */
  getDataView(): View { return this.view!; }
  override _usedRange(): { row: number; col: number } {
    const stored = super._usedRange();
    if (!this.view) return stored;
    return {
      row: Math.max(stored.row, this.view.visibleLength() - 1),
      col: Math.max(stored.col, this.getColumnCount() - 1),
    };
  }
  /** Applies a workbook-registered template to matching view fields, including styles, rules and validators; unknown names or fields are ignored. */
  applyNamedCellTemplate(name: string, fieldNames: string[]): void {
    applyNamedCellTemplate.call(sheetState(this), name, fieldNames);
  }
  _namedCellTemplates(): Record<string, string> { return Object.fromEntries(this.templateNames); }
  _serializeSortFilter(): Record<string, unknown> {
    return _serializeSortFilter.call(sheetState(this));
  }
  /** The trial serializes built-in custom names on every TableSheet tab (probe item2b:
   *  `@` and `AutoId` with formulas relative to the sheet). They are not user names. */
  _serializeBuiltInNames(json: Record<string, unknown>): void {
    _serializeBuiltInNames.call(sheetState(this), json);
  }
  /** Built-in names arrive through worksheet JSON loading; like the trial they are not
   *  user-customizable names, so they bypass the custom-name validation. */
  override addCustomName(name: string, formula: string, baseRow: number, baseCol: number, comment?: string, isReadOnly?: boolean): void {
    if (name === '@' || name === 'AutoId') return;
    super.addCustomName(name, formula, baseRow, baseCol, comment, isReadOnly);
  }
  /** Include the bound values in workbook JSON, as well as the data-view binding. */
  _serializeBoundCells(json: Record<string, unknown>): void {
    _serializeBoundCells.call(sheetState(this), json);
  }
  private refreshTemplateRules(): void {
    refreshTemplateRules.call(sheetState(this));
  }
  private refreshView(): void {
    if (!this.view) return;
    // Without an index getColumn returns the column array, despite its public union signature.
    const columns = this.view.getColumn() as Record<string, unknown>[];
    this.setRowCount(this.view.visibleLength() + 1);
    const groupColumns = this.groupColumns();
    this.setColumnCount(columns.length + groupColumns.length);
    this.refreshTemplateRules();
    groupColumns.forEach((group, index) => {
      const source = columns.find(column => column.value === this.groups[group.level]?.field);
      this.setColumnWidth(index, !group.summary && typeof source?.width === 'number' ? source.width : 100);
    });
    columns.forEach((column, index) => {
      const actual = index + groupColumns.length;
      if (typeof column.width === 'number') this.setColumnWidth(actual, column.width);
      const field = column.value ?? column.name;
      // Visibility: explicit sheet-level toggles win; otherwise follow the view column's
      // own `visible` state, so trial JSON hiding a field (view columns[].visible=false,
      // probe .probe/api-sweep-item2.json) also hides the table-sheet column (trial behavior).
      const hiddenByToggle = typeof field === 'string' && this.columnVisibility.get(field) === false;
      const hiddenInView = (typeof column.visible === 'function' ? column.visible() : column.visible) === false;
      super.setColumnVisible(actual, this.detailsVisible && !hiddenByToggle && !hiddenInView);
    });
    this.hierarchyLevels = this.view.hasHierarchy() ? this.view.hierarchyLevels() : [];
    this.updateGroupVisibility();
    this.updateHierarchyVisibility();
    this.updateGroupHeaderWidth();
    this._invalidate();
  }
  /** Updates viewport visibility at the zero-based sheet column and remembers bound-field visibility across refreshes. */
  override setColumnVisible(col: number, value: boolean, area = 3): void {
    if (area === 3 && this.view) {
      // With an index getColumn returns the corresponding column, possibly absent.
      const column = this.view.getColumn(col - this.groupColumns().length) as Record<string, unknown> | undefined;
      const field = column?.value ?? column?.name;
      if (typeof field === 'string') this.columnVisibility.set(field, value);
    }
    super.setColumnVisible(col, value, area);
  }
  private groupColumns(): { field: string; level: number; caption: string; summary: boolean }[] {
    return this.groups.flatMap((group, level) => [
      { field: `${group.field}__${level}`, level, caption: String(group.caption ?? group.field), summary: false },
      // Group descriptors are open records; summaryFields carries the configured formula entries.
      ...((group.summaryFields ?? []) as { formula: string }[]).map((summary, index) => ({
        field: `${summary.formula}__${index}__${group.field}__${level}`, level, caption: summary.formula, summary: true,
      })),
    ]);
  }
  _groupColumnCount(): number { return this.groupColumns().length; }
  private updateGroupHeaderWidth(): void {
    updateGroupHeaderWidth.call(sheetState(this));
  }
  _groupHeaderOutlineLevels(row: number): number[] {
    if (this.outlinePosition !== 2 && this.outlinePosition !== 3) return [];
    if (row < 0 || row >= (this.view?.visibleLength() ?? 0)) return [];
    return this.groups.flatMap((_group, level) =>
      row === 0 || this.groupKey(level, row) !== this.groupKey(level, row - 1) ? [level] : []);
  }
  _groupHeaderOutlineCollapsed(row: number, level: number): boolean {
    return this.collapsedGroups.has(this.groupKey(level, row));
  }
  _toggleGroupHeaderOutline(row: number, level: number): void {
    if (this._groupHeaderOutlineLevels(row).includes(level)) {
      this.expandGroupItem(level, row, this._groupHeaderOutlineCollapsed(row, level));
    }
  }
  _groupColumnHasOutline(col: number): boolean {
    return !!this.groupColumns()[col] && !this.groupColumns()[col]?.summary && (this.outlinePosition === 1 || this.outlinePosition === 3);
  }
  _groupRowHasOutline(row: number, col: number): boolean {
    const group = this.groupColumns()[col];
    return row >= 0 && row < (this.view?.visibleLength() ?? 0) && !!group
      && !this.isGroupAncestorCollapsed(group.level, row) && this._groupColumnHasOutline(col)
      && (row === 0 || this.groupKey(group.level, row) !== this.groupKey(group.level, row - 1));
  }
  private isGroupAncestorCollapsed(level: number, row: number): boolean {
    return this.groups.slice(0, level).some((_group, index) => this.collapsedGroups.has(this.groupKey(index, row)));
  }
  _groupHeaderCollapsed(col: number): boolean {
    const group = this.groupColumns()[col];
    return !!group && (this.view?.visibleLength() ?? 0) > 0
      && Array.from({ length: this.view!.visibleLength() }, (_, row) =>
        this.collapsedGroups.has(this.groupKey(group.level, row))).every(Boolean);
  }
  _groupOutlineCollapsed(row: number, col: number): boolean {
    const group = this.groupColumns()[col];
    return !!group && this.collapsedGroups.has(this.groupKey(group.level, row));
  }
  _toggleGroupOutline(row: number, col: number): void {
    const group = this.groupColumns()[col];
    if (!group) return;
    if (row < 0) {
      const collapsed = Array.from({ length: this.view?.visibleLength() ?? 0 }, (_, index) =>
        this.collapsedGroups.has(this.groupKey(group.level, index))).some(Boolean);
      this.expandGroup(this.groups[group.level]!.field, collapsed);
    } else if (this._groupRowHasOutline(row, col)) {
      this.expandGroupItem(group.level, row, this._groupOutlineCollapsed(row, col));
    }
  }
  private groupKey(level: number, row: number): string {
    const data = this.view?.getRowData(row) ?? {};
    return JSON.stringify(this.groups.slice(0, level + 1).map((group, index) => data[`${group.field}__${index}`]));
  }
  private updateGroupVisibility(): void {
    updateGroupVisibility.call(sheetState(this));
  }
  private updateHierarchyVisibility(): void {
    updateHierarchyVisibility.call(sheetState(this));
  }
  _hierarchyOutline(row: number, col: number): { offset: number; hasChildren: boolean; collapsed: boolean } | undefined {
    // An indexed lookup returns one column; the public getColumn signature is a union.
    const column = this.view?.getColumn(col - this.groupColumns().length) as Record<string, unknown> | undefined;
    const schemaOutline = this.view?.hierarchyOutlineColumn();
    // A lookup without an index returns the column array.
    const columns = this.view?.getColumn() as Record<string, unknown>[] | undefined;
    const hasViewOutline = columns?.some(item => !!item.outlineColumn);
    const outlined = column?.outlineColumn || (!hasViewOutline && schemaOutline && (column?.value ?? column?.name) === schemaOutline);
    if (!outlined || !this.view?.hasHierarchy() || row < 0 || row >= this.view.visibleLength()) return undefined;
    const levels = this.hierarchyLevels;
    const level = levels[row] ?? 0;
    const item = this.view.hierarchyRow(row);
    return { offset: 10 + level * 8, hasChildren: (levels[row + 1] ?? -1) > level,
      collapsed: !!item && this.collapsedHierarchy.has(item) };
  }
  _toggleHierarchyOutline(row: number): void {
    const item = this.view?.hierarchyRow(row);
    if (!item) return;
    if (this.collapsedHierarchy.has(item)) this.collapsedHierarchy.delete(item);
    else this.collapsedHierarchy.add(item);
    this.updateHierarchyVisibility();
    this._invalidate();
  }
  /** Inserts a new parent above the zero-based view row, reparenting the selected item. Requires a bound hierarchy view. */
  addHierarchyItemAbove(row: number, data: Record<string, unknown>): void { this.editHierarchy('addAbove', row, data); }
  /** Inserts a sibling after the zero-based view row. */
  addHierarchyItemAfter(row: number, data: Record<string, unknown>): void { this.editHierarchy('addAfter', row, data); }
  /** Inserts a sibling before the zero-based view row. */
  addHierarchyItemBefore(row: number, data: Record<string, unknown>): void { this.editHierarchy('addBefore', row, data); }
  /** Inserts a child below the zero-based view row. */
  addHierarchyItemBelow(row: number, data: Record<string, unknown>): void { this.editHierarchy('addBelow', row, data); }
  /** Moves a view row up one hierarchy level; ignored without an outline column. */
  promoteHierarchyLevel(row: number): void { this.editHierarchy('promote', row); }
  /** Moves a view row down one hierarchy level, with descendants by default; ignored without an outline column. */
  demoteHierarchyLevel(row: number, withChildren = true): void { this.editHierarchy('demote', row, undefined, withChildren); }
  /** Moves the hierarchy item at a zero-based view row upward among its siblings. */
  moveUp(row: number): void { this.editHierarchy('up', row); }
  /** Moves the hierarchy item at a zero-based view row downward among its siblings. */
  moveDown(row: number): void { this.editHierarchy('down', row); }
  private editHierarchy(operation: string, row: number, data?: Record<string, unknown>, withChildren = true): void {
    editHierarchy.call(sheetState(this), operation, row, data, withChildren);
  }
  private _hasOutlineColumn(): boolean {
    return _hasOutlineColumn.call(sheetState(this));
  }
  /** Hides hierarchy descendants while keeping the root rows visible. */
  collapseAllHierarchyLevels(): void {
    this.expandHierarchyLevel(0);
  }
  /** Clears hierarchy collapse state and refreshes row visibility. */
  expandAllHierarchyLevels(): void {
    this.collapsedHierarchy.clear();
    this.updateHierarchyVisibility();
    this._invalidate();
  }
  /** Expands to a zero-based hierarchy depth, collapsing items at that depth and below. */
  expandHierarchyLevel(level: number): void {
    expandHierarchyLevel.call(sheetState(this), level);
  }
  /** Reads a view field at zero-based viewport coordinates; group columns precede data fields and repeated group labels return undefined. */
  override getValue(row: number, col: number, area = 3, valueType = 0): unknown {
    if (area === 1 && this.freeHeader && row < this.freeHeader.getRowCount()) {
      return this.freeHeader.getValue(row, col);
    }
    if (!this.view) return super.getValue(row, col, area, valueType);
    const groupColumns = this.groupColumns();
    const groupColumn = groupColumns[col];
    if (groupColumn && (area === 1 || area === 3)) {
      if (area === 1) return groupColumn.caption;
      if (row >= this.view.visibleLength() || this.isGroupAncestorCollapsed(groupColumn.level, row)) return undefined;
      if (row > 0 && this.groupKey(groupColumn.level, row) === this.groupKey(groupColumn.level, row - 1)) return undefined;
      return this.view.getRowData(row)[groupColumn.field];
    }
    // The indexed form returns one column, possibly absent.
    const column = this.view.getColumn(col - groupColumns.length) as Record<string, unknown> | undefined;
    if (area === 1) return column?.caption ?? column?.value ?? column?.name;
    if (area === 2) return row === this.view.visibleLength() ? "*" : "";
    if (area !== 3) return super.getValue(row, col, area, valueType);
    const field = column?.value ?? column?.name;
    if (this.isGroupAncestorCollapsed(this.groups.length, row)) return undefined;
    return typeof field === 'string' ? this.view.getRowData(row)[field] : undefined;
  }
  /** Resolves worksheet style with table-theme, group, hierarchy and named-template overrides. */
  override getActualStyle(row: number, col: number, area = 3, sheetStyleOnly = false): Style {
    if (area === 1 && this.freeHeader && row < this.freeHeader.getRowCount()) {
      return this.freeHeader.getActualStyle(row, col, 3, sheetStyleOnly);
    }
    const style = super.getActualStyle(row, col, area, sheetStyleOnly);
    if (area === 1 && this.tableTheme !== TableThemes.light2) {
      const header = this.tableTheme._style('headerRowStyle', this._themePalette());
      if (header) Object.assign(style, header);
    }
    if (area === 3) {
      const explicit = [this.getDefaultStyle(area), this.getStyle(-1, col, area),
        this.getStyle(row, -1, area), this.getStyle(row, col, area)];
      if (!explicit.some(item => item && Object.keys(item).includes('vAlign'))) style.vAlign = 1;
      const hierarchy = this._hierarchyOutline(row, col);
      if (hierarchy) style.cellPadding = `0 0 0 ${hierarchy.offset + 18}`;
      if (col < this.groupColumns().length) {
        style.backColor = 'white';
        style.foreColor = '#305f9b';
        if (this._groupColumnHasOutline(col)) style.cellPadding = '0 0 0 26';
        return style;
      }
      if (this.isGroupAncestorCollapsed(this.groups.length, row)) {
        style.backColor = 'white';
        return style;
      }
      if (this.tableTheme === TableThemes.light2) {
        style.foreColor = '#305f9b';
        // Trial parity (probe .probe/t54 strips): parity striping covers the data rows AND the
        // trailing add-new row (expandGroup state: new row 2 paints #dce7f1 with blue borders),
        // rows below it stay plain white.
        if (row % 2 === 0 && row <= (this.view?.visibleLength() ?? 0)) style.backColor = '#dce7f0';
      } else {
        const whole = this.tableTheme?._style('wholeTableStyle', this._themePalette());
        const stripe = row % 2 === 0 && row <= (this.view?.visibleLength() ?? 0)
          ? this.tableTheme?._style('firstRowStripStyle', this._themePalette()) : undefined;
        if (whole) Object.assign(style, whole);
        if (stripe) Object.assign(style, stripe);
      }
      // An indexed lookup returns one column; the public getColumn signature is a union.
      const column = this.view?.getColumn(col - this.groupColumns().length) as Record<string, unknown> | undefined;
      const field = column?.value ?? column?.name;
      if (typeof field === 'string') Object.assign(style, this.templateStyles.get(field));
    }
    return style;
  }
  /** Converts the bound value to a string (empty for nullish values), rather than applying the worksheet formatter. */
  override getText(row: number, col: number, area = 3): string {
    const value = this.getValue(row, col, area);
    return value == null ? '' : String(value);
  }
  /** Updates a writable bound field with schema conversion; writing at the trailing row inserts a record. Non-viewport writes delegate to Worksheet. */
  override setValue(row: number, col: number, value: unknown, area = 3, ignoreRecalc = false): void {
    if (!this.view || area !== 3) return super.setValue(row, col, value, area, ignoreRecalc);
    // The indexed form returns one column, possibly absent.
    const column = this.view.getColumn(col - this.groupColumns().length) as Record<string, unknown> | undefined;
    const field = column?.value ?? column?.name;
    if (typeof field === 'string' && !column?.readonly) {
      if (row === this.view.visibleLength()) this.view.insertItem(this.view.length(), {});
      this.view.updateItem(row, { [field]: convertSchemaValue(value, column ?? {}) });
      this.refreshView();
    }
  }
  /** Sets the default row height in pixels for the specified sheet area (viewport by default). */
  setDefaultRowHeight(value: number, area = 3): void {
    this.setRowHeight(-1, value, area);
  }
  /**
   * Table-sheet values live in the bound data view, not the cell store, so the used
   * range follows the sheet dimensions; this is what lets the shared print paginator
   * paginate table sheets like the trial (TASK 49 item 3, probe
   * .probe/api-sweep-item3a.json: the trial's pageInfo splits bound rows/columns into
   * page rectangles and does NOT print the trailing add-new row - 31 rows render as
   * 29+1 or a single 30-row fit-wide page).
   */
  override getUsedRange(type?: number): Range | null {
    if (!this.view) return super.getUsedRange(type);
    const rows = this.getRowCount() - 1, columns = this.getColumnCount();
    return rows > 0 && columns > 0 ? new Range(0, 0, rows, columns) : null;
  }
  /** Appends a record to the bound view, saves the newest tracked insertion if present, and refreshes the tab. */
  async addRow(data: Record<string, unknown>): Promise<void> {
    this.view?.insertItem(this.view.length(), data);
    const inserted = this.view?.getChanges().reverse().find(change => change.type === 'insert');
    if (inserted && inserted.index >= 0) this.view?.saveItem(inserted.index);
    this.refreshView();
  }
  /** Removes the item at a zero-based view row and refreshes the tab. */
  async removeRow(row: number): Promise<void> { this.view?.removeItem(row); this.refreshView(); }
  /** Saves the tracked item at a zero-based view row, then refreshes the sheet. */
  async saveRow(row: number): Promise<void> { this.view?.saveItem(row); this.refreshView(); }
  /** Resets the tracked item at a zero-based view row, then refreshes the sheet. */
  resetRow(row: number): void { this.view?.resetItem(row); this.refreshView(); }
  /** Tests whether any supplied state bit matches a view row; only active, selected, dirty, inserted and updated are supported. */
  hasRowState(type: number, row: number): boolean {
    if (!this.view) return false;
    const inserted = this.view.isInserted(row), updated = this.view.isUpdated(row);
    return ((type & 16) !== 0 && this.getActiveRowIndex() === row)
      || ((type & 32) !== 0 && this.getSelections().some(range => range.row === -1 || (row >= range.row && row < range.row + range.rowCount)))
      || ((type & 64) !== 0 && (inserted || updated))
      || ((type & 128) !== 0 && inserted) || ((type & 256) !== 0 && updated);
  }
  /** Returns the view change list, or an empty array if there is no bound view. */
  getChanges(): ReturnType<View['getChanges']> { return this.view?.getChanges() ?? []; }
  /** Submits pending view changes through its data source and refreshes the tab after completion. */
  async submitChanges(): Promise<void> { await this.view?.submitChanges(); this.refreshView(); }
  /** Delegates cancellation to the view and refreshes; cancellation is implemented for its remote batch path only. */
  async cancelChanges(): Promise<void> { await this.view?.cancelChanges(); this.refreshView(); }
  /** Gets or replaces the live row-action array; an empty array removes all actions. Icons with commands dispatch through the workbook registry, not a built-in action executor. */
  rowActionOptions(options?: RowAction[]): RowAction[] {
    if (options) { this.actions = options; this._invalidate(); }
    return this.actions;
  }
  _rowAction(row: number, index: number): { icon: string | number; size: number; command?: string } | undefined {
    const action = this.actions[index];
    if (!action || row < 0 || row >= (this.view?.visibleLength() ?? 0)) return undefined;
    // The composed built-in entry is internal state artwork, not a drawable icon slot.
    if (action.name === COMPOSED_ROW_ACTION.name && !action.iconSelector) return undefined;
    const selected = action.iconSelector?.(this.view?.getRowData(row), row, { sheet: this }) ?? 0;
    if (selected === false) return undefined;
    const icon = action.icons?.[typeof selected === 'number' ? selected : 0];
    if (icon === undefined) return undefined;
    const size = typeof action.iconSize === 'number' ? action.iconSize : action.iconSize?.width ?? 16;
    return { icon, size, command: action.command };
  }
  _executeRowAction(row: number, index: number): boolean {
    const action = this._rowAction(row, index);
    if (!action?.command) return false;
    // Worksheet exposes only WorkbookHost; the attached workbook supplies the command manager.
    const workbook = this.getParent() as Workbook | undefined;
    return workbook?.commandManager().execute({ cmd: action.command, sheetName: this.name(), row }) ?? false;
  }
  /** Replaces the table theme used for headers and body styles and invalidates rendering. */
  applyTableTheme(theme: TableTheme): void {
    if (theme) { this.tableTheme = theme; this._invalidate(); }
  }
  getTableTheme(): TableTheme { return this.tableTheme; }
  /** Gets or sets field-based sort descriptors; a string comparator resolves a workbook custom function. An empty list clears sorting. Returns shallow copies. */
  sort(sorts?: SortInfo[]): SortInfo[] {
    return sort.call(sheetState(this), sorts);
  }
  removeSort(): void { this.sort([]); }
  // TASK 97 TS-1: restore a serialized sort spec WITHOUT reordering the rows.
  // The trial does exactly this when a hierarchy view with an active filter is
  // reloaded from JSON: sort() reads the spec back, rowFilter serializes it,
  // but the display order is the natural hierarchy order (probe hier-probe3 I/J/M).
  _restoreSortSpec(sorts: SortInfo[]): void { this.sorts = sorts.map(sort => ({ ...sort })); }
  /** Reads shallow copies of grouping descriptors, or replaces grouping and resets collapsed groups. Set mode returns undefined despite the getter-shaped signature. */
  groupBy(groups?: { field: string; [key: string]: unknown }[]): { field: string; [key: string]: unknown }[] {
    if (groups) {
      this.groups = groups.map(group => ({ ...group }));
      this.collapsedGroups.clear();
      this.view?.groupBy(this.groups);
      this.refreshView();
      for (const listener of this.viewListeners) listener();
      return setModeResult;
    }
    return this.groups.map(group => ({ ...group }));
  }
  /** Clears groups and collapse state in both the sheet and the bound view. */
  removeGroupBy(): void {
    this.groups = [];
    this.collapsedGroups.clear();
    this.view?.removeGroupBy();
    this.refreshView();
    for (const listener of this.viewListeners) listener();
  }
  /** Expands or collapses all groups for the named grouping field; unknown fields are ignored. */
  expandGroup(field: string, expand: boolean): void {
    expandGroup.call(sheetState(this), field, expand);
  }
  /** Expands or collapses one group identified by zero-based grouping level and view row; out-of-range inputs are ignored. */
  expandGroupItem(level: number, index: number, expand: boolean): void {
    expandGroupItem.call(sheetState(this), level, index, expand);
  }
  /** Gets or sets where group expanders appear. Row-header positions adjust its width; set mode returns undefined. */
  groupOutlinePosition(value?: number): number {
    if (value !== undefined) {
      this.outlinePosition = value; this.updateGroupHeaderWidth(); this._invalidate(); return setModeResult;
    }
    return this.outlinePosition;
  }
  /** Gets or toggles visibility of data columns (group columns remain visible); set mode returns undefined. */
  detailColumnsVisible(value?: boolean): boolean {
    if (value !== undefined) { this.detailsVisible = value; this.refreshView(); return setModeResult; }
    return this.detailsVisible;
  }
  /** Toggles pinning at zero-based view indexes, updates frozen rows and returns their count; hierarchy views are a no-op returning undefined. */
  togglePinnedRows(indexes: number[]): number | undefined {
    // TASK 97 TS-1: hierarchy views make pinned rows inert in the trial; mirror
    // the no-op (undefined return, no frozen-rows change) — probe hier-probe2 F.
    const count = this.view?.togglePinnedRows(indexes);
    if (count === undefined) return undefined;
    this.frozenRowCount(count);
    this.refreshView();
    return count;
  }
  /** Toggles pins at zero-based viewport indexes, accounting for group columns, and returns the new frozen column count. */
  togglePinnedColumns(indexes: number[]): number {
    const count = this.view?.togglePinnedColumns(indexes.map(index => index - this.groupColumns().length)) ?? 0;
    this.frozenColumnCount(count);
    this.refreshView();
    return count;
  }
  /** Gets the active filter array or replaces field filters (values, conditions or hierarchy paths); missing value/path types default to value. Pass [] to clear. */
  filter(filters?: FilterInfo[]): FilterInfo[] {
    return filter.call(sheetState(this), filters);
  }
  removeFilter(): void { this.filter([]); }
}

/** TableSheet inherits worksheet options; the serialized table-specific options are a default record, not a complete live layout API. */
Object.defineProperty(TableSheet.prototype, 'options', { value: undefined, writable: true, configurable: true });
Object.defineProperty(TableSheet.prototype, 'currentTheme', {
  value: Worksheet.prototype.currentTheme, writable: true, configurable: true,
});
/**
 * The trial's TableSheet printInfo ignores print-area range assignment (probe
 * .probe/api-sweep-item3b.json: rowStart(3)/rowEnd(12)/columnStart(1)/columnEnd(2)
 * echo -1 and pagination keeps the full bound range), while the worksheet variant
 * persists them as the Print_Area defined name. Our TableSheet mirrors the trial.
 */
// The wrapper forwards both printInfo overloads through one implementation signature.
const worksheetPrintInfo = Worksheet.prototype.printInfo as (this: TableSheet, value?: unknown) => unknown;
function tableSheetPrintInfo(this: TableSheet, value?: unknown): unknown {
  const info = worksheetPrintInfo.call(this, value);
  if (info && typeof info === 'object') {
    // The wrapper detects the PrintInfo shape and stores its own marker and method overrides.
    const printSettings = info as Record<string, unknown>;
    if (typeof printSettings.fitPagesWide === 'function' && !printSettings.__tableSheetPrintArea) {
      printSettings.__tableSheetPrintArea = true;
      for (const key of ['rowStart', 'rowEnd', 'columnStart', 'columnEnd'])
        printSettings[key] = (arg?: unknown) => (arg === undefined ? -1 : info);
    }
  }
  return info;
}
Object.defineProperty(TableSheet.prototype, 'printInfo', {
  value: tableSheetPrintInfo, writable: true, configurable: true,
});

// The trial declares its whole public surface on `TableSheet` itself: the class
// owns its overrides, `ownMembers` re-declares the Worksheet-inherited members
// as own descriptors (TASK 105, same pattern as the slicer/chart anchors).
ownMembers(
  TableSheet,
  'options', 'addHierarchyItemAbove', 'addHierarchyItemAfter', 'addHierarchyItemBefore', 'addHierarchyItemBelow',
  'addRow', 'applyFreeHeaderArea', 'applyNamedCellTemplate', 'applyTableTheme', 'cancelChanges',
  'collapseAllHierarchyLevels', 'currentTheme', 'demoteHierarchyLevel', 'detailColumnsVisible',
  'expandAllHierarchyLevels', 'expandGroup', 'expandGroupItem', 'expandHierarchyLevel', 'filter', 'getChanges',
  'getDataView', 'getTableTheme', 'groupBy', 'groupOutlinePosition', 'hasRowState', 'moveDown', 'moveUp',
  'printInfo', 'promoteHierarchyLevel', 'removeFilter', 'removeGroupBy', 'removeRow', 'removeSort', 'resetRow',
  'rowActionOptions', 'saveRow', 'setDataView', 'setDefaultRowHeight', 'sort', 'submitChanges',
  'togglePinnedColumns', 'togglePinnedRows',
);

export { isDefaultRowActionOptions, tableViewStyleRules, tableSheetDefaultOptions } from './sheet-defaults.ts';
export { matchesPlainCondition } from './filter-condition.ts';
