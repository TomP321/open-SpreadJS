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
import {
  applyNamedCellTemplate,
  refreshTemplateRules,
} from './sheet-templates.ts';
import { _serializeSortFilter } from './sheet-sort-filter-json.ts';
import {
  _serializeBuiltInNames,
  _serializeBoundCells,
} from './sheet-bound-json.ts';
import {
  updateGroupHeaderWidth,
  updateGroupVisibility,
  updateHierarchyVisibility,
} from './sheet-visibility.ts';
import {
  expandGroup,
  expandGroupItem,
  expandHierarchyLevel,
} from './sheet-expansion.ts';
import { sort } from './sheet-sort.ts';
import { filter } from './sheet-filter.ts';
import {
  setDataView,
  editHierarchy,
  _hasOutlineColumn,
} from './sheet-binding.ts';

/**
 * Combined getter/setter members return `undefined` in set mode on the trial even
 * though the d.ts declares the getter's type (probed black-box). Typed `never` so
 * every such site reads as one honest, documented assertion instead of a cast pair.
 */
const setModeResult = undefined as never;

/** Feature modules register here so a tab JSON can be upgraded to a specialized subclass. */ type SheetTabJSONHook =
  (sheet: TableSheet, settings: Record<string, unknown>) => void;
let sheetTabJSONHook: SheetTabJSONHook | undefined;
export function registerSheetTabJSONHook(hook: SheetTabJSONHook): void {
  sheetTabJSONHook = hook;
}

