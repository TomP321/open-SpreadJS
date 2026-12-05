/**
 * The worksheet model: sparse cell/area storage, dimensions, styles, values,
 * formulas, selection, events, dirty tracking and serialization. Split out of
 * `model.ts` unchanged; `workbook.ts` owns the Workbook class. Method groups
 * with non-trivial bodies live in the `sheet-*.ts` helper modules, which take
 * the sheet as their first argument.
 */
import { CellBindingSource } from './features/binding.ts';
import { FloatingObjectCollection } from './features/floating-objects.ts';
import { ShapeCollection } from './features/shapes.ts';
import { ChartCollection } from './features/charts.ts';
import { DataChartManager } from './datacharts/manager.ts';
import { SlicerCollection } from './features/slicers/index.ts';
import { PivotTableManager } from './pivot/manager.ts';
import {
  Sparkline,
  SparklineGroup,
  SparklineSetting,
  getSparkline,
  setSparkline,
  removeSparkline,
  groupSparkline,
  ungroupSparkline,
} from './features/sparklines.ts';

import { WorkbookRenderer, type Rect } from './rendering.ts';
import { GC } from './generated/enums.ts';

import { AxisLayout, CellStore, DirtyGrid } from './structures.ts';
import { clone, NameInfo, Range, Style } from './primitives.ts';
import {
  autoMerge as autoMergeImpl,
  type AutoMergeInfo,
} from './auto-merge.ts';
import { fillAuto as fillAutoImpl } from './fill-auto.ts';
import { CellRange } from './range.ts';
import { applyNamedCellTemplateAddress } from './named-cell-templates.ts';
import type { CellsInfo, FormulaInfo } from './calc/engine-introspect.ts';
import { SearchCondition, SearchResult, searchSheet } from './search.ts';
import { EventHub, type EventHandler, type EventInfo } from './events.ts';
import { GeneralFormatter } from './formatter.ts';
import { CommentManager } from './comments.ts';
import { ThreadedCommentManager } from './threaded-comments.ts';
import { TableManager } from './features/tables.ts';
import { DataRangeManager } from './features/data-ranges.ts';
import { OutlineColumn } from './features/outline-column.ts';
import { ConditionalFormats } from './features/conditional-formatting.ts';
import { CellStateManager } from './features/cell-state.ts';
import { DefaultDataValidator } from './features/data-validation.ts';
import { Outline } from './features/outlines.ts';
import { defaultCellType } from './features/cell-types.ts';
import { RowFilterBase } from './features/filters.ts';
import { usedRange } from './features/used-range.ts';
import { getCsv as getCsvImpl, setCsv as setCsvImpl } from './csv.ts';
import {
  editorStatus as editorStatusImpl,
  getDeletedRows,
  getDirtyRows,
  getDataColumnName as getDataColumnNameImpl,
  getDataItem as getDataItemImpl,
  getInsertRows,
  getSortState as getSortStateImpl,
  hitTest as hitTestImpl,
  isEditing as isEditingImpl,
  isSelected as isSelectedImpl,
  nextSheetToken,
  reset as resetSheet,
  setEditorStatus as setEditorStatusImpl,
  RowIndexList,
  type HitTestInformation,
  type SortState,
} from './sheet-state.ts';

import { PrintInfo } from './print.ts';

import { Theme, type ThemeValue } from './themes.ts';
import type { ICalcEngine } from './calc.ts';
import { type JsonRecord } from './serialization.ts';
import worksheetDefaults from './worksheet-defaults.json';
import {
  type AreaData,
  type CellData,
  type DirtyCell,
  type SerializationOptions,
  type WorksheetOptions,
  Batching,
  coordinate,
} from './sheet-common.ts';
import { worksheetToJSON } from './sheet-serialization.ts';
import {
  _arrayFormula,
  _attach,
  _autoExpandTables,
  area as areaImpl,
  _defaultSheetSettings,
  _defaultsProxy,
  _fastValue,
  _flushPaint,
  _getFormula,
  _getValue,
  _invalidatingProxy,
  _isEditableCell,
  _isFreshHyperlink,
  _isSelectableCell,
  _onInvalidate,
  _resumeWorkbookCalc,
  _setCalculatedValue,
  _setCalcEngine,
  _setValue,
  _setFormulaText,
  _tag,
  _translateFormula,
  _usedRange,
  _viewCellStore,
  a1Cell,
  addCustomFunction,
  addCustomName,
  addNamedStyle,
  axisChanged,
  axisInfo,
  bindColumns,
  cell,
  changed,
  clearCustomFunctions,
  clearCustomNames,
  clearPendingChanges,
  ensure,
  flushCalc,
  markDirty,
  prune,
  getArray,
  getCell,
  getCustomFunction,
  getCustomName,
  getDependents,
  getDirtyCells,
  getFormulaInformation,
  getHyperlink,
  getNamedStyle,
  getNamedStyles,
  getPrecedents,
  getRange,
  getSpan,
  getSpans,
  getText,
  hasPassword,
  hasPendingChanges,
  invalidateLayout,
  isDirty,
  isDirtySuspended,
  isPaintSuspended,
  loadBinding,
  name,
  getParent,
  protect,
  queueCalc,
  recalcAll,
  removeCustomFunction,
  removeCustomName,
  resumeCalcService,
  resumePaint,
  removeNamedStyle,
  repaint,
  rowFilter,
  setArray,
  setArrayFormula,
  setDataSource,
  setFormula,
  setHyperlink,
  setText,
  resumeDirty,
  suspendCalcService,
  suspendDirty,
  suspendPaint,
  unprotect,
} from './sheet-cells.ts';
import {
  _setDataValidator,
  _setStyleProperty,
  _setValidatorRecord,
  _tableStyleAt,
  _themeFontRaw,
  fillStyleRecord,
  getActualStyle,
  getAltText,
  getBindingPath,
  getCellType,
  getCellStyleRecord,
  getDataValidator,
  getDefaultStyle,
  getDefaultValue,
  getFormatter,
  getStyle,
  getStyleName as getStyleNameImpl,
  getTag,
  isValid,
  materializeEditStyle,
  setAltText,
  setCellStyleRecord,
  setCellType,
  setDefaultStyle,
  setDefaultValue,
  setFormatter,
  setStyleName,
  setTag,
} from './sheet-styles.ts';
import { getActiveCalcLanguagePackage } from './calc/language-packages.ts';
import { localizeFormulaText } from './calc/parser.ts';
import {
  addSpan,
  autoFitColumn,
  autoFitRow,
  axisMetadata,
  frozenColumnCount,
  frozenRowCount,
  frozenTrailingColumnCount,
  frozenTrailingRowCount,
  getCellRect,
  measureContext,
  removeSpan,
  setAxisMetadata,
  setDimension,
  _columnCount,
  _outlineGutters,
  _rowCount,
  _setColumnVisible,
  _setRowVisible,
} from './sheet-layout.ts';
import {
  _backgroundImageJSON,
  _clearPrintAreaName,
  _manualPageBreaks,
  _pageBreakIndices,
  _setPrintAreaRange,
  _setZoomFactor,
  _themeFonts,
  _themePalette,
  _themeValue,
  backgroundImage,
  currentTheme,
  getBackgroundImageInfo,
  getColumnPageBreak,
  getRowPageBreak,
  isPrintLineVisible,
  printInfo,
  setColumnPageBreak,
  setRowPageBreak,
  showColumnOutline,
  showRowOutline,
  tabColor,
  visible,
  zoom,
} from './sheet-print.ts';
import {
  _clipboardMode,
  _clipboardSource,
  _setUserSelections,
  addSelection,
  clearSelection,
  getActiveColumnIndex,
  getActiveRowIndex,
  getSelections,
  moveUserActiveCell,
  setActiveCell,
  setSelection,
  updateSelections,
} from './sheet-selection.ts';
import {
  clearRange,
  resizeAxis,
  shiftAxis,
  shiftAxisBand,
  snapshotRanges,
  transferRange,
} from './sheet-shifts.ts';
import { instanceProperties } from './not-implemented.ts';
import type { WorkbookHost } from './worksheet/workbook-host.ts';
import {
  setWorksheetStyle,
  setWorksheetStyleRecord,
} from './worksheet/style-assignment.ts';
import {
  openDefaultNodes,
  notifyTablesChanged,
  loadWorksheetJSON,
} from './worksheet/lifecycle.ts';
import { startWorksheetEdit, endWorksheetEdit } from './worksheet/editing.ts';
import { sortWorksheetRange } from './worksheet/sorting.ts';

const { SheetArea, ValueType, EditorStatus } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export type { WorkbookHost } from './worksheet/workbook-host.ts';

/**
 * Modello sparso del foglio di lavoro, con contenuti delle celle, dimensioni, stili e manager del foglio.
 * Gli indici delle celle partono da zero e si riferiscono al viewport, salvo area del foglio esplicita.
 * Collega il foglio a un Workbook per il calcolo e la visualizzazione della griglia nel contenitore.
 * @example
 * const sheet = new GC.Spread.Sheets.Worksheet('Sales');
 * sheet.setValue(0, 0, 125);
 * sheet.getCell(0, 0).formatter('0.00');
 */
