import type { DataManager } from '../data/index.ts';
import { CellRange } from '../range.ts';
import { Worksheet } from '../worksheet.ts';
import { notImplemented, ownMembers } from '../not-implemented.ts';
import { TemplateSheet, type TemplateCell } from './template.ts';
import { ReportChanges, type Field, type RecordRef } from './changes.ts';
import type { SerializationOptions } from '../sheet-common.ts';
import { Workbook } from '../workbook.ts';
import { CellBindingSource, getPath, setPath } from '../features/binding.ts';
import { Events } from '../events.ts';
import { Style } from '../primitives.ts';

import { reportState, type Mode } from './report-state.ts';
import { renderPage } from './report-render-page.ts';
import { contextParents } from './report-context.ts';
import { resizeBlocks } from './report-resize-blocks.ts';
import { resolveRecord } from './report-resolve-record.ts';
import { shiftOrigins } from './report-shift-origins.ts';
import { submitRecords } from './report-submit.ts';
import { toggleCollapseState, applyCollapse } from './report-collapse.ts';
import { reportCells } from './report-cells.ts';
import { createWorksheet } from './report-worksheet.ts';

/** `GC.Spread.Report.IReportOptions`, exposed on the sheet options of the trial. */
interface ReportOptions { printAllPages?: boolean; showHiddenRowCol?: boolean; dirtyStyle?: Style;
  hiddenRowColStyle?: Style; joinType?: 'Left' | 'Right'; renderMode?: Mode }

/**
 * A worksheet generated from a reusable template and optional data tables.
 * Use the template for layout and bindings, then refresh to materialize the report.
 * @remarks Expansion, pagination, serialization and data entry are partial; arbitrary
 * layout settings, contexts and remote submission are not fully implemented.
 * @example
 * const report = new GC.Spread.Report.ReportSheet('Summary');
 * report.getTemplate().setValue(0, 0, 'Sales');
 * report.refresh();
 */