/**
 * Scheda del foglio basata sui dati: le celle del viewport leggono e scrivono una View anziché
 * record di cella indipendenti. La scheda aggiunge una riga finale per l'inserimento e supporta
 * raggruppamento per campi, filtri, gerarchia e righe e colonne fissate.
 * @remarks Parziale: chiama fetch sulla vista prima di usarne le righe. Le opzioni del costruttore non sono
 * applicate da questa implementazione; le modalità alternative di layout dei gruppi non sono implementate.
 * Per le gerarchie parent, level e children-path, le modifiche richiedono un campo rowOrder
 * (e una chiave primaria per le gerarchie parent).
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
  private templateRules = new Map<
    string,
    {
      rules: NonNullable<ReturnType<typeof ruleFromJSON>>[];
      validators: DefaultDataValidator[];
      states: { state: number; style: Partial<Style> }[];
    }
  >();
  /** Crea una scheda inizialmente vuota; può associare subito una vista. Il parametro options viene ignorato. */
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
    (this as { _afterTabJSON?: (settings: object) => void })._afterTabJSON?.(
      settings,
    );
  }
  /** Sostituisce la sottoscrizione alla vista e aggiorna dimensioni, visibilità e raggruppamento esistente. Non carica dati. */
  setDataView(view: View): void {
    setDataView.call(sheetState(this), view);
  }
  _onDataViewChanged(listener: () => void): () => void {
    this.viewListeners.add(listener);
    return () => this.viewListeners.delete(listener);
  }
  /** Con il JSON del foglio sostituisce l'intestazione personalizzata delle colonne, copiandone altezze e celle unite; senza JSON restituisce il JSON dell'intestazione se presente. */
  applyFreeHeaderArea(sheetJson?: object): object | undefined {
    return applyFreeHeaderArea.call(sheetState(this), sheetJson);
  }
  /** Restituisce la vista associata. Nonostante il tipo non nullo, prima dell'associazione restituisce undefined. */
  getDataView(): View {
    return this.view!;
  }
  override _usedRange(): { row: number; col: number } {
    const stored = super._usedRange();
    if (!this.view) return stored;
    return {
      row: Math.max(stored.row, this.view.visibleLength() - 1),
      col: Math.max(stored.col, this.getColumnCount() - 1),
    };
  }
  /** Applica ai campi corrispondenti della vista un template registrato nel workbook, inclusi stili, regole e validatori; ignora nomi o campi sconosciuti. */
  applyNamedCellTemplate(name: string, fieldNames: string[]): void {
    applyNamedCellTemplate.call(sheetState(this), name, fieldNames);
  }
  _namedCellTemplates(): Record<string, string> {
    return Object.fromEntries(this.templateNames);
  }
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
  override addCustomName(
    name: string,
    formula: string,
    baseRow: number,
    baseCol: number,
    comment?: string,
    isReadOnly?: boolean,
  ): void {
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
      const source = columns.find(
        (column) => column.value === this.groups[group.level]?.field,
      );
      this.setColumnWidth(
        index,
        !group.summary && typeof source?.width === 'number'
          ? source.width
          : 100,
      );
    });
    columns.forEach((column, index) => {
      const actual = index + groupColumns.length;
      if (typeof column.width === 'number')
        this.setColumnWidth(actual, column.width);
      const field = column.value ?? column.name;
      // Visibility: explicit sheet-level toggles win; otherwise follow the view column's
      // own `visible` state, so trial JSON hiding a field (view columns[].visible=false,
      // probe .probe/api-sweep-item2.json) also hides the table-sheet column (trial behavior).
      const hiddenByToggle =
        typeof field === 'string' && this.columnVisibility.get(field) === false;
      const hiddenInView =
        (typeof column.visible === 'function'
          ? column.visible()
          : column.visible) === false;
      super.setColumnVisible(
        actual,
        this.detailsVisible && !hiddenByToggle && !hiddenInView,
      );
    });
    this.hierarchyLevels = this.view.hasHierarchy()
      ? this.view.hierarchyLevels()
      : [];
    this.updateGroupVisibility();
    this.updateHierarchyVisibility();
    this.updateGroupHeaderWidth();
    this._invalidate();
  }
  /** Aggiorna la visibilità nel viewport della colonna del foglio in base zero e conserva la visibilità del campo associato tra gli aggiornamenti. */
  override setColumnVisible(col: number, value: boolean, area = 3): void {
    if (area === 3 && this.view) {
      // With an index getColumn returns the corresponding column, possibly absent.
      const column = this.view.getColumn(col - this.groupColumns().length) as
        Record<string, unknown> | undefined;
      const field = column?.value ?? column?.name;
      if (typeof field === 'string') this.columnVisibility.set(field, value);
    }
    super.setColumnVisible(col, value, area);
  }
  private groupColumns(): {
    field: string;
    level: number;
    caption: string;
    summary: boolean;
  }[] {
    return this.groups.flatMap((group, level) => [
      {
        field: `${group.field}__${level}`,
        level,
        caption: String(group.caption ?? group.field),
        summary: false,
      },
      // Group descriptors are open records; summaryFields carries the configured formula entries.
      ...((group.summaryFields ?? []) as { formula: string }[]).map(
        (summary, index) => ({
          field: `${summary.formula}__${index}__${group.field}__${level}`,
          level,
          caption: summary.formula,
          summary: true,
        }),
      ),
    ]);
  }
  _groupColumnCount(): number {
    return this.groupColumns().length;
  }
  private updateGroupHeaderWidth(): void {
    updateGroupHeaderWidth.call(sheetState(this));
  }
  _groupHeaderOutlineLevels(row: number): number[] {
    if (this.outlinePosition !== 2 && this.outlinePosition !== 3) return [];
    if (row < 0 || row >= (this.view?.visibleLength() ?? 0)) return [];
    return this.groups.flatMap((_group, level) =>
      row === 0 || this.groupKey(level, row) !== this.groupKey(level, row - 1)
        ? [level]
        : [],
    );
  }
  _groupHeaderOutlineCollapsed(row: number, level: number): boolean {
    return this.collapsedGroups.has(this.groupKey(level, row));
  }
  _toggleGroupHeaderOutline(row: number, level: number): void {
    if (this._groupHeaderOutlineLevels(row).includes(level)) {
      this.expandGroupItem(
        level,
        row,
        this._groupHeaderOutlineCollapsed(row, level),
      );
    }
  }
  _groupColumnHasOutline(col: number): boolean {
    return (
      !!this.groupColumns()[col] &&
      !this.groupColumns()[col]?.summary &&
      (this.outlinePosition === 1 || this.outlinePosition === 3)
    );
  }
  _groupRowHasOutline(row: number, col: number): boolean {
    const group = this.groupColumns()[col];
    return (
      row >= 0 &&
      row < (this.view?.visibleLength() ?? 0) &&
      !!group &&
      !this.isGroupAncestorCollapsed(group.level, row) &&
      this._groupColumnHasOutline(col) &&
      (row === 0 ||
        this.groupKey(group.level, row) !== this.groupKey(group.level, row - 1))
    );
  }
  private isGroupAncestorCollapsed(level: number, row: number): boolean {
    return this.groups
      .slice(0, level)
      .some((_group, index) =>
        this.collapsedGroups.has(this.groupKey(index, row)),
      );
  }
  _groupHeaderCollapsed(col: number): boolean {
    const group = this.groupColumns()[col];
    return (
      !!group &&
      (this.view?.visibleLength() ?? 0) > 0 &&
      Array.from({ length: this.view!.visibleLength() }, (_, row) =>
        this.collapsedGroups.has(this.groupKey(group.level, row)),
      ).every(Boolean)
    );
  }
  _groupOutlineCollapsed(row: number, col: number): boolean {
    const group = this.groupColumns()[col];
    return !!group && this.collapsedGroups.has(this.groupKey(group.level, row));
  }
  _toggleGroupOutline(row: number, col: number): void {
    const group = this.groupColumns()[col];
    if (!group) return;
    if (row < 0) {
      const collapsed = Array.from(
        { length: this.view?.visibleLength() ?? 0 },
        (_, index) =>
          this.collapsedGroups.has(this.groupKey(group.level, index)),
      ).some(Boolean);
      this.expandGroup(this.groups[group.level]!.field, collapsed);
    } else if (this._groupRowHasOutline(row, col)) {
      this.expandGroupItem(
        group.level,
        row,
        this._groupOutlineCollapsed(row, col),
      );
    }
  }
  private groupKey(level: number, row: number): string {
    const data = this.view?.getRowData(row) ?? {};
    return JSON.stringify(
      this.groups
        .slice(0, level + 1)
        .map((group, index) => data[`${group.field}__${index}`]),
    );
  }
  private updateGroupVisibility(): void {
    updateGroupVisibility.call(sheetState(this));
  }
  private updateHierarchyVisibility(): void {
    updateHierarchyVisibility.call(sheetState(this));
  }
  _hierarchyOutline(
    row: number,
    col: number,
  ): { offset: number; hasChildren: boolean; collapsed: boolean } | undefined {
    // An indexed lookup returns one column; the public getColumn signature is a union.
    const column = this.view?.getColumn(col - this.groupColumns().length) as
      Record<string, unknown> | undefined;
    const schemaOutline = this.view?.hierarchyOutlineColumn();
    // A lookup without an index returns the column array.
    const columns = this.view?.getColumn() as
      Record<string, unknown>[] | undefined;
    const hasViewOutline = columns?.some((item) => !!item.outlineColumn);
    const outlined =
      column?.outlineColumn ||
      (!hasViewOutline &&
        schemaOutline &&
        (column?.value ?? column?.name) === schemaOutline);
    if (
      !outlined ||
      !this.view?.hasHierarchy() ||
      row < 0 ||
      row >= this.view.visibleLength()
    )
      return undefined;
    const levels = this.hierarchyLevels;
    const level = levels[row] ?? 0;
    const item = this.view.hierarchyRow(row);
    return {
      offset: 10 + level * 8,
      hasChildren: (levels[row + 1] ?? -1) > level,
      collapsed: !!item && this.collapsedHierarchy.has(item),
    };
  }
  _toggleHierarchyOutline(row: number): void {
    const item = this.view?.hierarchyRow(row);
    if (!item) return;
    if (this.collapsedHierarchy.has(item)) this.collapsedHierarchy.delete(item);
    else this.collapsedHierarchy.add(item);
    this.updateHierarchyVisibility();
    this._invalidate();
  }
  /** Inserisce un nuovo genitore sopra la riga della vista in base zero, rendendolo genitore dell'elemento selezionato. Richiede una vista gerarchica associata. */
  addHierarchyItemAbove(row: number, data: Record<string, unknown>): void {
    this.editHierarchy('addAbove', row, data);
  }
  /** Inserisce un elemento fratello dopo la riga della vista in base zero. */
  addHierarchyItemAfter(row: number, data: Record<string, unknown>): void {
    this.editHierarchy('addAfter', row, data);
  }
  /** Inserisce un elemento fratello prima della riga della vista in base zero. */
  addHierarchyItemBefore(row: number, data: Record<string, unknown>): void {
    this.editHierarchy('addBefore', row, data);
  }
  /** Inserisce un figlio sotto la riga della vista in base zero. */
  addHierarchyItemBelow(row: number, data: Record<string, unknown>): void {
    this.editHierarchy('addBelow', row, data);
  }
  /** Sposta una riga della vista al livello gerarchico superiore; operazione ignorata senza una colonna outline. */
  promoteHierarchyLevel(row: number): void {
    this.editHierarchy('promote', row);
  }
  /** Sposta una riga della vista al livello gerarchico inferiore, con i discendenti per default; operazione ignorata senza una colonna outline. */
  demoteHierarchyLevel(row: number, withChildren = true): void {
    this.editHierarchy('demote', row, undefined, withChildren);
  }
  /** Sposta l'elemento gerarchico alla riga della vista in base zero verso l'alto tra i suoi fratelli. */
  moveUp(row: number): void {
    this.editHierarchy('up', row);
  }
  /** Sposta l'elemento gerarchico alla riga della vista in base zero verso il basso tra i suoi fratelli. */
  moveDown(row: number): void {
    this.editHierarchy('down', row);
  }
  private editHierarchy(
    operation: string,
    row: number,
    data?: Record<string, unknown>,
    withChildren = true,
  ): void {
    editHierarchy.call(sheetState(this), operation, row, data, withChildren);
  }
  private _hasOutlineColumn(): boolean {
    return _hasOutlineColumn.call(sheetState(this));
  }
  /** Nasconde i discendenti della gerarchia mantenendo visibili le righe radice. */
  collapseAllHierarchyLevels(): void {
    this.expandHierarchyLevel(0);
  }
  /** Azzera lo stato di chiusura della gerarchia e aggiorna la visibilità delle righe. */
  expandAllHierarchyLevels(): void {
    this.collapsedHierarchy.clear();
    this.updateHierarchyVisibility();
    this._invalidate();
  }
  /** Espande fino a una profondità gerarchica in base zero, chiudendo gli elementi a quella profondità e oltre. */
  expandHierarchyLevel(level: number): void {
    expandHierarchyLevel.call(sheetState(this), level);
  }
  /** Legge un campo della vista alle coordinate del viewport in base zero; le colonne dei gruppi precedono i campi dati e le etichette di gruppo ripetute restituiscono undefined. */
  override getValue(
    row: number,
    col: number,
    area = 3,
    valueType = 0,
  ): unknown {
    if (area === 1 && this.freeHeader && row < this.freeHeader.getRowCount()) {
      return this.freeHeader.getValue(row, col);
    }
    if (!this.view) return super.getValue(row, col, area, valueType);
    const groupColumns = this.groupColumns();
    const groupColumn = groupColumns[col];
    if (groupColumn && (area === 1 || area === 3)) {
      if (area === 1) return groupColumn.caption;
      if (
        row >= this.view.visibleLength() ||
        this.isGroupAncestorCollapsed(groupColumn.level, row)
      )
        return undefined;
      if (
        row > 0 &&
        this.groupKey(groupColumn.level, row) ===
          this.groupKey(groupColumn.level, row - 1)
      )
        return undefined;
      return this.view.getRowData(row)[groupColumn.field];
    }
    // The indexed form returns one column, possibly absent.
    const column = this.view.getColumn(col - groupColumns.length) as
      Record<string, unknown> | undefined;
    if (area === 1) return column?.caption ?? column?.value ?? column?.name;
    if (area === 2) return row === this.view.visibleLength() ? '*' : '';
    if (area !== 3) return super.getValue(row, col, area, valueType);
    const field = column?.value ?? column?.name;
    if (this.isGroupAncestorCollapsed(this.groups.length, row))
      return undefined;
    return typeof field === 'string'
      ? this.view.getRowData(row)[field]
      : undefined;
  }
  /** Risolve lo stile del foglio con le personalizzazioni del tema della tabella, dei gruppi, della gerarchia e dei template con nome. */
  override getActualStyle(
    row: number,
    col: number,
    area = 3,
    sheetStyleOnly = false,
  ): Style {
    if (area === 1 && this.freeHeader && row < this.freeHeader.getRowCount()) {
      return this.freeHeader.getActualStyle(row, col, 3, sheetStyleOnly);
    }
    const style = super.getActualStyle(row, col, area, sheetStyleOnly);
    if (area === 1 && this.tableTheme !== TableThemes.light2) {
      const header = this.tableTheme._style(
        'headerRowStyle',
        this._themePalette(),
      );
      if (header) Object.assign(style, header);
    }
    if (area === 3) {
      const explicit = [
        this.getDefaultStyle(area),
        this.getStyle(-1, col, area),
        this.getStyle(row, -1, area),
        this.getStyle(row, col, area),
      ];
      if (
        !explicit.some((item) => item && Object.keys(item).includes('vAlign'))
      )
        style.vAlign = 1;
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
        if (row % 2 === 0 && row <= (this.view?.visibleLength() ?? 0))
          style.backColor = '#dce7f0';
      } else {
        const whole = this.tableTheme?._style(
          'wholeTableStyle',
          this._themePalette(),
        );
        const stripe =
          row % 2 === 0 && row <= (this.view?.visibleLength() ?? 0)
            ? this.tableTheme?._style(
                'firstRowStripStyle',
                this._themePalette(),
              )
            : undefined;
        if (whole) Object.assign(style, whole);
        if (stripe) Object.assign(style, stripe);
      }
      // An indexed lookup returns one column; the public getColumn signature is a union.
      const column = this.view?.getColumn(col - this.groupColumns().length) as
        Record<string, unknown> | undefined;
      const field = column?.value ?? column?.name;
      if (typeof field === 'string')
        Object.assign(style, this.templateStyles.get(field));
    }
    return style;
  }
  /** Converte il valore associato in una stringa (vuota per null o undefined), invece di applicare il formatter del foglio. */
  override getText(row: number, col: number, area = 3): string {
    const value = this.getValue(row, col, area);
    return value == null ? '' : String(value);
  }
  /** Aggiorna un campo associato scrivibile con la conversione dello schema; scrivere nella riga finale inserisce un record. Le scritture fuori dal viewport vengono delegate a Worksheet. */
  override setValue(
    row: number,
    col: number,
    value: unknown,
    area = 3,
    ignoreRecalc = false,
  ): void {
    if (!this.view || area !== 3)
      return super.setValue(row, col, value, area, ignoreRecalc);
    // The indexed form returns one column, possibly absent.
    const column = this.view.getColumn(col - this.groupColumns().length) as
      Record<string, unknown> | undefined;
    const field = column?.value ?? column?.name;
    if (typeof field === 'string' && !column?.readonly) {
      if (row === this.view.visibleLength())
        this.view.insertItem(this.view.length(), {});
      this.view.updateItem(row, {
        [field]: convertSchemaValue(value, column ?? {}),
      });
      this.refreshView();
    }
  }
  /** Imposta l'altezza predefinita delle righe in pixel per l'area del foglio indicata (viewport per default). */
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
    const rows = this.getRowCount() - 1,
      columns = this.getColumnCount();
    return rows > 0 && columns > 0 ? new Range(0, 0, rows, columns) : null;
  }
  /** Aggiunge un record in coda alla vista associata, salva l'inserimento tracciato più recente se presente e aggiorna la scheda. */
  async addRow(data: Record<string, unknown>): Promise<void> {
    this.view?.insertItem(this.view.length(), data);
    const inserted = this.view
      ?.getChanges()
      .reverse()
      .find((change) => change.type === 'insert');
    if (inserted && inserted.index >= 0) this.view?.saveItem(inserted.index);
    this.refreshView();
  }
  /** Rimuove l'elemento alla riga della vista in base zero e aggiorna la scheda. */
  async removeRow(row: number): Promise<void> {
    this.view?.removeItem(row);
    this.refreshView();
  }
  /** Salva l'elemento tracciato alla riga della vista in base zero, poi aggiorna il foglio. */
  async saveRow(row: number): Promise<void> {
    this.view?.saveItem(row);
    this.refreshView();
  }
  /** Ripristina l'elemento tracciato alla riga della vista in base zero, poi aggiorna il foglio. */
  resetRow(row: number): void {
    this.view?.resetItem(row);
    this.refreshView();
  }
  /** Verifica se almeno uno dei bit di stato forniti corrisponde a una riga della vista; sono supportati solo active, selected, dirty, inserted e updated. */
  hasRowState(type: number, row: number): boolean {
    if (!this.view) return false;
    const inserted = this.view.isInserted(row),
      updated = this.view.isUpdated(row);
    return (
      ((type & 16) !== 0 && this.getActiveRowIndex() === row) ||
      ((type & 32) !== 0 &&
        this.getSelections().some(
          (range) =>
            range.row === -1 ||
            (row >= range.row && row < range.row + range.rowCount),
        )) ||
      ((type & 64) !== 0 && (inserted || updated)) ||
      ((type & 128) !== 0 && inserted) ||
      ((type & 256) !== 0 && updated)
    );
  }
  /** Restituisce l'elenco delle modifiche della vista, o un array vuoto se non è associata una vista. */
  getChanges(): ReturnType<View['getChanges']> {
    return this.view?.getChanges() ?? [];
  }
  /** Invia le modifiche in sospeso della vista tramite la sua sorgente dati e aggiorna la scheda al completamento. */
  async submitChanges(): Promise<void> {
    await this.view?.submitChanges();
    this.refreshView();
  }
  /** Delega l'annullamento alla vista e aggiorna; l'annullamento è implementato solo per il suo percorso batch remoto. */
  async cancelChanges(): Promise<void> {
    await this.view?.cancelChanges();
    this.refreshView();
  }
  /** Legge o sostituisce l'array effettivo delle azioni di riga; un array vuoto rimuove tutte le azioni. Le icone con comandi li invocano tramite il registro del workbook, non tramite un esecutore di azioni integrato. */
  rowActionOptions(options?: RowAction[]): RowAction[] {
    if (options) {
      this.actions = options;
      this._invalidate();
    }
    return this.actions;
  }
  _rowAction(
    row: number,
    index: number,
  ): { icon: string | number; size: number; command?: string } | undefined {
    const action = this.actions[index];
    if (!action || row < 0 || row >= (this.view?.visibleLength() ?? 0))
      return undefined;
    // The composed built-in entry is internal state artwork, not a drawable icon slot.
    if (action.name === COMPOSED_ROW_ACTION.name && !action.iconSelector)
      return undefined;
    const selected =
      action.iconSelector?.(this.view?.getRowData(row), row, { sheet: this }) ??
      0;
    if (selected === false) return undefined;
    const icon = action.icons?.[typeof selected === 'number' ? selected : 0];
    if (icon === undefined) return undefined;
    const size =
      typeof action.iconSize === 'number'
        ? action.iconSize
        : (action.iconSize?.width ?? 16);
    return { icon, size, command: action.command };
  }
  _executeRowAction(row: number, index: number): boolean {
    const action = this._rowAction(row, index);
    if (!action?.command) return false;
    // Worksheet exposes only WorkbookHost; the attached workbook supplies the command manager.
    const workbook = this.getParent() as Workbook | undefined;
    return (
      workbook
        ?.commandManager()
        .execute({ cmd: action.command, sheetName: this.name(), row }) ?? false
    );
  }
  /** Sostituisce il tema della tabella usato per gli stili di intestazione e corpo e invalida il rendering. */
  applyTableTheme(theme: TableTheme): void {
    if (theme) {
      this.tableTheme = theme;
      this._invalidate();
    }
  }
  getTableTheme(): TableTheme {
    return this.tableTheme;
  }
  /** Legge o imposta i descrittori di ordinamento per campi; un comparatore stringa risolve una funzione personalizzata del workbook. Una lista vuota azzera l'ordinamento. Restituisce copie superficiali. */
  sort(sorts?: SortInfo[]): SortInfo[] {
    return sort.call(sheetState(this), sorts);
  }
  removeSort(): void {
    this.sort([]);
  }
  // TASK 97 TS-1: restore a serialized sort spec WITHOUT reordering the rows.
  // The trial does exactly this when a hierarchy view with an active filter is
  // reloaded from JSON: sort() reads the spec back, rowFilter serializes it,
  // but the display order is the natural hierarchy order (probe hier-probe3 I/J/M).
  _restoreSortSpec(sorts: SortInfo[]): void {
    this.sorts = sorts.map((sort) => ({ ...sort }));
  }
  /** Legge copie superficiali dei descrittori di raggruppamento, o sostituisce il raggruppamento e azzera i gruppi chiusi. In scrittura restituisce undefined nonostante la firma da getter. */
  groupBy(
    groups?: { field: string; [key: string]: unknown }[],
  ): { field: string; [key: string]: unknown }[] {
    if (groups) {
      this.groups = groups.map((group) => ({ ...group }));
      this.collapsedGroups.clear();
      this.view?.groupBy(this.groups);
      this.refreshView();
      for (const listener of this.viewListeners) listener();
      return setModeResult;
    }
    return this.groups.map((group) => ({ ...group }));
  }
  /** Azzera i gruppi e il loro stato di chiusura sia nel foglio sia nella vista associata. */
  removeGroupBy(): void {
    this.groups = [];
    this.collapsedGroups.clear();
    this.view?.removeGroupBy();
    this.refreshView();
    for (const listener of this.viewListeners) listener();
  }
  /** Espande o chiude tutti i gruppi del campo di raggruppamento indicato per nome; ignora i campi sconosciuti. */
  expandGroup(field: string, expand: boolean): void {
    expandGroup.call(sheetState(this), field, expand);
  }
  /** Espande o chiude un gruppo identificato dal livello di raggruppamento e dalla riga della vista in base zero; ignora gli input fuori intervallo. */
  expandGroupItem(level: number, index: number, expand: boolean): void {
    expandGroupItem.call(sheetState(this), level, index, expand);
  }
  /** Legge o imposta la posizione dei pulsanti di espansione dei gruppi. Le posizioni nell'intestazione di riga ne regolano la larghezza; in scrittura restituisce undefined. */
  groupOutlinePosition(value?: number): number {
    if (value !== undefined) {
      this.outlinePosition = value;
      this.updateGroupHeaderWidth();
      this._invalidate();
      return setModeResult;
    }
    return this.outlinePosition;
  }
  /** Legge o inverte la visibilità delle colonne dati (le colonne dei gruppi restano visibili); in scrittura restituisce undefined. */
  detailColumnsVisible(value?: boolean): boolean {
    if (value !== undefined) {
      this.detailsVisible = value;
      this.refreshView();
      return setModeResult;
    }
    return this.detailsVisible;
  }
  /** Inverte il fissaggio agli indici della vista in base zero, aggiorna le righe bloccate e ne restituisce il numero; con viste gerarchiche non ha effetto e restituisce undefined. */
  togglePinnedRows(indexes: number[]): number | undefined {
    // TASK 97 TS-1: hierarchy views make pinned rows inert in the trial; mirror
    // the no-op (undefined return, no frozen-rows change) — probe hier-probe2 F.
    const count = this.view?.togglePinnedRows(indexes);
    if (count === undefined) return undefined;
    this.frozenRowCount(count);
    this.refreshView();
    return count;
  }
  /** Inverte il fissaggio agli indici del viewport in base zero, tenendo conto delle colonne dei gruppi, e restituisce il nuovo numero di colonne bloccate. */
  togglePinnedColumns(indexes: number[]): number {
    const count =
      this.view?.togglePinnedColumns(
        indexes.map((index) => index - this.groupColumns().length),
      ) ?? 0;
    this.frozenColumnCount(count);
    this.refreshView();
    return count;
  }
  /** Legge l'array dei filtri attivi o sostituisce i filtri per campo (valori, condizioni o percorsi gerarchici); se manca il tipo per valori o percorsi, usa value. Passa [] per azzerarli. */
  filter(filters?: FilterInfo[]): FilterInfo[] {
    return filter.call(sheetState(this), filters);
  }
  removeFilter(): void {
    this.filter([]);
  }
}