export class Worksheet {
  readonly floatingObjects = new FloatingObjectCollection(this);
  readonly pictures = new FloatingObjectCollection(this, '1');
  readonly shapes = new ShapeCollection(this);
  readonly charts = new ChartCollection(this);
  readonly dataCharts = new DataChartManager(this);
  /** The slicer collection (`worksheet.slicers`): table slicers filter the bound table. */
  readonly slicers = new SlicerCollection(this);
  /** The pivot table manager (`worksheet.pivotTables`), see `GC.Spread.Pivot`. */
  readonly pivotTables: PivotTableManager = new PivotTableManager(this);
  sparklineCells = new Map<string, Sparkline>();
  /** Cerca il grafico classico per la sua chiave di memorizzazione con indici da zero, oppure restituisce null. */
  getSparkline(row: number, col: number): Sparkline | null {
    return getSparkline(this, row, col);
  }
  /** Sostituisce il grafico classico alla destinazione con indici da zero, usando un Range o un riferimento A1 come origine. Gli intervalli di date forniti come stringhe sono ignorati e la spaziatura basata sulle date non è implementata. */
  setSparkline(
    row: number,
    col: number,
    dataRange: Range | string,
    orientation: number,
    type: number,
    setting = new SparklineSetting(),
    dateRange?: Range | string,
    dateOrientation?: number,
  ): Sparkline {
    return setSparkline(
      this,
      row,
      col,
      dataRange,
      orientation,
      type,
      setting,
      dateRange,
      dateOrientation,
    );
  }
  /** Rimuove il grafico alle coordinate da zero sia dal foglio sia dal gruppo. */
  removeSparkline(row: number, col: number): void {
    removeSparkline(this, row, col);
  }
  /** Riunisce un elenco non vuoto in un gruppo, usando il tipo del primo grafico e una copia delle sue impostazioni. */
  groupSparkline(sparklines: Sparkline[]): SparklineGroup {
    return groupSparkline(this, sparklines);
  }
  /** Assegna a ogni membro un proprio gruppo con copie indipendenti delle impostazioni condivise. */
  ungroupSparkline(group: SparklineGroup): void {
    ungroupSparkline(this, group);
  }

  autoGenerateColumns = true;
  readonly options: WorksheetOptions;
  readonly defaults: {
    rowHeight: number;
    colWidth: number;
    colHeaderRowHeight: number;
    rowHeaderColWidth: number;
  };
  readonly comments = new CommentManager(this);
  readonly threadedComments = new ThreadedCommentManager(this);
  /** Request a repaint (used by sheet-scoped managers). */
  _invalidate(): void {
    this.batch.invalidate();
  }
  readonly tables = new TableManager(this);
  /** Data ranges (`dataRanges.add/all/clear/get/remove` + provider value layer). */
  readonly dataRanges = new DataRangeManager(this);
  /** Hot-path flag mirroring `dataRanges` activity (read by the value read/write path). */
  _dataRangesActive = false;
  /** Outline column (`outlineColumn.options/getCheckStatus/setCheckStatus/getCollapsed/setCollapsed/refresh`). */
  readonly outlineColumn = new OutlineColumn(this);
  readonly conditionalFormats = new ConditionalFormats(this);
  readonly cellStates = new CellStateManager(this);
  readonly rowOutlines = new Outline();
  readonly columnOutlines = new Outline();
  validationRecords: { ranges: Range[]; validator: DefaultDataValidator }[] =
    [];
  /**
   * TASK 134 (battery 2 `setRowCountShrink.st`): `setRowCount`/`setColumnCount` shrink the axis
   * without relocating CF rules, validators or custom names; the shift helper reads this flag.
   */
  _resizeShifting = false;
  /** TASK 46: worksheet.autoMerge registrations (serialized as autoMergeRangeInfos). */
  _autoMerges: AutoMergeInfo[] = [];
  rowFilterValue: RowFilterBase | null = null;
  /** Workbook-scoped OOXML colours, supplied by the optional IO package. */
  _ioThemeColors?: Record<string, string>;
  sheetName: string;
  parent?: WorkbookHost;
  /** @internal Collaboration batch-recording guard, toggled by `Workbook.collaboration.startBatchOp/endBatchOp`. */
  _collabRecord = false;
  areas = new Map<number, AreaData>();
  events = new EventHub(this);
  batch = new Batching(
    () => this.parent?.isPaintSuspended() ?? false,
    (layout) => {
      if (layout) this.parent?.invalidateLayout();
      else this.parent?.repaint();
    },
  );
  rows = new AxisLayout(200, 20);
  cols = new AxisLayout(20, 62);
  headerRows = new AxisLayout(1, 20);
  headerCols = new AxisLayout(1, 40);
  dimensions = {
    rowHeight: 20,
    colWidth: 62,
    colHeaderRowHeight: 20,
    rowHeaderColWidth: 40,
  };
  selections = [new Range(0, 0, 1, 1)];
  activeRow = 0;
  activeCol = 0;
  policy = 2;
  unit = 0;
  source: Record<string, unknown>[] | null = null;
  /** TASK 132 (trial `t132-q3`): a non-array source an object binding accepted. */
  objectSource?: object;
  cellSource?: CellBindingSource;
  hasBoundValues = false;
  _enableBindings(): void {
    this.hasBoundValues = true;
  }
  _hasBindingValues(): boolean {
    return this.hasBoundValues;
  }
  boundColumns = new Map<
    number,
    import('./sheet-cells.ts').SheetColumnBinding
  >();
  /** Pending-batch snapshots of bound rows (`getDirtyRows().originalItem`, TASK 132). */
  boundOriginals = new Map<number, Record<string, unknown>>();
  /** Records removed by `deleteRows` since the last `clearPendingChanges` (`getDeletedRows().originalItem`). */
  deletedItems = new Map<number, unknown>();
  /** Rows added since the last `clearPendingChanges` (`getInsertRows`). */
  readonly insertedRows = new RowIndexList();
  /** Rows removed since the last `clearPendingChanges` (`getDeletedRows`). */
  readonly deletedRows = new RowIndexList();
  /** `undefined` on a fresh sheet, `null` after `reset`, the last sort otherwise. */
  sortStateValue: SortState | null | undefined;
  editorStatusValue = EditorStatus.ready;
  settings: JsonRecord = _defaultSheetSettings();
  namedStyles = new Map<string, Style>();
  names = new Map<string, NameInfo>();
  dirty = new DirtyGrid();
  dirtyDepth = 0;
  /** TASK 134 battery 6: recalculated cells collected during a calc flush, announced as
   *  grouped `RangeChanged` events (`_emitCalcRangeChanges`). */
  _calcRangeChanges?: { row: number; col: number }[];
  /** TASK 138 (battery `n-ctrl-page-down`, Windows): the trial materializes the area default
   *  styles into the sheet JSON as `defaultDataNode` only once the sheet has been OPENED — the
   *  active sheet (construction, activation, a rendered layout, or a source record) serializes
   *  the three records, a never-opened added sheet serializes none, and its first Ctrl+PageDown
   *  makes them appear. Latched by activation/render/deserialization/serialization.
   *  TASK 143 (battery `n-ctrl-page-down`, Mac and Windows re-run): opening the sheet also lifts
   *  a `fromJSON` data-block suppression (`omitDefaultNode`, TASK 139 `g4.fromJSON_api`) — on the
   *  trial the built-in default records reappear once the replaced sheet has been opened. */
  _openDefaultNodes(): void {
    openDefaultNodes(this);
  }
  _defaultNodeRealized = false;
  /** TASK 134: cheap gate for the array-range structural guard (`_intersectsArray`). */
  _hasArrayFormulas = false;
  /** TASK 134 (`batt6.setDataSource`): deferral window for `WorksheetDataChanged` events. */
  _wdcDefer = 0;
  _wdcDeferred?: {
    type: string | undefined;
    extra?: Record<string, unknown>;
  }[];
  /** Trial-compatible internal identifiers: `__ID__` is the sheet's token, `_id` its monotonic number. */
  private readonly _sheetIdentity = nextSheetToken();
  readonly __ID__: string = this._sheetIdentity.token;
  readonly _id: number = this._sheetIdentity.id;
  calcEngine?: ICalcEngine;
  calcQueue = new Map<
    string,
    {
      row: number;
      col: number;
      formula?: string | null;
      value?: unknown;
      kind: 'formula' | 'value';
      /** AST parsed by the public `setFormula` validation, carried to the flush. */
      ast?: import('./calc/parser.ts').AstNode;
      r1c1?: boolean;
      /** The cell had no stored formula when the change was queued. */
      fresh?: boolean;
    }
  >();
  extraJSON: JsonRecord = {};
  /** True while protection was armed with a real password (session or JSON). */
  _passwordRequired = false;
  /**
   * Password verifier created by `protect('pw')`; the trial keeps it out of the
   * live `options.protectionOptions` and only serialises it in the sheet JSON
   * (`toJSON().protectionOptions`). Manually configured (or imported) verifier
   * fields on `options.protectionOptions` are split into this field at load.
   */
  _passwordVerifier?: Record<string, unknown>;
  _printInfo?: PrintInfo;
  _printInfoJSON?: Record<string, unknown>;
  _printLineVisible = false;
  _backgroundImage: {
    src: string | null;
    layout?: 'repeat' | 'none';
    paintOrder?: 'normal' | 'over-content';
  } = { src: null };

