import { upgradeGanttSheet } from './json-upgrade.ts';
import {
  TableSheet,
  registerSheetTabJSONHook,
} from '../../tablesheet/index.ts';
import { View } from '../../data/index.ts';
import { Range, Style } from '../../primitives.ts';
import { instanceProperties, ownMembers } from '../../not-implemented.ts';
import { Project, type Task } from '../project.ts';
import { GanttMapping } from '../mapping.ts';
import {
  GanttGridlines,
  type IGanttSheetOptions,
  type IProgressLine,
} from '../appearance.ts';
import { type GanttChartGeometry } from '../view/chart.ts';
import { type GanttColumn, type GanttRenderer } from './types.ts';
import {
  runBindGanttView,
  runImportFromView,
  runImportValue,
} from './bind-view.ts';
import { runRebuildGrid, runApplyGridStyles } from './grid-styles.ts';
import {
  runFormatField,
  runFormatFieldRaw,
  runApplyTaskEdit,
} from './grid-values.ts';
import { runPaintChart } from './paint-chart.ts';
import { runPaintAddNewStar, runPaintAddNewButtons } from './paint-new-row.ts';
import {
  runGanttChartHit,
  runGanttCursorFor,
  runGanttTipLines,
} from './chart-hit.ts';
import { runApplyGanttDrag } from './chart-drag.ts';
import { runGanttSectionJSON } from './json-write.ts';
import { runApplyGanttSection } from './json-read.ts';
export { DEFAULT_GANTT_COLUMNS } from './types.ts';
export type { GanttColumn, GanttRenderer } from './types.ts';
/**
 * Foglio Gantt: una TableSheet con la griglia a sinistra gestita da un {@link Project} e
 * l'area del grafico a destra disegnata su canvas. Il progetto è l'unica fonte dei dati: le righe della griglia
 * corrispondono alle attività (in ordine di riga), le modifiche passano dai setter del progetto e avviano il ricalcolo.
 * @remarks Senza una vista dati collegata il modello del progetto è utilizzabile, ma la griglia è vuota.
 * Un nuovo binding o modifiche alla vista sostituiscono le attività importate; le modifiche alla griglia aggiornano il progetto, non i record sorgente.
 */
export class GanttSheet extends TableSheet {
  readonly _isGanttSheet = true;
  private projectValue: Project;
  private boundView?: View;
  private viewUnsubscribe?: () => void;
  private ganttOptions: IGanttSheetOptions = {};
  private columnsValue: GanttColumn[] = [];
  readonly gridlines = new GanttGridlines();
  /** `undefined` while no progress line is defined, matching the trial. */
  declare progressLine: IProgressLine | undefined;

  get project(): Project {
    return this.projectValue;
  }
  /** The project's mapping, exposed as the sheet-level `mapping`. */
  get mapping(): GanttMapping {
    return this.projectValue.mapping;
  }

  constructor(name = 'GanttSheet1', dataView?: View) {
    super(name);
    this.defaults.rowHeight = 30;
    this.defaults.colHeaderRowHeight = 40;
    this.projectValue = new Project(name);
    // Timescale changes (zoom, tiers) must repaint the chart part.
    this.projectValue.timescale._onChange = () => this._invalidate();
    // Trial parity (probe .probe/t54/probe-t54-gantt-grid.json): a GanttSheet with NO bound data
    // view carries no task grid at all — `getRowCount()/getColumnCount()` are 0, every `getValue`
    // is empty and the sheet paints nothing beyond its chrome; the task grid exists only for a
    // bound view. The project model APIs keep working on the unbound sheet.
    if (dataView) this.bindGanttView(dataView);
    else this.rebuildGrid();
  }

  /** Repaint when painting resumes: the project may have changed while painting was suspended. */
  override resumePaint(): void {
    super.resumePaint();
    this.rebuildGrid();
  }