/** TableSheet eredita le opzioni del foglio; le opzioni serializzate specifiche della tabella sono un record di default, non un'API completa del layout corrente. */
Object.defineProperty(TableSheet.prototype, 'options', {
  value: undefined,
  writable: true,
  configurable: true,
});
Object.defineProperty(TableSheet.prototype, 'currentTheme', {
  value: Worksheet.prototype.currentTheme,
  writable: true,
  configurable: true,
});
/**
 * The trial's TableSheet printInfo ignores print-area range assignment (probe
 * .probe/api-sweep-item3b.json: rowStart(3)/rowEnd(12)/columnStart(1)/columnEnd(2)
 * echo -1 and pagination keeps the full bound range), while the worksheet variant
 * persists them as the Print_Area defined name. Our TableSheet mirrors the trial.
 */
// The wrapper forwards both printInfo overloads through one implementation signature.
const worksheetPrintInfo = Worksheet.prototype.printInfo as (
  this: TableSheet,
  value?: unknown,
) => unknown;
function tableSheetPrintInfo(this: TableSheet, value?: unknown): unknown {
  const info = worksheetPrintInfo.call(this, value);
  if (info && typeof info === 'object') {
    // The wrapper detects the PrintInfo shape and stores its own marker and method overrides.
    const printSettings = info as Record<string, unknown>;
    if (
      typeof printSettings.fitPagesWide === 'function' &&
      !printSettings.__tableSheetPrintArea
    ) {
      printSettings.__tableSheetPrintArea = true;
      for (const key of ['rowStart', 'rowEnd', 'columnStart', 'columnEnd'])
        printSettings[key] = (arg?: unknown) => (arg === undefined ? -1 : info);
    }
  }
  return info;
}
Object.defineProperty(TableSheet.prototype, 'printInfo', {
  value: tableSheetPrintInfo,
  writable: true,
  configurable: true,
});