  constructor(name = 'Sheet1') {
    this.sheetName = name;
    this.options = _invalidatingProxy(this, clone(worksheetDefaults));
    this.options.gridline = _invalidatingProxy(this, this.options.gridline);
    this.rowOutlines._attach(this, 'row');
    this.columnOutlines._attach(this, 'col');
    this.defaults = _defaultsProxy(this, this.dimensions);
    // The trial keeps an explicit per-sheet selection flag: a sheet that belongs
    // to no workbook is never selected (`isSelected()` and `toJSON().isSelected`
    // both answer `false`), and the workbook writes `true` into the active sheet
    // whenever the active sheet changes.
    this.settings.isSelected = false;
  }
  _attach(parent?: WorkbookHost): void {
    _attach(this, parent);
  }
  getParent(): WorkbookHost {
    return getParent(this);
  }
  name(): string;
  name(value: string): this;
  name(value?: string): string | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return name(this, value) as string | this;
  }
  viewCellStore?: CellStore<CellData>;
  viewAreaCache?: AreaData;
  _fastValue(row: number, col: number): unknown {
    return _fastValue(this, row, col);
  }
  _viewCellStore(): CellStore<CellData> | undefined {
    return _viewCellStore(this);
  }
  area(area = VIEW): AreaData {
    return areaImpl(this, area);
  }
  cell(row: number, col: number, area = VIEW): CellData | undefined {
    return cell(this, row, col, area);
  }
  ensure(row: number, col: number, area = VIEW): CellData {
    return ensure(this, row, col, area);
  }
  prune(row: number, col: number, area = VIEW): void {
    prune(this, row, col, area);
  }
  /** Legacy A1-string overloads: getValue('B2') / setValue('B2', v) work at runtime like the official build. */
  private a1Cell(
    row: unknown,
    col: unknown,
    value: unknown,
  ): [number, number, unknown] {
    return a1Cell(this, row, col, value);
  }
  /** Legge il valore della cella con indici da zero, inclusi i risultati del calcolo; le celle vuote in genere restituiscono null. */
  getValue(
    row: number,
    col: number,
    area = VIEW,
    valueType = ValueType.normal,
  ): unknown {
    return _getValue(this, row, col, area, valueType);
  }
  /** Scrive un valore grezzo, non il testo di una formula. Ignora le coordinate fuori griglia; ignoreRecalc salta la notifica al servizio di calcolo. */
  setValue(
    row: number,
    col: number,
    value: unknown,
    area = VIEW,
    ignoreRecalc = false,
  ): void {
    if (this._collabRecord)
      this.parent?.collaboration?._recordValue(this.name(), row, col, value);
    _setValue(this, row, col, value, area, ignoreRecalc);
  }
  /** Legge il testo formattato visualizzato, non il valore sottostante. */
  getText(row: number, col: number, area = VIEW): string {
    return getText(this, row, col, area);
  }
  /** Imposta il contenuto della cella interpretando il testo da visualizzare passato. */
  setText(row: number, col: number, value: string, area = VIEW): void {
    setText(this, row, col, value, area);
  }
  /** Legge il testo della formula nella lingua attiva per le formule; restituisce null se la cella non contiene formule. */
  getFormula(row: number, col: number, area = VIEW): string | null {
    const canonicalFormula = _getFormula(this, row, col, area);
    if (canonicalFormula === null) return canonicalFormula;
    // TASK 89: with an active calc language package this is the localized DISPLAY form
    // (editor/formula bar/showFormulas read it); storage, toJSON and XLSX stay canonical.
    const language = getActiveCalcLanguagePackage();
    if (!language) return canonicalFormula;
    return localizeFormulaText(
      canonicalFormula,
      language,
      this.calcEngine?.isR1C1?.() ?? false,
    );
  }
  /** The cell's STORED canonical (English) formula — internal machinery, never display text. */
  _getFormula(row: number, col: number, area = VIEW): string | null {
    return _getFormula(this, row, col, area);
  }
  /** Memorizza il testo della formula e pianifica il calcolo; passa null per rimuovere la formula. */
  setFormula(
    row: number,
    col: number,
    value: string | null,
    area = VIEW,
  ): void {
    if (this._collabRecord)
      this.parent?.collaboration?._recordValue(this.name(), row, col, value);
    setFormula(this, row, col, value, area);
  }
  /** Internal write of STORED canonical text (bypasses the localized user grammar). */
  _setFormula(
    row: number,
    col: number,
    value: string | null,
    area = VIEW,
  ): void {
    if (this._collabRecord)
      this.parent?.collaboration?._recordValue(this.name(), row, col, value);
    setFormula(this, row, col, value, area, true);
  }
  _setCalcEngine(engine?: ICalcEngine): void {
    _setCalcEngine(this, engine);
  }
  /** Updates stored formula text without recalculating (used by ref transforms). */
  _translateFormula(formula: string, rows: number, columns: number): string {
    return _translateFormula(this, formula, rows, columns);
  }
  _setFormulaText(row: number, col: number, formula: string): void {
    _setFormulaText(this, row, col, formula);
  }
  /** Marks a range as a legacy (CSE) array formula anchored at the cell. */
  setArrayFormula(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    value: string,
    area = VIEW,
  ): void {
    setArrayFormula(this, row, col, rowCount, colCount, value, area);
  }
  _arrayFormula(
    row: number,
    col: number,
  ): { rowCount: number; colCount: number } | undefined {
    return _arrayFormula(this, row, col);
  }
  _setCalculatedValue(
    row: number,
    col: number,
    value: unknown,
    area = VIEW,
  ): void {
    _setCalculatedValue(this, row, col, value, area);
  }
  /** TASK 139 (see sheet-styles.ts): explicit style-slot access for the `editCell` command. */
  _getCellStyleRecord(
    row: number,
    col: number,
    area = VIEW,
  ): Style | string | undefined {
    return getCellStyleRecord(this, row, col, area);
  }
  _setCellStyleRecord(
    row: number,
    col: number,
    style: Style | string | undefined,
    area = VIEW,
  ): void {
    setCellStyleRecord(this, row, col, style, area);
  }
  _materializeEditStyle(row: number, col: number, area = VIEW): void {
    materializeEditStyle(this, row, col, area);
  }
  queueCalc(change: {
    kind: 'formula' | 'value';
    row: number;
    col: number;
    formula?: string | null;
    value?: unknown;
    /** AST parsed by the public `setFormula` validation, carried to the flush. */
    ast?: import('./calc/parser.ts').AstNode;
    r1c1?: boolean;
    /** The cell had no stored formula when the change was queued. */
    fresh?: boolean;
  }): void {
    queueCalc(this, change);
  }
  flushCalc(all = false): void {
    flushCalc(this, all);
  }
  getDataSource(): Record<string, unknown>[] | CellBindingSource | null {
    // Object binding can store a plain object; preserve the public array-shaped signature and original object identity.
    return (
      this.cellSource ??
      this.source ??
      (this.objectSource as Record<string, unknown>[] | undefined) ??
      null
    );
  }
  setDataSource(
    data: Record<string, unknown>[] | CellBindingSource | null,
    reset?: boolean,
  ): void {
    // Pass the raw option through: the trial distinguishes an omitted `reset` from
    // an explicit `true` (TASK 132 probes `t132-x1` vs `t132-y1`).
    setDataSource(this, data, reset);
  }
  /** Associa la colonna con indice da zero a un campo della sorgente dati. */
  bindColumn(
    index: number,
    column: string | import('./sheet-cells.ts').SheetColumnBinding,
  ): void {
    this.boundColumns.set(
      index,
      typeof column === 'string' ? { name: column } : column,
    );
    this.loadBinding();
  }
  bindColumns(columns: import('./sheet-cells.ts').SheetColumnBinding[]): void {
    bindColumns(this, columns);
  }
  loadBinding(): void {
    loadBinding(this);
  }
  /** Legge un array rettangolare organizzato per righe; getFormula seleziona il testo delle formule al posto dei valori. */
  getArray(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    getFormula = false,
  ): unknown[][] {
    return getArray(this, row, col, rowCount, colCount, getFormula);
  }
  /** Scrive un array organizzato per righe a partire dalla cella con indici da zero indicata; può interpretare gli elementi come formule. */
  setArray(
    row: number,
    col: number,
    array: unknown[],
    setFormula = false,
  ): void {
    setArray(this, row, col, array, setFormula);
  }
  /** Restituisce un intervallo collegato a una singola cella con metodi concatenabili per valori e stili. */
  getCell(row: number, col: number, area = VIEW): CellRange {
    return getCell(this, row, col, area);
  }
  /** Restituisce un intervallo rettangolare collegato al foglio tramite coordinate da zero o indirizzo A1; -1 indica l’intero asse. */
  getRange(
    row: number,
    col: number,
    rowCount?: number,
    colCount?: number,
    area?: number,
  ): CellRange;
  getRange(address: string, area?: number): CellRange;
  getRange(
    row: number | string,
    col = 0,
    rowCount = 1,
    colCount = 1,
    area = VIEW,
  ): CellRange {
    return getRange(this, row, col, rowCount, colCount, area);
  }
  /** Legge lo stile memorizzato della cella, che può essere null; usa getActualStyle per la formattazione risolta. */
  getStyle(row: number, col: number, area = VIEW): Style | null {
    return getStyle(this, row, col, area);
  }
  /** Assegna un’istanza di Style o cancella lo stile memorizzato con null; gli oggetti letterali vengono ignorati. */
  setStyle(row: number, col: number, style: Style | null, area = VIEW): void {
    setWorksheetStyle(this, row, col, style, area);
  }
  /**
   * @internal `setStyle` for our own UI layers: accepts a plain style record and merges
   * it into a fresh `Style`. The public `setStyle` matches the trial and ignores values
   * that are not `Style` instances (TASK 134, probe `A.setStyle_plain`); the Designer's
   * style commands use this entry instead.
   */
  setStyleRecord(
    row: number,
    col: number,
    style: Style | Partial<Style> | null,
    area = VIEW,
  ): void {
    setWorksheetStyleRecord(this, row, col, style, area);
  }
  getDefaultStyle(area = VIEW): Style {
    return getDefaultStyle(this, area);
  }
  setDefaultStyle(style: Style, area = VIEW): void {
    setDefaultStyle(this, style, area);
  }
  /** Risolve la formattazione della cella tramite i livelli di stile invece di leggere solo quello memorizzato; sheetStyleOnly al momento è ignorato. */
  getActualStyle(
    row: number,
    col: number,
    area = VIEW,
    _sheetStyleOnly = false,
  ): Style {
    return getActualStyle(this, row, col, area, _sheetStyleOnly);
  }
  _tableStyleAt(row: number, col: number): Style | null {
    return _tableStyleAt(this, row, col);
  }
  _tableAt(row: number, col: number) {
    return this.tables.find(row, col);
  }
  _tablesChanged(): void {
    notifyTablesChanged(this);
  }
  setStyleName(row: number, col: number, name: string, area = VIEW): void {
    setStyleName(this, row, col, name, area);
  }
  /**
   * Applies a registered named cell template to an area given as an A1 address
   * (`A1:C3`, `5:6`, `A:A`), a table structured reference (`Table1[[#Data]]`, ...)
   * or an array of those. Unknown template names and unparsable addresses do nothing.
   */
  applyNamedCellTemplate(name: string, ranges: unknown): void {
    applyNamedCellTemplateAddress(this, name, ranges);
  }
  /**
   * Senza argomenti elenca le richieste di auto-merge registrate, oppure ne registra una per un intervallo con indici a partire da zero.
   * La direzione none annulla le registrazioni che si intersecano nella stessa area del foglio; le registrazioni sovrapposte causano un'eccezione.
   * @remarks Parziale: sono implementati solo la registrazione e il relativo JSON, non la creazione automatica di span,
   * il rendering delle celle unite o la loro selezione.
   */
  autoMerge(): AutoMergeInfo[];
  autoMerge(
    range: Range,
    direction?: number,
    mode?: number,
    sheetArea?: number,
    selectionMode?: number,
  ): void;
  autoMerge(
    range?: Range,
    direction?: number,
    mode?: number,
    sheetArea?: number,
    selectionMode?: number,
  ): AutoMergeInfo[] | void {
    if (arguments.length === 0)
      // Trial (t105 probe `autoMergeNoArg`): no arguments lists every recorded request.
      return this._autoMerges.map((info) => ({ ...info }));
    if (range === undefined)
      // Trial (t105 probe `autoMergeUndef`): an explicit `undefined` range does nothing.
      return;
    autoMergeImpl(this, range, direction, mode, sheetArea, selectionMode);
  }
  /**
   * Riempie valori e formule da startRange, che deve essere contenuto in wholeRange (indici a partire da zero).
   * Usa FillType e FillDirection, più FillSeries per l'asse; un tipo o una direzione non validi non producono effetti.
   * Le serie possono estendersi oltre wholeRange sul lato determinato dalla sua geometria e lanciano un'eccezione se superano i limiti del foglio.
   * @remarks Parziale: la modalità date copia il primo valore del campione; auto rileva schemi numerici, di date e testuali.
   * Non è il comando di riempimento annullabile e non copia la formattazione di origine.
   */
  fillAuto(
    startRange: Range,
    wholeRange: Range,
    options: { fillType?: number; series?: number; direction?: number },
  ): void {
    fillAutoImpl(this, startRange, wholeRange, options);
  }
  getStyleName(
    row: number,
    col: number,
    area = VIEW,
  ): string | null | undefined {
    return getStyleNameImpl(this, row, col, area);
  }
  /** @internal The fill-copy style record (trial parity, TASK 75; see `fillStyleRecord`). */
  _fillStyleRecord(row: number, col: number): Record<string, unknown> {
    return fillStyleRecord(this, row, col);
  }
  _setStyleProperty(
    row: number,
    col: number,
    property: string,
    value: unknown,
    area = VIEW,
  ): void {
    _setStyleProperty(this, row, col, property, value, area);
  }
  /** @internal Trial-parity raw themeFont walk for the `CellRange.themeFont()` getter (TASK 90). */
  _themeFontRaw(row: number, col: number, area = VIEW): unknown {
    return _themeFontRaw(this, row, col, area);
  }
  getFormatter(row: number, col: number, area = VIEW): unknown {
    return getFormatter(this, row, col, area);
  }
  setFormatter(
    row: number,
    col: number,
    value: string | GeneralFormatter,
    area = VIEW,
  ): void {
    setFormatter(this, row, col, value, area);
  }
  cachedDefaultCellType?: ReturnType<typeof defaultCellType>;
  /**
   * Bumped by every change that can alter the formatter a formatter-free cell
   * inherits (default style, named styles, tables, conditional formats). See
   * `getFormatter` — the per-cell cache for plain cells is validated against it.
   */
  _formatterEpoch = 0;
  _formatterCache?: {
    epoch: number;
    defaultStyle: unknown;
    area: number;
    formatter: unknown;
  };
  getCellType(row: number, col: number, area = VIEW): unknown {
    return getCellType(this, row, col, area);
  }
  setCellType(row: number, col: number, value: unknown, area = VIEW): void {
    setCellType(this, row, col, value, area);
  }
  getDataValidator(row: number, col: number, area = VIEW): unknown {
    return getDataValidator(this, row, col, area);
  }
  setDataValidator(
    row: number,
    col: number,
    value: unknown,
    area?: number,
  ): void;
  setDataValidator(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    value: unknown,
    area?: number,
  ): void;
  setDataValidator(
    row: number,
    col: number,
    third: unknown,
    fourth = VIEW,
    fifth?: unknown,
    sixth = VIEW,
  ): void {
    _setDataValidator(
      this,
      arguments.length >= 5,
      row,
      col,
      third,
      fourth,
      fifth,
      sixth,
    );
  }
  _setValidatorRecord(
    range: Range,
    validator: DefaultDataValidator | null,
  ): void {
    _setValidatorRecord(this, range, validator);
  }
  _removeValidatorRanges(range: Range): void {
    this._setValidatorRecord(range, null);
  }
  isValid(row: number, column: number, value: unknown): boolean {
    return isValid(this, row, column, value);
  }
  getTag(row: number, col: number, area = VIEW): unknown {
    return getTag(this, row, col, area);
  }
  setTag(row: number, col: number, value: unknown, area = VIEW): void {
    setTag(this, row, col, value, area);
  }
  tag(): unknown;
  tag(value: unknown): this;
  tag(value?: unknown): unknown {
    return _tag(this, arguments.length, value);
  }
  getDefaultValue(row: number, col: number): unknown {
    return getDefaultValue(this, row, col);
  }
  setDefaultValue(row: number, col: number, value: unknown): void {
    setDefaultValue(this, row, col, value);
  }
  getBindingPath(row: number, col: number): string {
    // Trial `t132-e1`: an unbound cell answers `undefined` (the contract declares
    // `string`; the trial does the same cast).
    return getBindingPath(this, row, col) as string;
  }
  setBindingPath(row: number, col: number, value: string): this {
    this.ensure(row, col).bindingPath = value;
    return this;
  }
  getAltText(row: number, col: number, area = VIEW): unknown {
    return getAltText(this, row, col, area);
  }
  setAltText(row: number, col: number, value: string, area = VIEW): void {
    setAltText(this, row, col, value, area);
  }
  _rowLayout(area = VIEW): AxisLayout {
    return area === SheetArea.colHeader ? this.headerRows : this.rows;
  }
  _columnLayout(area = VIEW): AxisLayout {
    return area === SheetArea.rowHeader ? this.headerCols : this.cols;
  }
  getRowCount(area = VIEW): number {
    return area === SheetArea.corner ? 0 : this._rowLayout(area).count;
  }
  getColumnCount(area = VIEW): number {
    return area === SheetArea.corner ? 0 : this._columnLayout(area).count;
  }
  rowCount(): number;
  rowCount(value: number, area?: number): this;
  rowCount(value?: number, area = VIEW): number | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return _rowCount(this, value, area) as number | this;
  }
  columnCount(): number;
  columnCount(value: number, area?: number): this;
  columnCount(value?: number, area = VIEW): number | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return _columnCount(this, value, area) as number | this;
  }
  /** Ridimensiona l’asse delle righe; le righe del viewport associate a un array seguono il numero di record. guardContent diverso da zero non è implementato. */
  setRowCount(value: number, area = VIEW, guardContent?: number): void {
    // TASK 132 (trial `t132-v1/v3/v4`): the row count of an array data-bound sheet is
    // pinned to the record count — `setRowCount` can neither grow nor shrink it.
    if (area === VIEW && Array.isArray(this.source)) value = this.source.length;
    this.resize('row', value, area, guardContent);
  }
  /** Ridimensiona l’asse delle colonne. guardContent diverso da zero non è implementato. */
  setColumnCount(value: number, area = VIEW, guardContent?: number): void {
    this.resize('col', value, area, guardContent);
  }
  resize(
    axis: 'row' | 'col',
    value: number,
    area: number,
    guardContent?: number,
  ): void {
    resizeAxis(this, axis, value, area, guardContent);
  }
  /** Legge l’altezza della riga in pixel; richiedendo la dimensione dinamica al momento restituisce undefined. */
  getRowHeight(
    row: number,
    area = VIEW,
    getDynamicSize = false,
  ): number | undefined {
    coordinate(row);
    return getDynamicSize ? undefined : this._rowLayout(area).getSize(row);
  }
  /** Imposta l’altezza in pixel (-1 imposta il valore predefinito); le dimensioni dinamiche espresse come stringhe non sono implementate. */
  setRowHeight(row: number, value: number | string, area = VIEW): void {
    this.setDimension('row', row, value, area);
  }
  /**
   * The height a row without an explicit `setRowHeight` gets (trial runtime member, exercised by
   * plain worksheets as 20 and by TableSheet/GanttSheet as 30 — probe .probe/t54/probe-t54-gantt-grid.json).
   */
  getDefaultRowHeight(): number {
    return this.defaults.rowHeight;
  }
  /** Legge la larghezza della colonna in pixel; richiedendo la dimensione dinamica al momento restituisce undefined. */
  getColumnWidth(
    col: number,
    area = VIEW,
    getDynamicSize = false,
  ): number | undefined {
    coordinate(col);
    return getDynamicSize ? undefined : this._columnLayout(area).getSize(col);
  }
  /** Imposta la larghezza in pixel (-1 imposta il valore predefinito); le dimensioni dinamiche espresse come stringhe non sono implementate. */
  setColumnWidth(col: number, value: number | string, area = VIEW): void {
    this.setDimension('col', col, value, area);
  }
  setDimension(
    axis: 'row' | 'col',
    index: number,
    value: number | string,
    area: number,
  ): void {
    setDimension(this, axis, index, value, area);
  }
  getRowVisible(row: number, area = VIEW): boolean {
    return this._rowLayout(area).isVisible(row);
  }
  setRowVisible(row: number, value: boolean, area = VIEW): void {
    _setRowVisible(this, row, value, area);
  }
  /**
   * @internal Restores a hidden row WITHOUT the `visible: true` record the public setter
   * materialises, and removes an earlier such record: the trial's filter clear shows the
   * rows it hid silently (TASK 75 sweep, `clearFilter` / `clearFilterData`).
   */
  _restoreRowVisibility(row: number, area = VIEW): void {
    _setRowVisible(this, row, true, area, false);
    this._rowLayout(area).unrecordVisible(row);
  }
  getColumnVisible(col: number, area = VIEW): boolean {
    return this._columnLayout(area).isVisible(col);
  }
  setColumnVisible(col: number, value: boolean, area = VIEW): void {
    _setColumnVisible(this, col, value, area);
  }
  getRowResizable(row: number, area = VIEW): boolean {
    return this.axisMetadata('row', area).get(row)?.resizable !== false;
  }
  setRowResizable(row: number, value: boolean, area = VIEW): void {
    this.setAxisMetadata('row', row, area, 'resizable', value);
  }
  getColumnResizable(col: number, area = VIEW): boolean {
    return this.axisMetadata('col', area).get(col)?.resizable !== false;
  }
  setColumnResizable(col: number, value: boolean, area = VIEW): void {
    this.setAxisMetadata('col', col, area, 'resizable', value);
  }
  metadata = new Map<AxisLayout, Map<number, JsonRecord>>();
  axisMetadata(axis: 'row' | 'col', area: number): Map<number, JsonRecord> {
    return axisMetadata(this, axis, area);
  }
  setAxisMetadata(
    axis: 'row' | 'col',
    index: number,
    area: number,
    property: string,
    value: unknown,
  ): void {
    setAxisMetadata(this, axis, index, area, property, value);
  }
  addRows(row: number, count: number, area = VIEW): void {
    this.shift('row', row, count, area, false);
  }
  /**
   * Internal (Designer table commands): insert/remove whole-row cell shifts limited to a column band.
   * Only cells whose column lies in [crossStart..crossEnd] move; row metadata (heights, visibility,
   * tags) and cells outside the band keep their addresses. Formula references that intersect the
   * shifted band adjust exactly like `addRows`/`deleteRows` would (references into a removed band
   * become `#REF!`). The row/column counts do not change.
   */
  _shiftRowsInColumns(
    row: number,
    count: number,
    colStart: number,
    colEnd: number,
    remove: boolean,
  ): void {
    this.shiftBand('row', row, count, colStart, colEnd, remove);
  }
  /** Column-band mirror of `_shiftRowsInColumns`. */
  _shiftColumnsInRows(
    col: number,
    count: number,
    rowStart: number,
    rowEnd: number,
    remove: boolean,
  ): void {
    this.shiftBand('col', col, count, rowStart, rowEnd, remove);
  }
  shiftBand(
    axis: 'row' | 'col',
    index: number,
    amount: number,
    crossStart: number,
    crossEnd: number,
    remove: boolean,
  ): void {
    shiftAxisBand(this, axis, index, amount, crossStart, crossEnd, remove);
  }
  deleteRows(row: number, count: number, area = VIEW): void {
    this.shift('row', row, count, area, true);
  }
  addColumns(col: number, count: number, area = VIEW): void {
    this.shift('col', col, count, area, false);
  }
  deleteColumns(col: number, count: number, area = VIEW): void {
    this.shift('col', col, count, area, true);
  }
  shift(
    axis: 'row' | 'col',
    index: number,
    amount: number,
    area: number,
    remove: boolean,
    emit = true,
    trackChanges = true,
  ): void {
    shiftAxis(this, axis, index, amount, area, remove, emit, trackChanges);
  }
  addSpan(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    area = VIEW,
  ): void {
    addSpan(this, row, col, rowCount, colCount, area);
  }
  addSpans(spans: Range[], area = VIEW): void {
    for (const span of spans)
      this.addSpan(span.row, span.col, span.rowCount, span.colCount, area);
  }
  removeSpan(row: number, col: number, area = VIEW): void {
    removeSpan(this, row, col, area);
  }
  /** Trova l’intervallo di celle unite che contiene la cella con indici da zero, oppure restituisce null. */
  getSpan(row: number, col: number, area = VIEW): Range | null {
    return getSpan(this, row, col, area);
  }
  getSpans(range?: Range, area = VIEW): Range[] {
    return getSpans(this, range, area);
  }
  /** Legge o imposta il numero di righe iniziali bloccate, eventualmente a partire da topRow. */
  frozenRowCount(): number;
  frozenRowCount(value: number, topRow?: number): void;
  frozenRowCount(value?: number, topRow = 0): number | void {
    return frozenRowCount(this, value, topRow);
  }
  /** Legge o imposta il numero di colonne iniziali bloccate, eventualmente a partire da leftCol. */
  frozenColumnCount(): number;
  frozenColumnCount(value: number, leftCol?: number): void;
  frozenColumnCount(value?: number, leftCol = 0): number | void {
    return frozenColumnCount(this, value, leftCol);
  }
  frozenTrailingRowCount(): number;
  frozenTrailingRowCount(value: number, stickToEdge?: boolean): void;
  frozenTrailingRowCount(value?: number, stickToEdge?: boolean): number | void {
    return frozenTrailingRowCount(this, value, stickToEdge);
  }
  frozenTrailingColumnCount(): number;
  frozenTrailingColumnCount(value: number, stickToEdge?: boolean): void;
  frozenTrailingColumnCount(
    value?: number,
    stickToEdge?: boolean,
  ): number | void {
    return frozenTrailingColumnCount(this, value, stickToEdge);
  }
  showRowOutline(): boolean;
  showRowOutline(value: boolean): this;
  showRowOutline(value?: boolean): boolean | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return showRowOutline(this, value) as boolean | this;
  }
  showColumnOutline(): boolean;
  showColumnOutline(value: boolean): this;
  showColumnOutline(value?: boolean): boolean | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return showColumnOutline(this, value) as boolean | this;
  }
  visible(): number;
  visible(value: number | boolean): this;
  visible(value?: number | boolean): number | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return visible(this, value) as number | this;
  }
  /** Legge o imposta il fattore di scala della visualizzazione (1 equivale al 100%); il setter limita il valore tra 0.25 e 4. */
  zoom(): number;
  zoom(value: number): this;
  zoom(value?: number): number | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return zoom(this, value) as number | this;
  }
  /** Internal: wheel-gesture zoom factor without the public [0.25, 4] clamp (TASK 127). */
  _setZoomFactor(factor: number): void {
    _setZoomFactor(this, factor);
  }
  tabColor(): string | undefined;
  tabColor(value: string): this;
  tabColor(value?: string): string | undefined | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return tabColor(this, value) as string | undefined | this;
  }
  /**
   * Gets or sets the workbook theme of this sheet. The getter returns a
   * `Theme` instance (the shared built-in one for a theme name); the setter
   * accepts a built-in name, a `Theme` or a serialised theme record, which is
   * what `sheet.toJSON().theme` stores.
   */
  currentTheme(): Theme;
  currentTheme(value: string | Theme | Record<string, unknown>): this;
  currentTheme(value?: string | Theme | Record<string, unknown>): Theme | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return currentTheme(this, value) as Theme | this;
  }
  /** @internal The stored theme value: a built-in name or a custom record. */
  _themeValue(): ThemeValue {
    return _themeValue(this);
  }
  /** @internal Resolved theme fonts: `[heading, body]`, Calibri fallback. */
  _themeFonts(): [string, string] {
    return _themeFonts(this);
  }
  /** @internal Theme colours as a `resolveColor` palette (lower-case names). */
  _themePalette(): Record<string, string> {
    return _themePalette(this);
  }
  /** Gets or sets the printing options bound to this sheet. */
  printInfo(): PrintInfo;
  printInfo(value: PrintInfo): this;
  printInfo(value?: PrintInfo): PrintInfo | this {
    // The helper returns Worksheet for the setter, but returns this exact receiver (including subclasses).
    return printInfo(this, value) as PrintInfo | this;
  }
  /** @internal Insert or replace the sheet-scoped `Print_Area` name. */
  _setPrintAreaRange(
    row1: number,
    col1: number,
    row2: number,
    col2: number,
  ): void {
    _setPrintAreaRange(this, row1, col1, row2, col2);
  }
  /** @internal Remove the `Print_Area` name (clears the print area). */
  _clearPrintAreaName(): void {
    _clearPrintAreaName(this);
  }
  /** Gets or sets whether a forced page break is printed before the row. */
  setRowPageBreak(row: number, value: boolean): void {
    setRowPageBreak(this, row, value);
  }
  getRowPageBreak(row: number): boolean {
    return getRowPageBreak(this, row);
  }
  /** Gets or sets whether a forced page break is printed before the column. */
  setColumnPageBreak(col: number, value: boolean): void {
    setColumnPageBreak(this, col, value);
  }
  getColumnPageBreak(col: number): boolean {
    return getColumnPageBreak(this, col);
  }
  /** @internal Indices whose metadata carries a manual page break (sparse). */
  _pageBreakIndices(axis: 'row' | 'col'): number[] {
    return _pageBreakIndices(this, axis);
  }
  /** @internal All rows/columns with a manual page break (designer Reset All). */
  _manualPageBreaks(): { rows: number[]; cols: number[] } {
    return _manualPageBreaks(this);
  }
  /** Gets or sets whether the page-break print line is drawn in the sheet. */
  isPrintLineVisible(value?: boolean): boolean {
    return isPrintLineVisible(this, value);
  }
  /**
   * Gets or sets the sheet background image. `option.layout` is `'repeat'` or
   * `'none'` (stretched); `option.paintOrder` is `'normal'` (behind content)
   * or `'over-content'` (above content).
   */
  backgroundImage(
    src?: string | null,
    option?: {
      layout?: 'repeat' | 'none';
      paintOrder?: 'normal' | 'over-content';
    },
  ): string | null {
    return backgroundImage(this, src, option);
  }
  /** @internal Sheet JSON value for the background image. */
  _backgroundImageJSON(): Record<string, unknown> | undefined {
    return _backgroundImageJSON(this);
  }
  getBackgroundImageInfo(): {
    backgroundImage: string | null;
    option: Record<string, unknown>;
  } {
    return getBackgroundImageInfo(this);
  }
  getSelections(): Range[] {
    return getSelections(this);
  }
  /** Sostituisce la selezione da codice, senza emettere l’evento SelectionChanged dell’interazione utente. */
  setSelection(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ): void {
    setSelection(this, row, col, rowCount, colCount);
  }
  addSelection(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ): void {
    addSelection(this, row, col, rowCount, colCount);
  }
  clearSelection(): void {
    clearSelection(this);
  }
  updateSelections(selections: Range[]): boolean {
    return updateSelections(this, selections);
  }
  getActiveRowIndex(): number {
    return getActiveRowIndex(this);
  }
  getActiveColumnIndex(): number {
    return getActiveColumnIndex(this);
  }
  /** Imposta la cella attiva con indici da zero, senza gli eventi di selezione dell’interazione utente. */
  setActiveCell(row: number, col: number): void {
    setActiveCell(this, row, col);
  }
  /** Cancella solo i dati indicati dai bit StorageType richiesti; se ometti la maschera non cancella nulla. */
  clear(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    area = VIEW,
    // TASK 134 (`A.clear_default4`, `A.clear_area_only`, probe `c_5arg`/`c_rowcol_area_type`):
    // the trial clears NOTHING when the storage mask is omitted — every mask bit must be
    // passed explicitly for anything to go.
    storageType = 0,
  ): void {
    clearRange(this, row, col, rowCount, colCount, area, storageType);
  }
  /** Copia tra rettangoli con indici da zero; senza la maschera CopyToOptions non trasferisce nulla. */
  copyTo(
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    rowCount: number,
    colCount: number,
    // TASK 136 (battery keys copyTo-no-option/moveTo-no-option, `.probe/t136/batt2-official.json`):
    // the official treats a missing option as an empty bitfield — nothing is transferred.
    option = 0,
  ): void {
    this.transfer(
      fromRow,
      fromCol,
      toRow,
      toCol,
      rowCount,
      colCount,
      option,
      false,
    );
  }
  /** Sposta tra rettangoli con indici da zero; senza la maschera CopyToOptions non trasferisce nulla. */
  moveTo(
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    rowCount: number,
    colCount: number,
    option = 0,
  ): void {
    this.transfer(
      fromRow,
      fromCol,
      toRow,
      toCol,
      rowCount,
      colCount,
      option,
      true,
    );
  }
  transfer(
    fr: number,
    fc: number,
    tr: number,
    tc: number,
    rc: number,
    cc: number,
    option: number,
    move: boolean,
  ): void {
    transferRange(this, fr, fc, tr, tc, rc, cc, option, move);
  }
  /** Adatta l’altezza della riga al contenuto; la misurazione del testo richiede il supporto canvas del browser. */
  autoFitRow(row: number): void {
    autoFitRow(this, row);
  }
  /** Adatta la larghezza della colonna al contenuto; la misurazione del testo richiede il supporto canvas del browser. */
  autoFitColumn(col: number): void {
    autoFitColumn(this, col);
  }
  measureContext(): CanvasRenderingContext2D {
    return measureContext(this);
  }
  selectionPolicy(): number;
  selectionPolicy(value: number): this;
  selectionPolicy(value?: number): number | this {
    if (value === undefined) return this.policy;
    this.policy = value;
    return this;
  }
  selectionUnit(): number;
  selectionUnit(value: number): this;
  selectionUnit(value?: number): number | this {
    if (value === undefined) return this.unit;
    this.unit = value;
    return this;
  }
  _setUserSelections(
    ranges: Range[],
    row: number,
    col: number,
    opts: { silent?: boolean } = {},
  ): void {
    _setUserSelections(this, ranges, row, col, opts);
  }
  /** TASK 70: interaction-driven variants of the public `setSelection`/`setActiveCell`.
   * They fire `SelectionChanged` with `byUser: true` — the trial emits its selection
   * events for interaction selections only, never for programmatic ones. */
  _userSetSelection(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ): void {
    setSelection(this, row, col, rowCount, colCount, true);
  }
  _userSetActiveCell(
    row: number,
    col: number,
    via: 'key' | 'click' | 'page' = 'key',
  ): void {
    setActiveCell(this, row, col, true, via);
  }
  /** TASK 138: active-cell move that keeps the selection ranges (Tab/Enter block cycling). */
  _userMoveActiveCell(row: number, col: number): void {
    moveUserActiveCell(this, row, col);
  }
  *_storedCells(): IterableIterator<
    [number, number, unknown, string | undefined]
  > {
    for (const [row, col, cell] of this.area().cells.entries())
      yield [row, col, cell.value, cell.formula];
  }
  /** Sparse snapshots cover user operations without allocating empty rectangle contents. */
  _snapshotRanges(ranges: Range[]): () => void {
    return snapshotRanges(this, ranges);
  }
  _usedRange(): { row: number; col: number } {
    return _usedRange(this);
  }
  _view(): WorkbookRenderer | undefined {
    return this.parent?._renderer();
  }
  _outlineGutters(): { row: number; col: number } {
    return _outlineGutters(this);
  }
  /** Restituisce il rettangolo della cella in pixel; supporta solo gli indici del viewport principale (1, 1) o la loro omissione. */
  getCellRect(
    row: number,
    col: number,
    rowViewportIndex?: number,
    colViewportIndex?: number,
  ): Rect {
    // TASK 158: the trial accepts 1-based viewport indexes; anything other than the
    // implicit/`1,1` main viewport answers with an all-undefined rectangle.
    if (
      (rowViewportIndex !== undefined || colViewportIndex !== undefined) &&
      !(rowViewportIndex === 1 && colViewportIndex === 1)
    ) {
      // Rect requires numeric fields, but invalid viewport indexes return undefined at runtime.
      const missingCoordinate = undefined as unknown as number;
      return {
        x: missingCoordinate,
        y: missingCoordinate,
        width: missingCoordinate,
        height: missingCoordinate,
      };
    }
    return getCellRect(this, row, col);
  }
  /** Internal: clipboard state used by the Designer context menu (paste options, marquee). */
  _clipboardMode(): 'none' | 'copy' | 'cut' {
    return _clipboardMode(this);
  }
  /** Internal: clipboard source range of the pending copy/cut (null when empty). */
  _clipboardSource(): {
    sheetName: string;
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  } | null {
    return _clipboardSource(this);
  }
  /** Internal: run the Copy/Cut command on the current selection (Designer menu). */
  _clipboardCopy(cut: boolean): void {
    this._view()?.interaction?._copySelection?.(cut);
  }
  /** Internal: clear the pending copy/cut state. */
  _clipboardClear(): void {
    this._view()?.interaction?._clearClipboard?.();
  }
  startEdit(selectAll = false, defaultText?: string): void {
    startWorksheetEdit(this, selectAll, defaultText);
  }
  endEdit(ignoreValueChange = false): boolean {
    return endWorksheetEdit(this, ignoreValueChange);
  }
  isEditing(): boolean {
    return this._view()?.interaction.isEditing || isEditingImpl(this);
  }
  /** Scorre il viewport nell’host di un dato numero di pixel; non fa nulla se manca la vista. */
  scroll(vPixels: number, hPixels: number): void {
    this._view()?.scroll(vPixels, hPixels);
  }
  /**
   * TASK 138 (`.probe/t138/probe6.cjs`, Windows): with the position arguments omitted the trial
   * puts the cell at the TOP-LEFT of the viewport — measured `showCell(12, 2)` from top 0/left 0
   * scrolls to top 12/left 2 even though row 12 was already on screen, so the default is
   * `VerticalPosition.top`/`HorizontalPosition.left`, not `nearest`. (Arrow-key navigation keeps
   * its own nearest-edge scrolling inside the renderer.)
   */
  showCell(
    row: number,
    col: number,
    verticalPosition = 0,
    horizontalPosition = 0,
  ): void {
    this._view()?.showCell(row, col, verticalPosition, horizontalPosition);
  }
  showRow(row: number, position = 0): void {
    this.showCell(row, this.getViewportLeftColumn(1), position, 3);
  }
  showColumn(col: number, position = 0): void {
    this.showCell(this.getViewportTopRow(1), col, 3, position);
  }
  /* TASK 90 C (measured on the trial, `.probe/t90/viewport-r1.json` and `.probe/t90/viewport2-r1.json`
   * with leading, trailing and no frozen panes): the viewport index addresses the frozen blocks —
   * 0 is the leading block (top 0, bottom `frozenCount - 1`, empty `-1` when nothing is frozen
   * there), 1 is the scrolling area, 2 is the trailing block (top `count - trailingCount`, bottom
   * `count - 1`, and `count`/`count - 1` — an empty range — when there is no trailing freeze).
   * Ours answered every index with the scrolling area, so `getViewportTopRow(0)` reported a scrolled
   * position for the frozen block that cannot scroll (the frozen rows the user sees). */
  private _frozenViewportRange(
    index: number,
    count: number,
    leading: number,
    trailing: number,
  ): [number, number] | undefined {
    if (index === 0) return [0, leading - 1];
    if (index >= 2) return [trailing > 0 ? count - trailing : count, count - 1];
    return undefined;
  }
  getViewportTopRow(index: number): number {
    const frozen = this._frozenViewportRange(
      index,
      this.rows.count,
      this.frozenRowCount(),
      this.frozenTrailingRowCount(),
    );
    if (frozen) return frozen[0];
    return (
      this._view()?.rows.find(
        (visibleRow) => visibleRow.index >= this.frozenRowCount(),
      )?.index ?? 0
    );
  }
  getViewportBottomRow(index: number): number {
    const frozen = this._frozenViewportRange(
      index,
      this.rows.count,
      this.frozenRowCount(),
      this.frozenTrailingRowCount(),
    );
    if (frozen) return frozen[1];
    return (
      this._view()
        ?.rows.filter(
          (visibleRow) =>
            visibleRow.index < this.rows.count - this.frozenTrailingRowCount(),
        )
        .at(-1)?.index ?? 0
    );
  }
  getViewportLeftColumn(index: number): number {
    const frozen = this._frozenViewportRange(
      index,
      this.cols.count,
      this.frozenColumnCount(),
      this.frozenTrailingColumnCount(),
    );
    if (frozen) return frozen[0];
    return (
      this._view()?.cols.find(
        (visibleColumn) => visibleColumn.index >= this.frozenColumnCount(),
      )?.index ?? 0
    );
  }
  getViewportRightColumn(index: number): number {
    const frozen = this._frozenViewportRange(
      index,
      this.cols.count,
      this.frozenColumnCount(),
      this.frozenTrailingColumnCount(),
    );
    if (frozen) return frozen[1];
    return (
      this._view()
        ?.cols.filter(
          (visibleColumn) =>
            visibleColumn.index <
            this.cols.count - this.frozenTrailingColumnCount(),
        )
        .at(-1)?.index ?? 0
    );
  }
  /** Altezza disponibile del viewport nell’host in pixel; al momento ignora l’indice della fascia. */
  getViewportHeight(_index: number): number {
    const view = this._view();
    return view ? view.viewHeight - view.headerHeight : 0;
  }
  /** Larghezza disponibile del viewport nell’host in pixel; al momento ignora l’indice della fascia. */
  getViewportWidth(_index: number): number {
    const view = this._view();
    return view ? view.viewWidth - view.headerWidth : 0;
  }
  /**
   * Protect the sheet. `password` is optional: an empty or omitted password
   * protects without a verifier (matches the interop product). A non-empty
   * password stores `{algorithmName, hashValue, saltValue, spinCount}` inside
   * `options.protectionOptions`, which is serialized with the sheet.
   */
  protect(password?: string): void {
    protect(this, password);
  }
  /** Unprotect the sheet; returns false while a password was required and not supplied. */
  unprotect(password?: string): boolean {
    return unprotect(this, password);
  }
  /** True while the sheet is protected with a password. */
  hasPassword(): boolean {
    return hasPassword(this);
  }
  /** True when `row`/`col` may be edited under the current protection state. */
  _isEditableCell(row: number, col: number, area = VIEW): boolean {
    return _isEditableCell(this, row, col, area);
  }
  /** True when the cell may become part of the selection under protection flags. */
  _isSelectableCell(row: number, col: number): boolean {
    return _isSelectableCell(this, row, col);
  }
  markDirty(
    row: number,
    col: number,
    oldValue: unknown,
    newValue: unknown,
  ): void {
    markDirty(this, row, col, oldValue, newValue);
  }
  isDirty(): boolean {
    return isDirty(this);
  }
  hasPendingChanges(): boolean {
    return hasPendingChanges(this);
  }
  getDirtyCells(
    row = 0,
    col = 0,
    rowCount = this.rows.count,
    colCount = this.cols.count,
  ): DirtyCell[] {
    return getDirtyCells(this, row, col, rowCount, colCount);
  }
  clearPendingChanges(
    info: {
      row?: number;
      col?: number;
      rowCount?: number;
      colCount?: number;
      clearType?: number;
    } = {},
  ): void {
    clearPendingChanges(this, info);
  }
  /** Sospende temporaneamente il tracciamento delle modifiche per le scritture successive. */
  suspendDirty(): void {
    suspendDirty(this);
  }
  /** Rilascia una sospensione del tracciamento delle modifiche. */
  resumeDirty(): void {
    resumeDirty(this);
  }
  isDirtySuspended(): boolean {
    return isDirtySuspended(this);
  }
  addNamedStyle(style: Style): void {
    addNamedStyle(this, style);
  }
  getNamedStyle(name: string): Style {
    return getNamedStyle(this, name);
  }
  getNamedStyles(): Style[] {
    return getNamedStyles(this);
  }
  removeNamedStyle(name: string): void {
    removeNamedStyle(this, name);
  }
  addCustomName(
    name: string,
    formula: string,
    baseRow: number,
    baseCol: number,
    comment?: string,
    isReadOnly?: boolean,
  ): void {
    addCustomName(this, name, formula, baseRow, baseCol, comment, isReadOnly);
  }
  getCustomName(name: string): NameInfo {
    return getCustomName(this, name);
  }
  getCustomNames(): NameInfo[] {
    return [...this.names.values()];
  }
  removeCustomName(name: string): void {
    removeCustomName(this, name);
  }
  clearCustomNames(): void {
    clearCustomNames(this);
  }
  bind(type: string, fn: EventHandler): void;
  bind(type: string, data: unknown, fn: EventHandler): void;
  bind(type: string, data?: unknown, fn?: EventHandler): void {
    this.events.bind(type, data, fn);
  }
  unbind(type: string, fn?: EventHandler): void {
    this.events.unbind(type, fn);
  }
  unbindAll(): void {
    this.events.unbindAll();
  }
  /** Sospende l’emissione degli eventi del foglio fino alle corrispondenti chiamate a resumeEvent. */
  suspendEvent(): void {
    this.events.depth++;
  }
  /** Rilascia una sospensione degli eventi del foglio; gli eventi soppressi non vengono emessi nuovamente. */
  resumeEvent(): void {
    this.events.depth = Math.max(0, this.events.depth - 1);
  }
  _emit(type: string, info: EventInfo): void {
    if (this.events.depth || this.parent?._isEventSuspended()) return;
    this.events.emit(type, info);
    this.parent?._emit(type, info);
  }
  /** `true` when this sheet or its workbook listens for `type` (allocation guard). */
  _hasAnyListener(type: string): boolean {
    return this.events.has(type) || (this.parent?._hasEvent(type) ?? false);
  }
  /** Scenario capture hooks (called from the shared value write path). */
  _scenarioCaptureStart(row: number, col: number): boolean {
    return this.parent
      ? this.parent.scenarioManager._captureStart(this, row, col)
      : false;
  }
  _scenarioCaptureEnd(row: number, col: number): void {
    if (this.parent) this.parent.scenarioManager._captureEnd(this, row, col);
  }
  changed(
    row: number,
    col: number,
    sheetArea: number,
    propertyName: string,
    oldValue: unknown,
    newValue: unknown,
  ): void {
    changed(this, row, col, sheetArea, propertyName, oldValue, newValue);
  }
  axisInfo(
    axis: 'row' | 'col',
    index: number,
    sheetArea: number,
    propertyName: string,
    oldValue: unknown,
    newValue: unknown,
    amount?: number,
    changing = false,
  ): EventInfo {
    return axisInfo(
      this,
      axis,
      index,
      sheetArea,
      propertyName,
      oldValue,
      newValue,
      amount,
      changing,
    );
  }
  axisChanged(
    axis: 'row' | 'col',
    index: number,
    area: number,
    property: string,
    old: unknown,
    value: unknown,
    amount?: number,
  ): void {
    axisChanged(this, axis, index, area, property, old, value, amount);
  }
  /** Rinvia il ridisegno per le modifiche in batch; supporta sospensioni annidate. */
  suspendPaint(): void {
    suspendPaint(this);
  }
  /** Rilascia una sospensione del rendering; dopo l’ultima ripresa si possono eseguire i ridisegni in attesa. */
  resumePaint(): void {
    resumePaint(this);
  }
  isPaintSuspended(): boolean {
    return isPaintSuspended(this);
  }
  /** Rinvia il calcolo del foglio; il parametro ignoreDirty non è implementato. */
  suspendCalcService(_ignoreDirty = false): void {
    suspendCalcService(this, _ignoreDirty);
  }
  /** Rilascia una sospensione del calcolo, eventualmente ricalcolando tutte le formule. */
  resumeCalcService(recalcAll = false): void {
    resumeCalcService(this, recalcAll);
  }
  _resumeWorkbookCalc(recalcAll = false): void {
    _resumeWorkbookCalc(this, recalcAll);
  }
  /** Richiede il ricalcolo completo del foglio; refreshAll non è implementato come opzione distinta. */
  recalcAll(_refreshAll = false): void {
    recalcAll(this, _refreshAll);
  }
  addCustomFunction(fn: import('./calc/functions-api.ts').CalcFunction): void {
    addCustomFunction(this, fn);
  }
  getCustomFunction(name: string): unknown {
    return getCustomFunction(this, name);
  }
  removeCustomFunction(name: string): void {
    removeCustomFunction(this, name);
  }
  clearCustomFunctions(): void {
    clearCustomFunctions(this);
  }
  getPrecedents(row: number, col: number): CellsInfo[] {
    return getPrecedents(this, row, col);
  }
  getDependents(row: number, col: number): CellsInfo[] {
    return getDependents(this, row, col);
  }
  getFormulaInformation(row: number, col: number): FormulaInfo {
    return getFormulaInformation(this, row, col);
  }
  /**
   * Restituisce la prima corrispondenza nel foglio (foundSheetIndex resta -1) o un risultato senza corrispondenze.
   * Una condizione null o assente restituisce null; usa un'istanza di SearchCondition.
   */
  search(searchCondition: SearchCondition): SearchResult | null {
    if (searchCondition === undefined || searchCondition === null) return null;
    return searchSheet(this, searchCondition, -1);
  }
  invalidateLayout(): void {
    invalidateLayout(this);
  }
  /** Richiede il ridisegno; il parametro del rettangolo di ritaglio al momento è ignorato. */
  repaint(_clipRect?: unknown): void {
    repaint(this, _clipRect);
  }
  _flushPaint(): void {
    _flushPaint(this);
  }
  _onInvalidate(callback: (layout: boolean) => void): void {
    _onInvalidate(this, callback);
  }
  rowFilter(value?: RowFilterBase | null): RowFilterBase | null {
    return rowFilter(this, value);
  }
  sortRange(
    row: number,
    column: number,
    rowCount: number,
    columnCount: number,
    byRows: boolean,
    sortInfo: unknown[],
    sortOption?: { sortByValue?: boolean; sortByColor?: boolean },
  ): boolean {
    return sortWorksheetRange(
      this,
      row,
      column,
      rowCount,
      columnCount,
      byRows,
      sortInfo,
      sortOption,
    );
  }
  getHyperlink(row: number, col: number, area = VIEW): unknown {
    return getHyperlink(this, row, col, area);
  }
  _isFreshHyperlink(row: number, col: number): boolean {
    return _isFreshHyperlink(this, row, col);
  }
  setHyperlink(
    row: number,
    col: number,
    value: JsonRecord | null,
    area = VIEW,
  ): void {
    setHyperlink(this, row, col, value, area);
  }
  /** Expands a table when an edit lands in the row directly below or column right of it. */
  _autoExpandTables(row: number, col: number, previousValue?: unknown): void {
    _autoExpandTables(this, row, col, previousValue);
  }
  /** Bounding `Range` of everything the sheet uses of the requested `UsedRangeType` kind(s). */
  getUsedRange(type?: number): Range | null {
    return usedRange(this, type);
  }
  /** Exports `rowCount` x `columnCount` cells starting at (`row`, `column`) as quoted CSV text. */
  getCsv(
    row: number,
    column: number,
    rowCount: number,
    columnCount: number,
    rowDelimiter = '\r\n',
    columnDelimiter = '\t',
  ): string {
    return getCsvImpl(
      this,
      row,
      column,
      rowCount,
      columnCount,
      rowDelimiter,
      columnDelimiter,
    );
  }
  /** Imports CSV text into the sheet starting at (`row`, `column`). */
  setCsv(
    row: number,
    column: number,
    text: string,
    rowDelimiter = '\r\n',
    columnDelimiter = '\t',
  ): void {
    setCsvImpl(this, row, column, text, rowDelimiter, columnDelimiter);
  }
  /** Rows whose cells changed since the last `clearPendingChanges` (trial `{ row, item }`). */
  getDirtyRows(): { row: number; item: unknown }[] {
    return getDirtyRows(this);
  }
  /** Rows inserted since the last `clearPendingChanges` (trial `{ row, item }`). */
  getInsertRows(): { row: number; item: unknown }[] {
    return getInsertRows(this);
  }
  /** Rows deleted since the last `clearPendingChanges` (trial `{ row, originalItem }`). */
  getDeletedRows(): { row: number; originalItem: unknown }[] {
    return getDeletedRows(this);
  }
  /** The data record bound to that row, `null` when the sheet has no data source. */
  getDataItem(row: number): unknown {
    return getDataItemImpl(this, row);
  }
  /** The data column name bound to that sheet column. */
  getDataColumnName(column: number): string | null | undefined {
    return getDataColumnNameImpl(this, column);
  }
  /**
   * The sheet's id: the same token the trial keeps in `__ID__`. (The trial
   * declares `getId` in its public type but does not create the method at
   * runtime - see docs/STATUS.md, task 38 item 3.)
   */
  getId(): string {
    return this.__ID__;
  }
  /** The state of the last `sortRange` call (`undefined` before the first one). */
  getSortState(): SortState | null | undefined {
    return getSortStateImpl(this);
  }
  /** Reads the sheet's selection state, or sets it (fluent, like the trial). */
  isSelected(): unknown;
  isSelected(selectedState: unknown): this;
  isSelected(selectedState?: unknown): unknown {
    return isSelectedImpl(this, arguments.length, selectedState);
  }
  /** Back to a freshly created sheet's state; the name and workbook position stay. */
  reset(): void {
    resetSheet(this);
  }
  /** `ready`, `enter` or `edit`: the sheet editor state (trial value, a number). */
  editorStatus(): number {
    return editorStatusImpl(this);
  }
  /** Sets the editor state directly (runtime member of the trial's sheet). */
  setEditorStatus(status: number): void {
    setEditorStatusImpl(this, status);
  }
  /** Hit-tests sheet-viewport pixels into the trial's `IHitTestInformation` core fields. */
  hitTest(x: number, y: number): HitTestInformation {
    return hitTestImpl(this, x, y);
  }
  /** Serializza il foglio con le impostazioni e le funzionalità memorizzate. */
  toJSON(options: SerializationOptions = {}): JsonRecord {
    return worksheetToJSON(this, options);
  }
  /** Sostituisce il foglio con quello serializzato, ricostruendo lo stato delle formule se è associato a un workbook. */
  fromJSON(settings: object): void {
    loadWorksheetJSON(this, settings);
  }
}

// The collection/data properties of the official Worksheet contract: every
// hosted or headless constructor owns the real managers on the instance; the
// prototype accessors give each declared member its own descriptor (TASK 105,
// same pattern as `Range.row`), replacing the former `NotImplemented` fallback.
instanceProperties(
  Worksheet,
  'autoGenerateColumns',
  'cellStates',
  'charts',
  'columnOutlines',
  'comments',
  'conditionalFormats',
  'dataCharts',
  'dataRanges',
  'defaults',
  'floatingObjects',
  'options',
  'outlineColumn',
  'pictures',
  'pivotTables',
  'rowOutlines',
  'shapes',
  'slicers',
  'tables',
  'threadedComments',
);