  /**
   * Binds a data view to the sheet and builds the scheduling project through the mapping. Every
   * bound row becomes a task; columns whose names match task fields are imported with
   * {@link GanttMapping} conversions. The options select the extra gantt column, new-row policy,
   * tab colour and the default scheduling mode for imported tasks.
   */
  bindGanttView(dataView: View, options?: IGanttSheetOptions): void {
    runBindGanttView.call(this, dataView, options);
  }

  /** Replaces the project's tasks with the current contents of the bound view. */
  private importFromView(dataView: View, defaultMode: 'Auto' | 'Manual'): void {
    runImportFromView.call(this, dataView, defaultMode);
  }

  /** Converts one raw bound value to the value type the task setter expects. */
  private importValue(field: string, raw: unknown): unknown {
    return runImportValue.call(this, field, raw);
  }

  /** True when the extra gantt column should appear next to the task grid. */
  enableGanttColumn(): boolean {
    return this.ganttOptions.enableGanttColumn ?? true;
  }
  /** Whether the grid allows adding a trailing empty row. */
  allowAddNew(): boolean {
    return this.ganttOptions.allowAddNew ?? true;
  }

  /** The task grid columns currently driving the sheet. */
  _columns(): GanttColumn[] {
    return this.columnsValue;
  }
  /** Sets the grid columns and resizes the sheet to the project + chart layout. */
  _setColumns(columns: GanttColumn[]): void {
    this.columnsValue = columns;
    for (const [index, column] of columns.entries())
      this.setColumnWidth(index, column.width);
    this.rebuildGrid();
  }

  /** Resizes the sheet rows to match the project's task rows (an unbound sheet keeps no grid). */
  rebuildGrid(): void {
    runRebuildGrid.call(this);
  }

  /** Row count the physical grid was last resized to (kept in sync lazily in `_rowLayout`). */
  private gridRows = -1;

  /**
   * The project is the source of truth for row count and every scheduling or task-edit API may
   * change it without notifying the sheet, so the row geometry is refreshed lazily: whenever the
   * grid asks for the viewport row layout, a diverged project row count rebuilds the grid first.
   */
  override _rowLayout(area = 3): ReturnType<TableSheet['_rowLayout']> {
    const base = () => super._rowLayout(area);
    // During construction (field initialisers and the base constructor) the project may not exist yet.
    if (!this.projectValue || this.gridRows === undefined) return base();
    if (
      (area === undefined || area === 3 || area === -1) &&
      this.boundView &&
      this.gridRows !== this.projectValue.count
    ) {
      this.rebuildGrid();
      return this._rowLayout(area);
    }
    return base();
  }

  /**
   * Trial grid styles: black text everywhere (unlike the blue TableSheet theme), the project
   * row (row 0) bold, nested names indented, and plain dropdown arrows in the date columns —
   * they squeeze the date text so it overflows as `##########`, exactly like the trial.
   */
  override getActualStyle(
    row: number,
    col: number,
    area = 3,
    sheetStyleOnly = false,
  ): Style {
    const style = super.getActualStyle(row, col, area, sheetStyleOnly);
    if (area === 1 || area === 3) style.foreColor = '#000000';
    if (area === 3 && this.columnsValue.length === this.getColumnCount(3)) {
      const field = this.columnsValue[col]?.field;
      if (field === 'start' || field === 'finish') {
        // Trial button geometry: triangle centred 10.5px left of the column edge (glyph centre =
        // right edge - width + 2.5 + 8 with our layout, so width 21 lands it there).
        style.cellButtons = [{ position: 1, imageType: 5, width: 21 }];
      }
    }
    return style;
  }

  /**
   * The trial grid bolds the project row (row 0) at 16px and every summary row at 11pt
   * (measured ink: "GanttSheet1" 84px = bold 16px, "Build" 34px = bold 11pt); names are never
   * indented. Summary rows paint their text 4px above the plain middle line (see `_ganttTextNudge`).
   */
  private _applyGridStyles(): void {
    runApplyGridStyles.call(this);
  }