export class ReportSheet extends Worksheet {
  /** Marks the sheet for the renderer (same pattern as `_isTableSheet`/`_isGanttSheet`). */
  readonly _isReportSheet = true;
  private template = new TemplateSheet('Template');
  private changes = new ReportChanges(this, () => this.template.getDataEntrySetting(),
    (row, fields, forDelete) => this.resolveRecord(row, fields, forDelete));
  private mode: Mode = 'Preview';
  private params: Record<string, unknown> = {};
  private page = 0;
  private printIndexes: number[] = [];
  private height = 1;
  private width = 1;
  private pages = 1;
  private generatedSpans: [number, number][] = [];
  private sourceCells = new Map<string, TemplateCell>();
  private cellOrigins = new Map<string, [number, number][]>();
  private collapsed = new Set<string>();
  private collapseButtons = new Map<string, boolean>();
  private chartPreviews = new Map<string, boolean>();
  private contextExtents = new Map<string, number>();
  private columnExtents = new Map<string, number>();
  private phantomOrigins = new Map<string, { value: unknown; rowCount: number; colCount: number }[]>();
  private collapseHiddenRows = new Map<number, boolean>();
  private collapseHiddenColumns = new Map<number, boolean>();
  private collapseModes = new Map<string, 'toggle' | 'descendant' | 'initial'>();
  private parameterWorkbook?: Workbook;
  constructor(name: string, private data?: DataManager) {
    super(name);
    this.template.name(name);
    // The trial keeps the report options on the sheet. Ours adds them to the sheet options, so
    // `report.options.printAllPages` and friends behave the same way (see docs/STATUS.md).
    Object.assign(this.options, { printAllPages: true, showHiddenRowCol: false,
      joinType: 'Left', renderMode: this.mode,
      dirtyStyle: new Style({ decoration: { cornerFold: { size: 6, position: 1, color: '#FF3D00' } } }),
      hiddenRowColStyle: new Style() });
  }
  private reportOptions(): ReportOptions {
    // Report-only fields extend the same live sheet options object, not its base type.
    return this.options as typeof this.options & ReportOptions;
  }
  /** Writes a preview cell and tracks its original value for data entry; covered span cells are ignored. Indices are zero-based. */
  updateCellValue(row: number, col: number, value: unknown): void {
    // A write onto a cell covered by a generated group span (not its anchor) is ignored, like
    // the trial: the value stays put and no change is recorded (TASK 48 `entry-blank-insert`).
    const span = this.getSpan(row, col);
    if (span && (span.row !== row || span.col !== col)) return;
    this.changes.update(row, col, value);
  }
  /** Inserts a pending record below a generated record cell; unsupported editing layouts throw NotImplemented. */
  addRecordAt(row: number, col: number): void {
    if (!this.sourceCells.has(`${row},${col}`)) return;
    this.checkRecordLayout(row, col);
    this.addRows(row + 1, 1);
    this.changes.insert(row + 1, col);
    this.shiftOrigins(row + 1, 1);
    this.resizeBlocks(row, 1);
    this.height++;
  }
  /** Removes the generated row and tracks the deletion; unsupported editing layouts throw NotImplemented. */
  deleteRecordAt(row: number, col: number): void {
    if (!this.sourceCells.has(`${row},${col}`)) return;
    this.checkRecordLayout(row, col);
    this.changes.remove(row, col, () => this.recordRows());
    this.deleteRows(row, 1);
    this.shiftOrigins(row, -1);
    this.resizeBlocks(row, -1);
    this.height = Math.max(1, this.height - 1);
  }
  /** Live data rows of the table the first bound field points at (delete claim resolution). */
  private recordRows(): Record<string, unknown>[] {
    // The template API exposes rules as object[]; each data-entry rule names its table.
    const rules = (this.template.getDataEntrySetting() ?? []) as { tableName: string }[];
    const table = rules.length ? this.data?.tables[rules[0]!.tableName] : undefined;
    if (!table) return [];
    return Array.from({ length: table.rowCount() }, (_, index) => table.get(index)!);
  }
  /** Template context edges of the current template, on both axes (used by collapse and record layout). */
  private contextParents(): Map<TemplateCell, Set<TemplateCell>> {
    return contextParents.call(reportState(this));
  }
  /** The template address a generated cell came from. */
  private templateOf(row: number, col: number): [number, number] | undefined {
    for (const [key, origins] of this.cellOrigins) if (origins.some(([r, c]) => r === row && c === col)) {
      // Keys are written internally in row,column form.
      const [r, c] = key.split(',').map(Number) as [number, number];
      return [r, c];
    }
    return undefined;
  }
  /**
   * After a record row was inserted or deleted, the blocks and merged group cells that contain
   * that row take part in the change: a group keeps spanning its records (TASK 48).
   */
  private resizeBlocks(row: number, delta: 1 | -1): void {
    resizeBlocks.call(reportState(this), row, delta);
  }
  private checkRecordLayout(row: number, col: number): void {
    const cell = this.sourceCells.get(`${row},${col}`);
    if (this.mode !== 'Preview' || !cell || cell.type === 'Summary' ||
      !cell.binding?.match(/^([^\[]+)\[([^\]]+)\]$/)) {
      notImplemented('GC.Spread.Report.ReportSheet record editing for this layout');
    }
  }
  /**
   * The data record a report row shows (TASK 48): every rule field is resolved to the cell of
   * that field in the same report row, falling back to the expanded cell whose block covers the
   * row (a group header or a merged span) or, for a field whose data column spills past the row,
   * to the nearest instance cell at or above it - like the trial binds records for write-back.
   * `dataIndex` is the index of the data record the row displays in the sheet's data order.
   */
  /**
   * The data record a report row shows (TASK 48 probes e1..e12/ed1..ed9): every rule field
   * resolves to the cell that carries that field's value on the row - the row's own instance
   * cell, or the group header whose span/block covers it (a blank pending row keeps its own
   * empty cell for a non-primary field but uses the covering header for a primary field).
   * `covering` carries the primary values resolved from above (the group block the record
   * writes into); `dataIndex` is the index of the data record the row displays in the sheet's
   * data order.
   */
  private resolveRecord(row: number, fields: Field[], forDelete: boolean):
  RecordRef | undefined {
    return resolveRecord.call(reportState(this), row, fields, forDelete);
  }
  /** Report rows that display a data record (generated cells of every bound vertical field). */
  boundDataRows(): number[] {
    const rows = new Set<number>();
    const seen = new Set<TemplateCell>();
    for (const [r, c, cell] of this.template.entries()) {
      if (!cell.binding || cell.type === 'Summary' || cell.spillDirection === 'Horizontal') continue;
      if (seen.has(cell)) continue;
      seen.add(cell);
      for (const [or] of this.cellOrigins.get(`${r},${c}`) ?? []) rows.add(or);
    }
    return [...rows];
  }
  private shiftOrigins(row: number, delta: 1 | -1): void {
    shiftOrigins.call(reportState(this), row, delta);
  }
  /** Restores the original tracked value of a generated cell and clears its update. */
  resetCellValue(row: number, col: number): void { this.changes.reset(row, col); }
  /** Collects pending data-entry changes by configured rule, resolving records by primary values. */
  getChanges(): ReturnType<ReportChanges['get']> { return this.changes.get(); }
  /** Reports whether the current rule-based change set contains records to write or delete. */
  isDirty(): boolean { return this.changes.isDirty(); }
  /** Applies changes to the data tables and clears tracking. Remote submission is partial; missing required tables throw NotImplemented. */
  submit(): void {
    submitRecords.call(reportState(this));
  }
  /** The group-block primary value a pending record writes into (covering resolution). */
  private resolveCovering(row: number, field: { dbColumnName: string; formula: string }): unknown {
    const ref = this.resolveRecord(row, [field], false);
    return ref?.covering.get(field.dbColumnName);
  }
  /** Returns the live template; refresh the report after changing its layout or bindings. */
  getTemplate(): TemplateSheet { return this.template; }
  /** The trial's ReportSheet answers `undefined` (not `null`) for a cell without a style. */
  override getStyle(row: number, col: number, area?: number): Style | null {
    // The inherited signature must stay Style | null even though report cells return undefined.
    return (super.getStyle(row, col, area) ?? undefined) as Style | null;
  }
  /** Looks up the template cell at zero-based template coordinates in Design, or the origin of a generated cell in preview. */
  getTemplateCell(row: number, col: number): TemplateCell | undefined {
    return this.mode === 'Design' ? this.template.getTemplateCell(row, col) : this.sourceCells.get(`${row},${col}`);
  }
  /** Reads or selects Design, Preview or PaginatedPreview. A valid mode assignment regenerates the first page; other values are ignored. */
  renderMode(): Mode;
  renderMode(value: Mode): Mode;
  renderMode(value?: Mode): Mode {
    // Trial probe: values outside `GC.Spread.Report.RenderMode` are ignored —
    // the mode (and `options.renderMode`) keep the last valid one.
    if (value === 'Design' || value === 'Preview' || value === 'PaginatedPreview') {
      this.mode = value;
      this.reportOptions().renderMode = value;
      this.refresh();
    }
    return this.mode;
  }
  /**
   * Print hook (TASK 48): the report pages the print pipeline should paginate. Defined only for
   * a paginated preview with `options.printAllPages`; `printPageIndexes` restricts the pages.
   */
  _printPageIndices(): number[] | undefined {
    if (this.mode !== 'PaginatedPreview' || !this.reportOptions().printAllPages || this.pages <= 1) return undefined;
    const wanted = this.printIndexes.length ? this.printIndexes : Array.from({ length: this.pages }, (_, index) => index);
    return wanted.filter(index => Number.isInteger(index) && index >= 0 && index < this.pages);
  }
  /** Promise form of renderMode; regeneration is performed synchronously. */
  async setRenderModeAsync(value: Mode): Promise<void> { this.renderMode(value); }
  /** Reads or replaces the live parameter dictionary used during filtering; refresh to regenerate with new parameters. */
  parameter(value?: Record<string, unknown>): Record<string, unknown> {
    if (value !== undefined) this.params = value;
    return this.params;
  }
  /** Replaces the parameter workbook in the host and initializes its bound sheet. Edit callbacks may replace newValue before write-back. */
  setParametersUI(host: HTMLElement | string, init: (sheet: Worksheet) => void,
    onChange: (sheet: ReportSheet, args: { tag: unknown; oldValue: unknown; newValue: unknown }) => void): void {
    this.parameterWorkbook?.destroy();
    const workbook = new Workbook(host);
    this.parameterWorkbook = workbook;
    const sheet = workbook.getActiveSheet();
    sheet.setDataSource(new CellBindingSource(structuredClone(this.params)));
    init(sheet);
    sheet.bind(Events.EditEnded, (_sender, event) => {
      // The event system exposes generic EventInfo; EditEnded supplies these coordinates.
      const { row, col, isCancel } = event as { row: number; col: number; isCancel?: boolean };
      if (isCancel) return;
      const path = sheet.getBindingPath(row, col);
      if (!path) return;
      const args = { tag: sheet.getTag(row, col), oldValue: getPath(this.params, path), newValue: sheet.getValue(row, col) };
      onChange(this, args);
      setPath(this.params, path, args.newValue);
      sheet.setValue(row, col, args.newValue);
    });
    sheet.bind(Events.ButtonClicked, (_sender, event) => {
      // ButtonClicked supplies the cell coordinates through generic EventInfo.
      const { row, col } = event as { row: number; col: number };
      onChange(this, { tag: sheet.getTag(row, col), oldValue: undefined, newValue: undefined });
    });
  }
  /** Reads or sets the zero-based page index; setting it renders the page only in PaginatedPreview. */
  currentPage(value?: number): number {
    if (value !== undefined) { this.page = value; if (this.mode === 'PaginatedPreview') this.renderPage(value); }
    return this.page;
  }
  getPageCount(): number { return this.pages; }
  getPagesCount(): number { return this.getPageCount(); }
  /** Tests whether a generated group cell is marked collapsed. Coordinates are zero-based. */
  getCollapseState(row: number, col: number): boolean { return this.collapsed.has(`${row},${col}`); }
  /** Internal: all Group-cell instances of the rendered layout (collapse command targets). */
  _groupInstances(): [number, number][] {
    // Keys are generated row,column pairs; map(Number) cannot infer tuple length.
    return [...this.sourceCells].filter(([, cell]) => cell.type === 'Group')
      .map(([key]) => key.split(',').map(Number) as [number, number]);
  }
  /** Internal: the cell hosts a data record (add/delete record targets). */
  _hasRecordCell(row: number, col: number): boolean { return this.sourceCells.has(`${row},${col}`); }
  /** Internal: coordinates of every generated cell (reset-cell-value sweep). */
  _recordCells(): [number, number][] {
    // Keys are generated row,column pairs; map(Number) cannot infer tuple length.
    return [...this.sourceCells.keys()].map((key) => key.split(',').map(Number) as [number, number]);
  }
  /** Internal: layout serialization + change bookkeeping for the record commands' undo. */
  _undoState(): { json: Record<string, unknown>; changes: unknown } {
    return { json: this.toJSON(), changes: this.changes._snapshot() };
  }
  /** Internal: rebuild the layout, then restore the change bookkeeping (`renderPage` clears it). */
  _restoreUndoState(state: { json: Record<string, unknown>; changes: unknown }): void {
    this.fromJSON(state.json);
    // Undo captures this exact snapshot in _undoState; the wrapper intentionally stores it as unknown.
    this.changes._restore(state.changes as Parameters<ReportChanges['_restore']>[0]);
  }
  /** Internal: per-cell collapse-button visibility (trial template setting, default on). */
  _collapseButtonVisible(row: number, col: number, value?: boolean): boolean {
    const key = `${row},${col}`;
    if (value !== undefined) {
      if (value) this.collapseButtons.delete(key);
      else this.collapseButtons.set(key, false);
    }
    return this.collapseButtons.get(key) !== false;
  }
  /** Internal: per-chart preview visibility (trial template setting, default off). */
  _chartPreviewVisible(row: number, col: number, value?: boolean): boolean {
    const key = `${row},${col}`;
    if (value !== undefined) this.chartPreviews.set(key, value);
    return this.chartPreviews.get(key) === true;
  }
  /** Toggles or explicitly sets a generated group’s collapse state. Non-group cells are ignored; recursive and horizontal layouts are partial. */
  toggleCollapseState(row: number, col: number, targetState?: 'Collapsed' | 'Expanded', recursive = false): void {
    toggleCollapseState.call(reportState(this), row, col, targetState, recursive);
  }
  /**
   * Re-apply the visibility of every collapsed instance. A collapsed group hides the rows its
   * block expanded; a group that its template collapsed through `initialExpansionState` also
   * hides the columns of a horizontal group up to the next instance of the same group, while
   * the last instance keeps its column, like the trial.
   */
  private applyCollapse(): void {
    applyCollapse.call(reportState(this));
  }
  /** Reads or sets zero-based print page indexes; an empty array selects all pages when printAllPages is enabled. */
  printPageIndexes(value?: number[]): number[] {
    if (value !== undefined) this.printIndexes = value;
    return this.printIndexes;
  }
  /** Copies each paginated preview page to a new worksheet, optionally appending it to the parent workbook. Restores the selected page; returns [] in other modes. */
  generatePageSheets(addToSpread: boolean, sheetNameGenerator?: (pageIndex: number) => string): Worksheet[] {
    if (this.mode !== 'PaginatedPreview') return [];
    const current = this.page;
    const count = this.pages;
    const sheets: Worksheet[] = [];
    try {
      for (let index = 0; index < count; index++) {
        this.renderPage(index);
        const sheet = this.toWorksheet();
        sheet.name(sheetNameGenerator?.(index) ?? `${this.name()}-${index + 1}`);
        sheets.push(sheet);
      }
    } finally {
      this.currentPage(current);
    }
    if (addToSpread) {
      // The concrete parent Workbook implements addSheet, outside the minimal WorkbookHost surface.
      const parent = this.getParent() as Workbook;
      if (parent) for (const sheet of sheets) parent.addSheet(parent.sheets.length, sheet);
    }
    return sheets;
  }
  /** Copies the current generated region into a static worksheet (values, styles, spans and axis sizes, not the live bindings). */
  toWorksheet(): Worksheet {
    return createWorksheet.call(this);
  }
  /** Without arguments, returns the template extent in Design or the generated report extent in preview. */
  override getRange(): CellRange;
  override getRange(row: number, col: number, rowCount?: number, colCount?: number, area?: number): CellRange;
  override getRange(address: string, area?: number): CellRange;
  override getRange(row?: number | string, col = 0, rowCount = 1, colCount = 1, area?: number): CellRange {
    if (row === undefined) return new CellRange(this, 0, 0,
      this.mode === 'Design' ? this.template.getRowCount() : this.height,
      this.mode === 'Design' ? this.template.getColumnCount() : this.width);
    return typeof row === 'string' ? super.getRange(row, col) : super.getRange(row, col, rowCount, colCount, area);
  }
  /** Finds generated instances of a zero-based template cell, optionally restricted by the current report cell’s context. Context resolution is partial. */
  getCells(row: number, col: number, currentRow?: number, currentCol?: number):
  { value: unknown; row: number; col: number; rowCount: number; colCount: number }[] {
    return reportCells.call(reportState(this), row, col, currentRow, currentCol);
  }
  private recordOrigin(row: number, col: number, r: number, c: number): void {
    const key = `${row},${col}`;
    const cells = this.cellOrigins.get(key) ?? [];
    cells.push([r, c]);
    this.cellOrigins.set(key, cells);
  }
  /** Serializes the template, name, mode, parameters and selected options, not the generated cell grid or pending changes. */
  override toJSON(options: SerializationOptions = {}): Record<string, unknown> {
    const report = this.reportOptions();
    return { template: this.template.toJSON(options), reportName: this.name(), name: this.name(), sheetType: 3,
      renderMode: this.mode, printAllPages: report.printAllPages ?? true, joinType: report.joinType ?? 'Left',
      parameter: this.params };
  }
  /** Restores template, name, mode and parameters, then regenerates the first page. Not all serialized report options are restored. */
  override fromJSON(value: object): void {
    // Report serialization accepts object publicly; read its report-specific fields without coercion.
    const json = value as { template?: object; name?: string; reportName?: string; renderMode?: Mode;
      parameter?: Record<string, unknown> };
    if (json.name ?? json.reportName) this.name(json.name ?? json.reportName!);
    if (json.template) this.template.fromJSON(json.template);
    this.mode = json.renderMode ?? 'Preview';
    this.params = json.parameter ?? {};
    this.refresh();
  }
  /** Replaces the template from JSON and regenerates the first page. */
  loadTemplate(value: object): void { this.template.fromJSON(value); this.refresh(); }
  /** Promise form of loadTemplate; the load and regeneration run synchronously. */
  async loadTemplateAsync(value: object): Promise<void> { this.loadTemplate(value); }
  /** Regenerates from the current template and data, returning to page zero and clearing pending edits. */
  regenerateReport(): void { this.refresh(); }
  /** Promise form of regenerateReport; no background rendering is scheduled. */
  async regenerateReportAsync(): Promise<void> { this.refresh(); }
  /** Promise form of refresh; the rebuild runs synchronously. */
  async refreshAsync(): Promise<void> { this.refresh(); }
  /** Rebuilds page zero, discarding pending changes and resetting collapse state. Unsupported layouts, filters or contexts can throw NotImplemented. */
  refresh(): void { this.page = 0; this.renderPage(0); }
  /**
   * Record range shown on one page of a report whose pagination data cell is a plain list
   * (TASK 48 trial probes `report-pgcheck2/4/5`, `city8perPage3`, `amount8plain`,
   * `listSummary8`): records are sliced sequentially, `page * perPage` records per page; a page
   * index past the last chunk repeats the last chunk.
   */
  private singleColumnPageRange(page: number, chunks: number, recordCount: number, perPage: number):
  [number, number] {
    const index = Math.min(page, chunks - 1);
    return [index * perPage, Math.min(recordCount, (index + 1) * perPage)];
  }
  private renderPage(page: number): void {
    renderPage.call(reportState(this), page);
  }
}

// The trial declares the full Worksheet surface on `ReportSheet` itself; the
// class owns its overrides, `ownMembers` re-declares the rest as inherited
// descriptors (TASK 105, same pattern as the slicer/chart anchors).
ownMembers(
  ReportSheet,
  'options', 'addRecordAt', 'bind', 'currentPage', 'deleteRecordAt', 'generatePageSheets', 'getActualStyle',
  'getCells', 'getChanges', 'getCollapseState', 'getColumnWidth', 'getPageCount', 'getPagesCount', 'getRange',
  'getRowHeight', 'getSpan', 'getStyle', 'getTemplate', 'getTemplateCell', 'getValue', 'isDirty', 'loadTemplate',
  'loadTemplateAsync', 'name', 'parameter', 'printInfo', 'printPageIndexes', 'refresh', 'refreshAsync',
  'regenerateReport', 'regenerateReportAsync', 'renderMode', 'repaint', 'resetCellValue', 'setParametersUI',
  'setRenderModeAsync', 'submit', 'toggleCollapseState', 'toWorksheet', 'unbind', 'updateCellValue',
);
