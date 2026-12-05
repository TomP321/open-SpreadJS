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
interface ReportOptions {
  printAllPages?: boolean;
  showHiddenRowCol?: boolean;
  dirtyStyle?: Style;
  hiddenRowColStyle?: Style;
  joinType?: 'Left' | 'Right';
  renderMode?: Mode;
}

/**
 * Un foglio generato da un template riutilizzabile e da tabelle dati opzionali.
 * Usa il template per layout e binding, poi chiama refresh per materializzare il report.
 * @remarks Parziale: espansione, paginazione, serializzazione e inserimento dati sono limitati; impostazioni
 * arbitrarie del layout, contesti e invio remoto non sono completamente implementati.
 * @example
 * const report = new GC.Spread.Report.ReportSheet('Summary');
 * report.getTemplate().setValue(0, 0, 'Sales');
 * report.refresh();
 */
export class ReportSheet extends Worksheet {
  /** Marks the sheet for the renderer (same pattern as `_isTableSheet`/`_isGanttSheet`). */
  readonly _isReportSheet = true;
  private template = new TemplateSheet('Template');
  private changes = new ReportChanges(
    this,
    () => this.template.getDataEntrySetting(),
    (row, fields, forDelete) => this.resolveRecord(row, fields, forDelete),
  );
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
  private phantomOrigins = new Map<
    string,
    { value: unknown; rowCount: number; colCount: number }[]
  >();
  private collapseHiddenRows = new Map<number, boolean>();
  private collapseHiddenColumns = new Map<number, boolean>();
  private collapseModes = new Map<
    string,
    'toggle' | 'descendant' | 'initial'
  >();
  private parameterWorkbook?: Workbook;
  constructor(
    name: string,
    private data?: DataManager,
  ) {
    super(name);
    this.template.name(name);
    // The trial keeps the report options on the sheet. Ours adds them to the sheet options, so
    // `report.options.printAllPages` and friends behave the same way (see docs/STATUS.md).
    Object.assign(this.options, {
      printAllPages: true,
      showHiddenRowCol: false,
      joinType: 'Left',
      renderMode: this.mode,
      dirtyStyle: new Style({
        decoration: { cornerFold: { size: 6, position: 1, color: '#FF3D00' } },
      }),
      hiddenRowColStyle: new Style(),
    });
  }
  private reportOptions(): ReportOptions {
    // Report-only fields extend the same live sheet options object, not its base type.
    return this.options as typeof this.options & ReportOptions;
  }
  /** Scrive una cella di anteprima e ne traccia il valore originale per l'inserimento dati; le celle coperte da un'unione sono ignorate. Gli indici partono da zero. */
  updateCellValue(row: number, col: number, value: unknown): void {
    // A write onto a cell covered by a generated group span (not its anchor) is ignored, like
    // the trial: the value stays put and no change is recorded (TASK 48 `entry-blank-insert`).
    const span = this.getSpan(row, col);
    if (span && (span.row !== row || span.col !== col)) return;
    this.changes.update(row, col, value);
  }
  /** Inserisce un record in attesa sotto una cella di record generata; i layout di modifica non supportati lanciano NotImplemented. */
  addRecordAt(row: number, col: number): void {
    if (!this.sourceCells.has(`${row},${col}`)) return;
    this.checkRecordLayout(row, col);
    this.addRows(row + 1, 1);
    this.changes.insert(row + 1, col);
    this.shiftOrigins(row + 1, 1);
    this.resizeBlocks(row, 1);
    this.height++;
  }
  /** Rimuove la riga generata e traccia l'eliminazione; i layout di modifica non supportati lanciano NotImplemented. */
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
    const rules = (this.template.getDataEntrySetting() ?? []) as {
      tableName: string;
    }[];
    const table = rules.length
      ? this.data?.tables[rules[0]!.tableName]
      : undefined;
    if (!table) return [];
    return Array.from({ length: table.rowCount() }, (_, index) =>
      table.get(index)!,
    );
  }
  /** Template context edges of the current template, on both axes (used by collapse and record layout). */
  private contextParents(): Map<TemplateCell, Set<TemplateCell>> {
    return contextParents.call(reportState(this));
  }
  /** The template address a generated cell came from. */
  private templateOf(row: number, col: number): [number, number] | undefined {
    for (const [key, origins] of this.cellOrigins)
      if (origins.some(([r, c]) => r === row && c === col)) {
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
    if (
      this.mode !== 'Preview' ||
      !cell ||
      cell.type === 'Summary' ||
      !cell.binding?.match(/^([^\[]+)\[([^\]]+)\]$/)
    ) {
      notImplemented(
        'GC.Spread.Report.ReportSheet record editing for this layout',
      );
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
  private resolveRecord(
    row: number,
    fields: Field[],
    forDelete: boolean,
  ): RecordRef | undefined {
    return resolveRecord.call(reportState(this), row, fields, forDelete);
  }
  /** Report rows that display a data record (generated cells of every bound vertical field). */
  boundDataRows(): number[] {
    const rows = new Set<number>();
    const seen = new Set<TemplateCell>();
    for (const [r, c, cell] of this.template.entries()) {
      if (
        !cell.binding ||
        cell.type === 'Summary' ||
        cell.spillDirection === 'Horizontal'
      )
        continue;
      if (seen.has(cell)) continue;
      seen.add(cell);
      for (const [or] of this.cellOrigins.get(`${r},${c}`) ?? []) rows.add(or);
    }
    return [...rows];
  }
  private shiftOrigins(row: number, delta: 1 | -1): void {
    shiftOrigins.call(reportState(this), row, delta);
  }
  /** Ripristina il valore originale tracciato di una cella generata e cancella il relativo aggiornamento. */
  resetCellValue(row: number, col: number): void {
    this.changes.reset(row, col);
  }
  /** Raccoglie le modifiche di inserimento dati in attesa secondo la regola configurata, individuando i record tramite i valori primari. */
  getChanges(): ReturnType<ReportChanges['get']> {
    return this.changes.get();
  }
  /** Indica se l'insieme corrente di modifiche basato sulle regole contiene record da scrivere o eliminare. */
  isDirty(): boolean {
    return this.changes.isDirty();
  }
  /** Applica le modifiche alle tabelle dati e azzera il tracciamento. L'invio remoto è parziale; la mancanza di tabelle necessarie causa NotImplemented. */
  submit(): void {
    submitRecords.call(reportState(this));
  }
  /** The group-block primary value a pending record writes into (covering resolution). */
  private resolveCovering(
    row: number,
    field: { dbColumnName: string; formula: string },
  ): unknown {
    const ref = this.resolveRecord(row, [field], false);
    return ref?.covering.get(field.dbColumnName);
  }
  /** Restituisce il template effettivo; aggiorna il report dopo aver modificato layout o binding. */
  getTemplate(): TemplateSheet {
    return this.template;
  }
  /** The trial's ReportSheet answers `undefined` (not `null`) for a cell without a style. */
  override getStyle(row: number, col: number, area?: number): Style | null {
    // The inherited signature must stay Style | null even though report cells return undefined.
    return (super.getStyle(row, col, area) ?? undefined) as Style | null;
  }
  /** Cerca la cella del template alle coordinate (a partire da zero) del template in Design, oppure l'origine di una cella generata in anteprima. */
  getTemplateCell(row: number, col: number): TemplateCell | undefined {
    return this.mode === 'Design'
      ? this.template.getTemplateCell(row, col)
      : this.sourceCells.get(`${row},${col}`);
  }
  /** Legge o seleziona Design, Preview o PaginatedPreview. L'assegnazione di una modalità valida rigenera la prima pagina; gli altri valori sono ignorati. */
  renderMode(): Mode;
  renderMode(value: Mode): Mode;
  renderMode(value?: Mode): Mode {
    // Trial probe: values outside `GC.Spread.Report.RenderMode` are ignored —
    // the mode (and `options.renderMode`) keep the last valid one.
    if (
      value === 'Design' ||
      value === 'Preview' ||
      value === 'PaginatedPreview'
    ) {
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
    if (
      this.mode !== 'PaginatedPreview' ||
      !this.reportOptions().printAllPages ||
      this.pages <= 1
    )
      return undefined;
    const wanted = this.printIndexes.length
      ? this.printIndexes
      : Array.from({ length: this.pages }, (_, index) => index);
    return wanted.filter(
      (index) => Number.isInteger(index) && index >= 0 && index < this.pages,
    );
  }
  /** Versione con Promise di renderMode; la rigenerazione è sincrona. */
  async setRenderModeAsync(value: Mode): Promise<void> {
    this.renderMode(value);
  }
  /** Legge o sostituisce il dizionario effettivo dei parametri usati durante il filtraggio; chiama refresh per rigenerare con i nuovi parametri. */
  parameter(value?: Record<string, unknown>): Record<string, unknown> {
    if (value !== undefined) this.params = value;
    return this.params;
  }
  /** Sostituisce il workbook dei parametri nel contenitore e inizializza il suo foglio associato. Le callback di modifica possono sostituire newValue prima della riscrittura. */
  setParametersUI(
    host: HTMLElement | string,
    init: (sheet: Worksheet) => void,
    onChange: (
      sheet: ReportSheet,
      args: { tag: unknown; oldValue: unknown; newValue: unknown },
    ) => void,
  ): void {
    this.parameterWorkbook?.destroy();
    const workbook = new Workbook(host);
    this.parameterWorkbook = workbook;
    const sheet = workbook.getActiveSheet();
    sheet.setDataSource(new CellBindingSource(structuredClone(this.params)));
    init(sheet);
    sheet.bind(Events.EditEnded, (_sender, event) => {
      // The event system exposes generic EventInfo; EditEnded supplies these coordinates.
      const { row, col, isCancel } = event as {
        row: number;
        col: number;
        isCancel?: boolean;
      };
      if (isCancel) return;
      const path = sheet.getBindingPath(row, col);
      if (!path) return;
      const args = {
        tag: sheet.getTag(row, col),
        oldValue: getPath(this.params, path),
        newValue: sheet.getValue(row, col),
      };
      onChange(this, args);
      setPath(this.params, path, args.newValue);
      sheet.setValue(row, col, args.newValue);
    });
    sheet.bind(Events.ButtonClicked, (_sender, event) => {
      // ButtonClicked supplies the cell coordinates through generic EventInfo.
      const { row, col } = event as { row: number; col: number };
      onChange(this, {
        tag: sheet.getTag(row, col),
        oldValue: undefined,
        newValue: undefined,
      });
    });
  }
  /** Legge o imposta l'indice di pagina a partire da zero; l'impostazione renderizza la pagina solo in PaginatedPreview. */
  currentPage(value?: number): number {
    if (value !== undefined) {
      this.page = value;
      if (this.mode === 'PaginatedPreview') this.renderPage(value);
    }
    return this.page;
  }
  getPageCount(): number {
    return this.pages;
  }
  getPagesCount(): number {
    return this.getPageCount();
  }
  /** Verifica se una cella di gruppo generata è contrassegnata come compressa. Le coordinate partono da zero. */
  getCollapseState(row: number, col: number): boolean {
    return this.collapsed.has(`${row},${col}`);
  }
  /** Internal: all Group-cell instances of the rendered layout (collapse command targets). */
  _groupInstances(): [number, number][] {
    // Keys are generated row,column pairs; map(Number) cannot infer tuple length.
    return [...this.sourceCells]
      .filter(([, cell]) => cell.type === 'Group')
      .map(([key]) => key.split(',').map(Number) as [number, number]);
  }
  /** Internal: the cell hosts a data record (add/delete record targets). */
  _hasRecordCell(row: number, col: number): boolean {
    return this.sourceCells.has(`${row},${col}`);
  }
  /** Internal: coordinates of every generated cell (reset-cell-value sweep). */
  _recordCells(): [number, number][] {
    // Keys are generated row,column pairs; map(Number) cannot infer tuple length.
    return [...this.sourceCells.keys()].map(
      (key) => key.split(',').map(Number) as [number, number],
    );
  }
  /** Internal: layout serialization + change bookkeeping for the record commands' undo. */
  _undoState(): { json: Record<string, unknown>; changes: unknown } {
    return { json: this.toJSON(), changes: this.changes._snapshot() };
  }
  /** Internal: rebuild the layout, then restore the change bookkeeping (`renderPage` clears it). */
  _restoreUndoState(state: {
    json: Record<string, unknown>;
    changes: unknown;
  }): void {
    this.fromJSON(state.json);
    // Undo captures this exact snapshot in _undoState; the wrapper intentionally stores it as unknown.
    this.changes._restore(
      state.changes as Parameters<ReportChanges['_restore']>[0],
    );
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
  /** Inverte o imposta esplicitamente lo stato di compressione di un gruppo generato. Le celle non di gruppo sono ignorate; i layout ricorsivi e orizzontali sono parziali. */
  toggleCollapseState(
    row: number,
    col: number,
    targetState?: 'Collapsed' | 'Expanded',
    recursive = false,
  ): void {
    toggleCollapseState.call(
      reportState(this),
      row,
      col,
      targetState,
      recursive,
    );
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
  /** Legge o imposta gli indici delle pagine di stampa a partire da zero; un array vuoto seleziona tutte le pagine se printAllPages è attivo. */
  printPageIndexes(value?: number[]): number[] {
    if (value !== undefined) this.printIndexes = value;
    return this.printIndexes;
  }
  /** Copia ogni pagina di anteprima paginata in un nuovo foglio, aggiungendolo opzionalmente al workbook padre. Ripristina la pagina selezionata; restituisce [] nelle altre modalità. */
  generatePageSheets(
    addToSpread: boolean,
    sheetNameGenerator?: (pageIndex: number) => string,
  ): Worksheet[] {
    if (this.mode !== 'PaginatedPreview') return [];
    const current = this.page;
    const count = this.pages;
    const sheets: Worksheet[] = [];
    try {
      for (let index = 0; index < count; index++) {
        this.renderPage(index);
        const sheet = this.toWorksheet();
        sheet.name(
          sheetNameGenerator?.(index) ?? `${this.name()}-${index + 1}`,
        );
        sheets.push(sheet);
      }
    } finally {
      this.currentPage(current);
    }
    if (addToSpread) {
      // The concrete parent Workbook implements addSheet, outside the minimal WorkbookHost surface.
      const parent = this.getParent() as Workbook;
      if (parent)
        for (const sheet of sheets)
          parent.addSheet(parent.sheets.length, sheet);
    }
    return sheets;
  }
  /** Copia la regione generata corrente in un foglio statico (valori, stili, unioni e dimensioni degli assi, non i binding attivi). */
  toWorksheet(): Worksheet {
    return createWorksheet.call(this);
  }
  /** Senza argomenti restituisce l'estensione del template in Design o quella del report generato in anteprima. */
  override getRange(): CellRange;
  override getRange(
    row: number,
    col: number,
    rowCount?: number,
    colCount?: number,
    area?: number,
  ): CellRange;
  override getRange(address: string, area?: number): CellRange;
  override getRange(
    row?: number | string,
    col = 0,
    rowCount = 1,
    colCount = 1,
    area?: number,
  ): CellRange {
    if (row === undefined)
      return new CellRange(
        this,
        0,
        0,
        this.mode === 'Design' ? this.template.getRowCount() : this.height,
        this.mode === 'Design' ? this.template.getColumnCount() : this.width,
      );
    return typeof row === 'string'
      ? super.getRange(row, col)
      : super.getRange(row, col, rowCount, colCount, area);
  }
  /** Trova le istanze generate di una cella del template con indici a partire da zero, eventualmente limitate dal contesto della cella corrente del report. La risoluzione del contesto è parziale. */
  getCells(
    row: number,
    col: number,
    currentRow?: number,
    currentCol?: number,
  ): {
    value: unknown;
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  }[] {
    return reportCells.call(
      reportState(this),
      row,
      col,
      currentRow,
      currentCol,
    );
  }
  private recordOrigin(row: number, col: number, r: number, c: number): void {
    const key = `${row},${col}`;
    const cells = this.cellOrigins.get(key) ?? [];
    cells.push([r, c]);
    this.cellOrigins.set(key, cells);
  }
  /** Serializza template, nome, modalità, parametri e alcune opzioni, non la griglia di celle generata o le modifiche in attesa. */
  override toJSON(options: SerializationOptions = {}): Record<string, unknown> {
    const report = this.reportOptions();
    return {
      template: this.template.toJSON(options),
      reportName: this.name(),
      name: this.name(),
      sheetType: 3,
      renderMode: this.mode,
      printAllPages: report.printAllPages ?? true,
      joinType: report.joinType ?? 'Left',
      parameter: this.params,
    };
  }
  /** Ripristina template, nome, modalità e parametri, poi rigenera la prima pagina. Non tutte le opzioni serializzate del report vengono ripristinate. */
  override fromJSON(value: object): void {
    // Report serialization accepts object publicly; read its report-specific fields without coercion.
    const json = value as {
      template?: object;
      name?: string;
      reportName?: string;
      renderMode?: Mode;
      parameter?: Record<string, unknown>;
    };
    if (json.name ?? json.reportName) this.name(json.name ?? json.reportName!);
    if (json.template) this.template.fromJSON(json.template);
    this.mode = json.renderMode ?? 'Preview';
    this.params = json.parameter ?? {};
    this.refresh();
  }
  /** Sostituisce il template da JSON e rigenera la prima pagina. */
  loadTemplate(value: object): void {
    this.template.fromJSON(value);
    this.refresh();
  }
  /** Versione con Promise di loadTemplate; il caricamento e la rigenerazione sono sincroni. */
  async loadTemplateAsync(value: object): Promise<void> {
    this.loadTemplate(value);
  }
  /** Rigenera dal template e dai dati correnti, tornando alla pagina zero e cancellando le modifiche in attesa. */
  regenerateReport(): void {
    this.refresh();
  }
  /** Versione con Promise di regenerateReport; non pianifica la renderizzazione in background. */
  async regenerateReportAsync(): Promise<void> {
    this.refresh();
  }
  /** Versione con Promise di refresh; la ricostruzione è sincrona. */
  async refreshAsync(): Promise<void> {
    this.refresh();
  }
  /** Ricostruisce la pagina zero, scartando le modifiche in attesa e azzerando lo stato di compressione. Layout, filtri o contesti non supportati possono lanciare NotImplemented. */
  refresh(): void {
    this.page = 0;
    this.renderPage(0);
  }
  /**
   * Record range shown on one page of a report whose pagination data cell is a plain list
   * (TASK 48 trial probes `report-pgcheck2/4/5`, `city8perPage3`, `amount8plain`,
   * `listSummary8`): records are sliced sequentially, `page * perPage` records per page; a page
   * index past the last chunk repeats the last chunk.
   */
  private singleColumnPageRange(
    page: number,
    chunks: number,
    recordCount: number,
    perPage: number,
  ): [number, number] {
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
  'options',
  'addRecordAt',
  'bind',
  'currentPage',
  'deleteRecordAt',
  'generatePageSheets',
  'getActualStyle',
  'getCells',
  'getChanges',
  'getCollapseState',
  'getColumnWidth',
  'getPageCount',
  'getPagesCount',
  'getRange',
  'getRowHeight',
  'getSpan',
  'getStyle',
  'getTemplate',
  'getTemplateCell',
  'getValue',
  'isDirty',
  'loadTemplate',
  'loadTemplateAsync',
  'name',
  'parameter',
  'printInfo',
  'printPageIndexes',
  'refresh',
  'refreshAsync',
  'regenerateReport',
  'regenerateReportAsync',
  'renderMode',
  'repaint',
  'resetCellValue',
  'setParametersUI',
  'setRenderModeAsync',
  'submit',
  'toggleCollapseState',
  'toWorksheet',
  'unbind',
  'updateCellValue',
);