  /** The task shown on a grid row (row order, so it respects `sort`). */
  private _taskAt(row: number): Task | undefined {
    return this.projectValue.getTaskByRow(row);
  }

  override getRowCount(area = 3): number {
    if (area === 3 || area === -1)
      return this.boundView ? this.projectValue.count : 0;
    return super.getRowCount(area);
  }
  override getColumnCount(area = 3): number {
    return area === 3 || area === -1
      ? this.columnsValue.length
      : super.getColumnCount(area);
  }

  /** Legge le coordinate della griglia con indici a partire da 0; date e durate delle attività sono restituite come stringhe da visualizzare. */
  override getValue(
    row: number,
    col: number,
    area = 3,
    valueType = 0,
  ): unknown {
    if (area === 1) return this.columnsValue[col]?.caption;
    // The trial leaves the row headers empty; the task numbers live in the NO. column.
    if (area === 2) return '';
    if (area !== 3) return super.getValue(row, col, area, valueType);
    const task = this._taskAt(row);
    const column = this.columnsValue[col];
    if (!task || !column) return undefined;
    return this._formatField(task, column.field);
  }

  override getText(row: number, col: number, area = 3): string {
    const value = this.getValue(row, col, area);
    return value == null ? '' : String(value);
  }

  /** Formats a task field the way the trial grid shows it (dates, durations, numbers, predecessors). */
  private _formatField(task: Task, field: string): unknown {
    return runFormatField.call(this, task, field);
  }

  /** The unpainted task value: dates stay real Dates so the canvas paints (and hashes) them. */
  private _formatFieldRaw(task: Task, field: string): unknown {
    return runFormatFieldRaw(task, field);
  }

  /**
   * The value the canvas paints: the trial's date cells hold real Dates (their text comes from a
   * formatter, and a too-narrow cell overflows as `##########`), so the date columns paint Dates
   * while {@link getValue} keeps returning the formatted strings the public grid API shows.
   */
  _renderValue(row: number, col: number): unknown {
    const task = this._taskAt(row);
    const column = this.columnsValue[col];
    if (!task || !column) return undefined;
    return this._formatFieldRaw(task, column.field);
  }

  /**
   * Per-row vertical text nudge (CSS px) the shared cell painter adds to the Gantt middle
   * baseline. The trial paints summary-row text 4px above the middle line of the row
   * (measured: "Build" baseline at rowTop+15 vs rowTop+19 for plain rows); all other rows 0.
   */
  _ganttTextNudge(row: number): number {
    if (row === 0) return 0;
    const task = this.projectValue.getTaskByRow(row);
    return task && task.isSummary ? -4 : 0;
  }

  /** Grid edits (name/duration/start/finish/predecessors) write through the task setters and reschedule. */
  override setValue(
    row: number,
    col: number,
    value: unknown,
    area = 3,
    ignoreRecalc = false,
  ): void {
    if (area !== 3) {
      super.setValue(row, col, value, area, ignoreRecalc);
      return;
    }
    const task = this._taskAt(row);
    const column = this.columnsValue[col];
    if (!task || !column) return;
    this.applyTaskEdit(task, column.field, value);
    this._invalidate();
  }

  /** Writes one edited grid value into the matching task field, converting through the mapping. */
  applyTaskEdit(task: Task, field: string, value: unknown): void {
    runApplyTaskEdit.call(this, task, field, value);
  }

  /** Attività nella riga attiva; può essere undefined a runtime se la riga non contiene attività. */
  getActiveTask(): Task {
    return this.projectValue.getTaskByRow(this.getActiveRowIndex());
  }

  /** Attività nella riga visualizzata con indice a partire da 0, o undefined a runtime per una riga mancante o vuota. */
  getTaskByRow(rowIndex: number): Task {
    return this.projectValue.getTaskByRow(rowIndex);
  }