// The trial declares its whole public surface on `TableSheet` itself: the class
// owns its overrides, `ownMembers` re-declares the Worksheet-inherited members
// as own descriptors (TASK 105, same pattern as the slicer/chart anchors).
ownMembers(
  TableSheet,
  'options',
  'addHierarchyItemAbove',
  'addHierarchyItemAfter',
  'addHierarchyItemBefore',
  'addHierarchyItemBelow',
  'addRow',
  'applyFreeHeaderArea',
  'applyNamedCellTemplate',
  'applyTableTheme',
  'cancelChanges',
  'collapseAllHierarchyLevels',
  'currentTheme',
  'demoteHierarchyLevel',
  'detailColumnsVisible',
  'expandAllHierarchyLevels',
  'expandGroup',
  'expandGroupItem',
  'expandHierarchyLevel',
  'filter',
  'getChanges',
  'getDataView',
  'getTableTheme',
  'groupBy',
  'groupOutlinePosition',
  'hasRowState',
  'moveDown',
  'moveUp',
  'printInfo',
  'promoteHierarchyLevel',
  'removeFilter',
  'removeGroupBy',
  'removeRow',
  'removeSort',
  'resetRow',
  'rowActionOptions',
  'saveRow',
  'setDataView',
  'setDefaultRowHeight',
  'sort',
  'submitChanges',
  'togglePinnedColumns',
  'togglePinnedRows',
);

export {
  isDefaultRowActionOptions,
  tableViewStyleRules,
  tableSheetDefaultOptions,
} from './sheet-defaults.ts';
export { matchesPlainCondition } from './filter-condition.ts';