  /** Selection ranges in the grid area. */
  override getSelections(): Range[] {
    return super.getSelections();
  }

  // ---------------------------------------------------------------------------
  // Canvas view (chart part right of the splitter, plus the grid extensions the
  // regular cell painter cannot produce: the add-new row and the row-header star).
  // ---------------------------------------------------------------------------

  /** Grid + task rows below the header, including the trial's trailing add-new row. */
  private _visualRowCount(): number {
    return this.projectValue.count + (this.allowAddNew() ? 1 : 0);
  }

  /** Paints the splitter, the add-new row band and the whole Gantt chart part. */
  _paintChart(renderer: GanttRenderer, ctx: CanvasRenderingContext2D): void {
    runPaintChart.call(this, renderer, ctx);
  }

  /**
   * The trial's small dark star in the row header of the add-new row, drawn as our own 5-point path.
   */
  /**
   * The add-new row's row-header marker: the trial paints a grey asterisk with an up arm, a
   * horizontal pair and two 45-degree legs (measured ink 14-24 x 199-210, 64 px), ~11px across.
   */
  private _paintAddNewStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    zoom: number,
  ): void {
    runPaintAddNewStar(ctx, cx, cy, zoom);
  }

  /**
   * Dropdown arrows the trial paints in the Start/Finish cells of the add-new row: plain small
   * grey triangles ~10px left of the column edge (measured), matching the cell-button glyph.
   */
  private _paintAddNewButtons(
    ctx: CanvasRenderingContext2D,
    headerWidth: number,
    centerY: number,
    zoom: number,
  ): void {
    runPaintAddNewButtons.call(this, ctx, headerWidth, centerY, zoom);
  }

  // ---------------------------------------------------------------------------
  // Chart-part pointer interaction (trial-observed):
  //  - Manual task bar, any point: drag moves the task whole days (floor of the pixel delta).
  //  - Automatic task bar body: drag creates a Finish-to-Start link onto the task dropped on.
  //  - Automatic bar right edge (+/- a few px): drag resizes the duration; the new finish is the
  //    day column under the pointer at 23:00, which the scheduler lands on the work end.
  //  - The progress boundary (±2px): hover shows the progress tooltip; dragging sets the
  //    0..1 fraction of the bar the pointer covers.
  //  Summary and project bars, and the header band, are inert.
  // ---------------------------------------------------------------------------

  /** The chart geometry as the last paint drew it (hit-testing mirrors the drawn pixels). */
  _chartLayout?: {
    geometry: GanttChartGeometry;
    rowsTop: number;
    rowHeight: number;
    scrollY: number;
  };
  /** Live link-creation preview while a body drag runs. */
  _chartPreview?: { task: Task; x: number; y: number };

  /** The chart task under a canvas point, with the interaction zone it sits in. */
  _ganttChartHit(
    x: number,
    y: number,
  ):
    | { task: Task; row: number; zone: 'move' | 'link' | 'resize' | 'progress' }
    | undefined {
    return runGanttChartHit.call(this, x, y);
  }

  /** The CSS cursor the chart shows for a hit zone (the trial uses bitmap cursors; the
   * equivalents below carry the same meaning). */
  _ganttCursorFor(zone: 'move' | 'link' | 'resize' | 'progress'): string {
    return runGanttCursorFor(zone);
  }

  /** The hover/drag tooltip lines for a chart hit, as the trial words them. */
  _ganttTipLines(
    hit: { task: Task; zone: 'move' | 'link' | 'resize' | 'progress' },
    pointerX: number,
    pointerY: number,
    dragging = false,
  ): string[] {
    return runGanttTipLines.call(this, hit, pointerX, pointerY, dragging);
  }

  /** Applies a finished chart drag through the project (every value change goes via the model). */
  _applyGanttDrag(
    hit: { task: Task; zone: 'move' | 'link' | 'resize' | 'progress' },
    fromX: number,
    toX: number,
    toY: number,
  ): void {
    runApplyGanttDrag.call(this, hit, fromX, toX, toY);
  }

  // ---------------------------------------------------------------------------
  // Sheet JSON (trial shape): the tab JSON carries a top-level `gantt` section
  // `{ project: { calendarSettings, timescale, layout, defaultMode, taskStyleRules,
  // startDate, currentDate, statusDate, taskView, calendar }, gridlines,
  // taskbarColumn, options }`. The tasks themselves live in the bound data view
  // (`addition.dataView`), which the workbook restores before the gantt section
  // is applied; dates use the trial's `{ oaDate: "/OADate(n)/" }` form and the
  // zoom travels as `pixelPerDay` (= zoomFactor × 32).
  // ---------------------------------------------------------------------------

  /** `gantt` section read by fromJSON, applied once the data view is (re)bound. */
  private _pendingGanttSection: Record<string, unknown> | undefined;
  /** The trial's `gantt.taskbarColumn.width` for the default task grid. */
  private _taskbarColumnWidth = 452;

  /** Conserva l'aspetto e le date del progetto; la serializzazione del calendario mantiene solo il nome, non gli intervalli lavorativi personalizzati. */
  override toJSON(
    options?: Parameters<TableSheet['toJSON']>[0],
  ): ReturnType<TableSheet['toJSON']> {
    const result = super.toJSON(options);
    result.gantt = this._ganttSectionJSON();
    return result;
  }

  /** Runs after the shared sheet JSON was applied (`TableSheet.fromJSON` calls it). */
  _afterTabJSON(settings: object): void {
    // The tab hook supplies generic settings; Gantt metadata is an optional nested record.
    const section =
      (settings as { gantt?: Record<string, unknown> }).gantt ??
      this._pendingGanttSection;
    this._pendingGanttSection = undefined;
    if (section && !this.boundView) this._applyGanttSection(section);
    else if (section) this._pendingGanttSection = section;
    this.rebuildGrid();
  }

  /** Trial: binding the tab's data view rebinds the GanttSheet itself. */
  override setDataView(view: View): void {
    this.bindGanttView(view);
    const pending = this._pendingGanttSection;
    this._pendingGanttSection = undefined;
    if (pending) this._applyGanttSection(pending);
    else this.rebuildGrid();
  }

  /** The workbook serialises `addition.dataView` through this getter. */
  override getDataView(): View {
    return this.boundView ?? super.getDataView();
  }

  private _ganttSectionJSON(): Record<string, unknown> {
    return runGanttSectionJSON.call(this);
  }

  private _applyGanttSection(section: Record<string, unknown>): void {
    runApplyGanttSection.call(this, section);
  }

  /**
   * @internal `Workbook.fromJSON` constructs every tab JSON as a plain `TableSheet`; the gantt
   * module's registered tab hook upgrades an instance whose JSON carries a `gantt` section here,
   * reproducing the field initialisers the constructor would have run.
   */
  static _upgradeToGanttSheet(
    sheet: TableSheet,
    section: Record<string, unknown>,
  ): void {
    upgradeGanttSheet(sheet, section, GanttSheet.prototype);
  }
}
// TASK 102: `progressLine` is a declared data property; the standard lazy prototype accessor
// keeps the member descriptor real, and setting it stores the value on the instance.
instanceProperties(GanttSheet, 'progressLine', 'gridlines');
// TASK 102: the official contract declares paint suspension on `GanttSheet` as well; install
// them as own members of the class prototype so the declared surface is real on `GanttSheet`.
ownMembers(GanttSheet, 'resumePaint', 'suspendPaint');

registerSheetTabJSONHook((sheet, settings) => {
  // The generic tab JSON hook must preserve the Gantt section without extra runtime validation.
  const section = settings.gantt as Record<string, unknown> | undefined;
  if (section && !(sheet instanceof GanttSheet))
    GanttSheet._upgradeToGanttSheet(sheet, section);
});
