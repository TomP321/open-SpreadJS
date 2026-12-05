import { tableSheetCommands } from './tablesheet/commands.ts';
import { TableSheet } from './tablesheet/index.ts';
import { ReportSheet } from './report/index.ts';
import { DataManager, type View } from './data/index.ts';
import { NamedCellTemplatesManager } from './named-cell-templates.ts';
import { ContextMenu } from './features/context-menu.ts';
import { createWorkbookTouchToolStrip, TouchToolStrip } from './touch.ts';
import { Collaboration } from './collaboration.ts';
import { WorkbookRenderer } from './rendering.ts';
import { instanceProperties, notImplemented } from './not-implemented.ts';
import { clone, NameInfo, Style } from './primitives.ts';
import { EventHub, type EventHandler, type EventInfo } from './events.ts';
import { CommandManager, UndoManager } from './commands.ts';
import { commandConstants } from './command-constants.ts';
import { printWorkbook } from './print-doc.ts';
import { saveWorkbookPdf, type SavePdfOptions } from './pdf/export.ts';
import { Worksheet } from './worksheet.ts';
import { CalcEngine } from './calc/engine.ts';
import { assertCustomFunction } from './calc/functions-api.ts';
import type { CellsInfo } from './calc/engine-introspect.ts';
import { ExternalReferenceStore } from './external-refs.ts';
import { SearchCondition, SearchResult, searchWorkbook } from './search.ts';
import {
  CustomTableThemeManager,
  TableTheme,
  themeByName,
} from './features/tables.ts';
import {
  CustomPivotTableThemeManager,
  PivotTableTheme,
} from './pivot/theme.ts';
import { SlicerStyle, TimelineStyle } from './features/slicers/styles.ts';
import { ScenarioManager } from './features/scenarios.ts';
import {
  registeredSparklineFor,
  type SparklineExObject,
} from './features/sparkline-ex.ts';
import {
  DocProps,
  SheetTabStyleManager,
} from './features/workbook-managers.ts';
import { registerWorkbookHost } from './features/controls.ts';
import { attachHostMarkers } from './features/host-markers.ts';
import { list, object, type JsonRecord } from './serialization.ts';
import workbookDefaults from './workbook-defaults.json';
import {
  type LiveWorkbookOptions,
  type SerializationOptions,
  type WorkbookOptions,
  Batching,
  count,
} from './sheet-common.ts';
import { activateWorksheet } from './workbook/active-sheet.ts';
import { registerWorkbookName } from './workbook/custom-names.ts';
import { resolvedDefaultThemes } from './workbook/default-themes.ts';
import { loadExternalReference } from './workbook/external-references.ts';
import { hitTestWorkbook } from './workbook/hit-test.ts';
import { workbookJSONBase } from './workbook/json-base.ts';
import { serializeDataManager } from './workbook/json-data-manager.ts';
import { serializeWorkbookFeatures } from './workbook/json-features.ts';
import { finalizeWorkbookJSON } from './workbook/json-finalize.ts';
import { serializePlainSheets } from './workbook/json-sheets.ts';
import { serializeTableSheets } from './workbook/json-table-sheets.ts';
import { destroyWorkbook } from './workbook/lifecycle.ts';
import { defaultMetadata, restoreExtraMetadata } from './workbook/metadata.ts';
import { sheetPageInfos } from './workbook/page-info.ts';
import { resetWorkbookFromJSON } from './workbook/restore-base.ts';
import { restoreWorkbookFeatures } from './workbook/restore-features.ts';
import { restorePivotTables } from './workbook/restore-pivots.ts';
import { sheetSettingsFromJSON } from './workbook/restore-sheet-settings.ts';
import { restoreTableSheet } from './workbook/restore-table-sheet.ts';
import type { ImportedViewExtras } from './workbook/restore-view-types.ts';
import {
  insertWorksheet,
  removeWorksheet,
  resizeSheetCollection,
} from './workbook/sheet-collection.ts';
import {
  moveSheetPosition,
  moveWorksheetIndex,
} from './workbook/sheet-order.ts';
import {
  insertSheetTab,
  activateSheetTab,
  clearWorkbookSheetTabs,
  removeWorkbookSheetTab,
} from './workbook/sheet-tabs.ts';
import {
  registerWorkbookSparkline,
  unregisterWorkbookSparkline,
} from './workbook/sparkline-functions.ts';
import { isTabSheet } from './workbook/tab-kind.ts';

/**
 * The workbook model: sheet collection and active tab, workbook options,
 * commands/undo, calculation service and serialization. Split out of
 * `model.ts` unchanged; the Worksheet class lives in `worksheet.ts`.
 */
/**
 * Sheet tabs are the workbook's `TableSheet` (which covers `GanttSheet`) and
 * `ReportSheet` entries; plain worksheets are not sheet tabs.
 */
export type SheetTab = TableSheet | ReportSheet;

/**
 * Gestisce i fogli, il servizio di calcolo, lo storico dei comandi e il contenitore canvas opzionale.
 * Crea un'istanza per documento; ometti il contenitore se ti serve solo il modello
 * e distruggi l'istanza quando non ti serve più.
 * @example
 * const workbook = new GC.Spread.Sheets.Workbook();
 * workbook.getActiveSheet().setValue(0, 0, 42);
 * workbook.destroy();
 */
export class Workbook {
  readonly namedCellTemplates = new NamedCellTemplatesManager();
  contextMenu = new ContextMenu();
  /**
   * The workbook touch toolstrip (`spread.touch_toolbar` in the official docs);
   * created with the host. Trial pre-populates Paste/Cut/Copy + separator +
   * AutoFill (probe `touch:default-items2`). Declared via a prototype accessor
   * (instanceProperties) so headless instances expose `undefined` while hosted
   * workbooks shadow it with the real strip, like other declared data members.
   */
  declare touchToolStrip: TouchToolStrip | undefined;
  /** `nextControl`/`previousControl` targets focused by the `select*Control` commands. */
  private _nextControlEl: HTMLElement | undefined;
  private _previousControlEl: HTMLElement | undefined;
  sheets: Worksheet[] = [];
  readonly options: LiveWorkbookOptions;
  name = '';
  /** The workbook's document properties (`docProps.coreDocProps`, `customDocPropsManager`). */
  readonly docProps = new DocProps(this);
  /** The workbook's per-sheet tab styles (`sheetTabStyles.add/all/remove/clear`). */
  readonly sheetTabStyles = new SheetTabStyleManager(this);
  /** Custom table themes (`customTableThemes.add/all/get/remove/update`). */
  readonly customTableThemes = new CustomTableThemeManager(this);
  /** Custom pivot themes (`customPivotTableThemes.add/all/get/remove/update`). */
  readonly customPivotTableThemes = new CustomPivotTableThemeManager(this);
  /**
   * Slicer/timeline theme managers: the core leaves these unbound until the slicers
   * feature patches a lazy creator onto the shared prototype (`installSlicers`), so
   * hosted workbooks answer a manager and the declaration mirrors the official
   * contract (`customSlicerThemes`, `customTimelineThemes`).
   */
  declare customSlicerThemes: import('./features/slicers/themes-manager.ts').CustomSlicerThemeManager;
  declare customTimelineThemes: import('./features/slicers/themes-manager.ts').CustomTimelineThemeManager;
  /**
   * IO add-on members: the trial core exposes `undefined` for these until
   * the reference `spread-sheets-io` package (ours: `@sheetsmith/spread-sheets-io`) patches them;
   * `index.ts` installs the `undefined` placeholders, the IO package replaces them.
   */
  declare import:
    | ((
        file: unknown,
        successCallback?: (data?: unknown) => void,
        errorCallback?: (error?: unknown) => void,
        importOptions?: unknown,
      ) => void)
    | undefined;
  declare export:
    | ((
        successCallBack?: (data?: unknown) => void,
        errorCallBack?: (error?: unknown) => void,
        exportOptions?: unknown,
      ) => void)
    | undefined;
  declare open:
    | ((
        file: unknown,
        successCallback?: (data?: unknown) => void,
        errorCallback?: (error?: unknown) => void,
        openOptions?: unknown,
      ) => void)
    | undefined;
  declare save:
    | ((
        successCallBack?: (data?: unknown) => void,
        errorCallBack?: (error?: unknown) => void,
        saveOptions?: unknown,
      ) => void)
    | undefined;
  /** TASK 46: workbook.defaultPivotTableTheme/defaultSlicerTheme/defaultTimelineTheme storage. */
  private _defaultThemes: {
    pivot?: PivotTableTheme | string;
    slicer?: SlicerStyle | string;
    timeline?: TimelineStyle | string;
  } = {};
  /** TASK 46: workbook.injectAI configuration (no request is issued offline). */
  private _aiSettings: unknown;
  /**
   * The workbook collaboration manager (`spread.collaboration`). Offline model
   * semantics only — see src/collaboration.ts and docs/STATUS.md (add-on-only
   * in the trial runtime).
   */
  readonly collaboration = new Collaboration(this);
  /** Workbook scenarios (`scenarioManager.all/apply/get/getAppliedScenarios/getBaseValues/remove/restore/set/setActiveScenario`). */
  readonly scenarioManager = new ScenarioManager(this);
  /** Hot-path flag mirroring `scenarioManager` capture state (read by the value write path). */
  _scenariosCapturing = false;
  /** @internal See WorkbookHost._pendingPivotSlicerCaches. */
  _pendingPivotSlicerCaches?: unknown[];
  /** @internal Set by `fromJSON` while the workbook is being rebuilt (TASK 128). */
  _jsonLoading = false;
  /** `defaultTableTheme()` result: `undefined` until a name is set, `null` for an unknown one. */
  private defaultTheme: TableTheme | null | undefined;
  private host?: HTMLElement;
  private addedHostClass = false;
  private destroyed = false;
  private renderer?: WorkbookRenderer;
  private active = 0;
  private start = 0;
  /** Monotonic per-workbook counter driving generated Sheet<N> names (mirrors the trial). */
  private nameCounter = 0;
  private events = new EventHub(this);
  private batch = new Batching();
  private history = new UndoManager();
  private manager: CommandManager;
  private namedStyles = new Map<string, Style>();
  private names = new Map<string, NameInfo>();
  private extraJSON: JsonRecord = defaultMetadata();
  private calc?: CalcEngine;
  /** Workbooks the formulas of this workbook read (`=[Book1.xlsx]Sheet1!A1`). */
  private externalRefs = new ExternalReferenceStore();
  /** Accetta un elemento DOM o il suo ID; ometti l’host per l’uso senza rendering. Crea un foglio per impostazione predefinita. */
  constructor(host?: HTMLElement | string, options: WorkbookOptions = {}) {
    const sheetCount = options.sheetCount ?? 1;
    count(sheetCount);
    this.options = new Proxy(Object.assign(clone(workbookDefaults), options), {
      set: (target, key, value) => {
        Reflect.set(target, key, value);
        if (key === 'referenceStyle' || key === 'allowDynamicArray')
          this.calc?.optionsChanged();
        if (key === 'calculationMode') this.applyCalculationMode();
        this.invalidateLayout();
        return true;
      },
    });
    delete this.options.sheetCount;
    if (typeof host === 'string') {
      const element =
        typeof document === 'undefined' ? null : document.getElementById(host);
      if (!element) throw new Error(`Workbook host not found: ${host}`);
      this.host = element;
    } else this.host = host;
    if (this.host) {
      this.addedHostClass = !this.host.classList.contains('sheetsmith-host');
      this.host.classList.add('sheetsmith-host');
      // Trial parity (TASK 53 item 2): the trial marks the host with `gc-no-user-select` and an
      // inline `overflow: visible`; see src/features/host-markers.ts for the measurements.
      attachHostMarkers(this.host);
      // `GC.Spread.Sheets.findControl(host)` resolves the outermost host element
      // (trial probe core46q); first registration wins, like the trial `twoWb:"first"`.
      registerWorkbookHost(this.host, this);
    }
    this.calc = new CalcEngine(this);
    this.applyCalculationMode();
    this.manager = new CommandManager(this);
    // Built-in `GC.Spread.Sheets.Commands` constants (TASK 44): registered at
    // workbook level so `commandManager().execute({ cmd })` works headless;
    // the interactive view re-registers the names it owns (navigation, Delete,
    // Ctrl+Z, ...) when a renderer is attached.
    for (const [name, command] of Object.entries(commandConstants))
      this.manager.register(name, command);
    for (const [name, command] of Object.entries(tableSheetCommands))
      this.manager.register(name, command);
    this.setSheetCount(sheetCount);
    this.events.unbindAll();
    if (this.host && typeof CanvasRenderingContext2D !== 'undefined') {
      this.renderer = new WorkbookRenderer(this, this.host);
      this.batch.onInvalidate = (layout) => this.renderer?.schedule(layout);
    }
    if (this.host)
      this.touchToolStrip = createWorkbookTouchToolStrip(this, this.host);
  }
  _renderer(): WorkbookRenderer | undefined {
    return this.renderer;
  }
  _formulaFunctionNames(sheet: Worksheet): string[] {
    return this.calc?.formulaFunctionNames(sheet) ?? [];
  }
  _calcEngine(): CalcEngine | undefined {
    return this.calc;
  }
  /** Richiede esplicitamente il calcolo, anche quando il calcolo automatico è disabilitato. */
  calculate(type = 0, address?: string): void {
    this.calc?.calculate(type, address);
  }
  addCustomFunction(fn: import('./calc/functions-api.ts').CalcFunction): void {
    assertCustomFunction(fn);
    this.calc?.addFunction(fn);
  }
  getCustomFunction(name: string): unknown {
    // The trial's workbook getter only sees workbook-scope registrations.
    return this.calc?.getWorkbookFunction?.(name);
  }
  removeCustomFunction(name: string): void {
    this.calc?.removeCustomFunction?.(name);
  }
  clearCustomFunctions(): void {
    this.calc?.clearFunctions?.();
  }
  /**
   * Registers a SparklineEx instance. Its `createFunction()` result becomes
   * callable from formulas (the trial keeps these registrations out of the
   * workbook custom-function table). `removeSparklineEx` takes the function or
   * type name.
   */
  addSparklineEx(sparklineEx: SparklineExObject): void {
    registerWorkbookSparkline.call(this, sparklineEx);
  }
  removeSparklineEx(name: string): void {
    unregisterWorkbookSparkline.call(this, name);
  }
  /** The registered SparklineEx whose formula value paints this cell. */
  _sparklineFor(name: string): SparklineExObject | undefined {
    return registeredSparklineFor(this, name);
  }
  /**
   * The other workbooks this workbook's formulas read. Without the detail flag
   * the trial answers only `{ name, filePath }`; with it each entry also lists
   * the reading cell (`target`) and the range it reads (`source`).
   */
  getExternalReferences(includeItemDetail?: boolean): {
    name: string;
    filePath: string;
    items?: {
      target: { row: number; col: number; sheetName: string };
      source: {
        row: number;
        col: number;
        rowCount: number;
        colCount: number;
        sheetName: string;
      };
    }[];
  }[] {
    return this.externalRefs.entries().map((entry) => ({
      name: entry.name,
      filePath: entry.path,
      ...(includeItemDetail
        ? {
            items: entry.items.map((item) => ({
              target: { ...item.target },
              source: { ...item.source },
            })),
          }
        : {}),
    }));
  }
  /**
   * Loads values for a referenced workbook. `linkInfo` is either the workbook
   * name or a `{ name: sheetPayloads }` map; a sheet payload is a rectangular
   * array of values or a sparse `{ row: { column: value } }` map. With
   * `isMergeUpdate` the cells the payload does not mention keep their values.
   */
  updateExternalReference(
    linkInfo: string | Record<string, unknown>,
    data?: object,
    filePath?: string,
    isMergeUpdate?: boolean,
  ): void {
    loadExternalReference.call(this, linkInfo, data, filePath, isMergeUpdate);
  }
  /** Calculation-side accessor of the external reference record. */
  _externalReferences(): ExternalReferenceStore {
    return this.externalRefs;
  }
  /** Cells the calculation engine currently treats as a circular reference. */
  getCircularReference(): CellsInfo[] {
    return this.calc?.circularReferences() ?? [];
  }
  /**
   * Restituisce la prima cella corrispondente nell'intervallo inclusivo degli indici dei fogli, visitandoli nell'ordine del workbook.
   * Un intervallo non valido restituisce un risultato senza corrispondenze; una condizione null o assente restituisce null a runtime.
   */
  search(searchCondition: SearchCondition): SearchResult {
    // Null input returns null at runtime despite the public non-null SearchResult signature.
    if (searchCondition === undefined || searchCondition === null)
      return null as unknown as SearchResult;
    return searchWorkbook(this, searchCondition);
  }
  /**
   * Resolves after the calculation service has no pending work left.
   * The trial resolves with `undefined`; calculations are synchronous in our
   * engine, so the promise settles on the next microtask after the flush.
   */
  waitForAllCalculations(): Promise<void> {
    const engine = this.calc;
    return new Promise<void>((resolve) => {
      queueMicrotask(() => {
        try {
          // Flush what the calculation service still has queued. The trial does
          // not restart finished work: an iterative cycle keeps its value.
          if (engine && engine.pending.length) engine.recalculate();
        } catch {
          // A failing recalculation must not reject the wait.
        }
        resolve();
      });
    });
  }
  private assertAlive(): void {
    if (this.destroyed) throw new Error('Workbook has been destroyed');
  }
  /**
   * The trial writes a boolean `isSelected` into every sheet whenever the active
   * sheet changes, so a raw value stored with `isSelected(1)` is replaced by the
   * real selection state on the next sheet switch.
   */
  private _syncSheetSelection(): void {
    const active = this.sheets[this.active];
    for (const sheet of this.sheets)
      sheet.settings.isSelected = sheet === active;
  }
  /** Elemento host; a runtime è undefined se il workbook è stato creato senza host. */
  getHost(): HTMLElement {
    return this.host!;
  }
  private dataManagerInstance = new DataManager();
  /** Restituisce il registro dati del workbook condiviso dai suoi TableSheet. */
  dataManager(): DataManager {
    return this.dataManagerInstance;
  }
  /** The sheet tabs in strip order. */
  private tabSheets(): SheetTab[] {
    return this.sheets.filter(isTabSheet);
  }
  /**
   * Adds a sheet tab (`TableSheet`, `GanttSheet` or `ReportSheet`) at tab index
   * `index` and returns it. The trial keeps the tab collection separate from
   * the worksheets: `index` counts sheet tabs, not the sheet strip, and the new
   * tab only becomes the active entry when no sheet tab was active before.
   */
  addSheetTab(index: number, name: string, type: number): Worksheet {
    return insertSheetTab.call(this, index, name, type);
  }
  /** The sheet tab at `index` (or with this name), `null` when there is none. */
  getSheetTab(indexOrName: number | string): SheetTab | null {
    const tabs = this.tabSheets();
    if (typeof indexOrName === 'number')
      return indexOrName >= 0 && indexOrName < tabs.length
        ? tabs[indexOrName]
        : null;
    return (
      tabs.find(
        (sheet) =>
          sheet.name().toLowerCase() === String(indexOrName).toLowerCase(),
      ) ?? null
    );
  }
  /** Number of sheet tabs; worksheets are not sheet tabs (trial `getSheetTabCount`). */
  getSheetTabCount(): number {
    return this.tabSheets().length;
  }
  /** Index of the named sheet tab in the tab collection, `null` for worksheets and unknown names. */
  getSheetTabIndex(name: string): number {
    const index = this.tabSheets().findIndex(
      (sheet) => sheet.name().toLowerCase() === String(name).toLowerCase(),
    );
    // The trial answers `null` here, although the declaration types the result as a number.
    return index < 0 ? (null as unknown as number) : index;
  }
  /** Position of the named worksheet or sheet tab in the sheet strip, -1 when it is unknown. */
  getSheetPosition(name: string): number {
    return this.sheets.findIndex(
      (sheet) => sheet.name().toLowerCase() === String(name).toLowerCase(),
    );
  }
  /**
   * Moves the named worksheet or sheet tab to position `target` of the sheet
   * strip. Like the trial, worksheets and sheet tabs share the strip positions,
   * and the answer is `true` only when something actually moved: unknown names,
   * positions outside the strip and the position the entry already has all
   * answer `false`.
   */
  changeSheetPosition(name: string, target: number): boolean {
    return moveSheetPosition.call(this, name, target);
  }
  /**
   * The active sheet tab: the tab object when a sheet tab is active, `undefined`
   * when a worksheet is active and the workbook has sheet tabs, `null` when it
   * has none (trial `getActiveSheetTab`).
   */
  getActiveSheetTab(): SheetTab | null | undefined {
    const active = this.sheets[this.active];
    if (isTabSheet(active)) return active;
    return this.tabSheets().length ? undefined : null;
  }
  /** Index of the active sheet tab in the tab collection, -1 while a worksheet is active. */
  getActiveSheetTabIndex(): number {
    const active = this.sheets[this.active];
    if (!isTabSheet(active)) return -1;
    return this.tabSheets().indexOf(active);
  }
  /**
   * Makes the sheet tab at `indexOrName` the active entry of the sheet strip.
   * Invalid indexes and unknown names do nothing (trial `setActiveSheetTab`).
   */
  setActiveSheetTab(indexOrName: number | string): void {
    activateSheetTab.call(this, indexOrName);
  }
  /**
   * Removes every sheet tab, keeping the worksheets (trial `clearSheetTabs`).
   * The trial leaves no active entry behind; ours re-activates the first
   * remaining worksheet because our renderer always needs an active sheet.
   */
  /**
   * Gets or sets the table theme new tables use. With no argument the current
   * default is answered: `undefined` until a name is set, and `null` after a name
   * that resolves to no theme (`defaultTableTheme('nope1')` in the trial answers
   * `null` from then on). A name resolves case-insensitively against the built-in
   * `TableThemes` first and the workbook's `customTableThemes` second; a
   * non-string argument fails inside the trial, which lower-cases it.
   */
  defaultTableTheme(): TableTheme | null | undefined;
  defaultTableTheme(themeName: string): TableTheme | null;
  defaultTableTheme(themeName?: string): TableTheme | null | undefined {
    if (themeName === undefined) return this.defaultTheme;
    const name = themeName.toLowerCase();
    const found = themeByName(name) ?? this.customTableThemes.get(name);
    this.defaultTheme = found ?? null;
    // TASK 97 CH-2 (trial probe 2026-11-23, core with the tablesheet feature):
    // setting answers the resolved theme object, not undefined.
    return this.defaultTheme;
  }
  clearSheetTabs(): void {
    clearWorkbookSheetTabs.call(this);
  }
  removeSheetTab(indexOrName: number | string): void {
    removeWorkbookSheetTab.call(this, indexOrName);
  }
  /** Recupera il foglio all’indice da zero; restituisce undefined se manca, oppure null dopo la distruzione. */
  getSheet(index: number): Worksheet {
    // TASK 127 (`.probe/t127` post-destroy matrix): after destroy() the reference returns null
    // from its sheet getters instead of throwing, so app cleanup paths that still hold the
    // workbook reference do not crash. Mutating APIs (add/removeSheet, fromJSON, ...) still fail.
    if (this.destroyed) return null as unknown as Worksheet;
    return this.sheets[index]!;
  }
  getSheetCount(): number {
    return this.sheets.length;
  }
  /**
   * Stampa il foglio all’indice `sheetIndex` tramite la stampa del browser, oppure
   * tutti i fogli con visible() !== 0 se l’indice è omesso (attualmente include veryHidden).
   */
  print(sheetIndex?: number): void {
    printWorkbook(this, sheetIndex);
  }
  /**
   * Esporta le pagine di stampa in un PDF vettoriale e passa i byte a
   * `successCallback` come blob `application/pdf` (API pubblica
   * `Workbook.savePDF`). Se ometti `sheetIndex` esporta i fogli con visible() !== 0
   * (attualmente include veryHidden);
   * `options` popola il dizionario Info del documento. Gli errori sono segnalati
   * tramite `errorCallback` con `{ errorCode, errorMessage }`.
   */
  savePDF(
    successCallback: (blob: Blob) => void,
    errorCallback?: (error: {
      errorCode: number;
      errorMessage: string;
    }) => void,
    options?: SavePdfOptions,
    sheetIndex?: number,
  ): void {
    saveWorkbookPdf(this, successCallback, errorCallback, options, sheetIndex);
  }
  /** Cerca un foglio per nome esatto, distinguendo maiuscole e minuscole; restituisce undefined se non lo trova. */
  getSheetFromName(name: string): Worksheet {
    // TASK 115 black-box probe (official trial 19.2.5, live Designer page, 2026-11-25):
    // the lookup is CASE-SENSITIVE (`getSheetFromName('DATA')` for a `Data` sheet returns
    // undefined) and a missing name yields undefined — never throws.
    if (typeof name !== 'string') return undefined as unknown as Worksheet;
    return this.sheets.find((s) => s.name() === name) as Worksheet;
  }
  /** Restituisce l’indice da zero del foglio con il nome esatto (maiuscole e minuscole incluse); null a runtime se non lo trova. */
  getSheetIndex(name: string): number {
    // TASK 115 black-box probe (official trial 19.2.5, live Designer page, 2026-11-25):
    // only an exact-case sheet-name string resolves; every other argument — a missing
    // name, a Worksheet instance, a number, undefined — returns null (not -1) and never
    // throws. Typed `number` because the official d.ts declares it so; the runtime
    // contract (null) is what user code observes.
    if (typeof name !== 'string') return null as unknown as number;
    const index = this.sheets.findIndex((s) => s.name() === name);
    return index >= 0 ? index : (null as unknown as number);
  }
  /**
   * Rebase the sheet-name counter on fromJSON (TASK 81, live-trial probe 2026-11-20).
   * The trial counter restarts at the number of loaded sheets (baseline 1): a
   * `[Data]` workbook names the next sheet `Sheet2`, `[Data, Sheet2, Sheet5]` names it
   * `Sheet4` (the `addSheet` loop then skips the names already loaded), and `[Alpha,
   * Beta]` names it `Sheet3`. The live-workbook monotonic rule (names continue after
   * deletions) is untouched — only `fromJSON` rebases.
   */
  private _rebaseSheetNameCounter(): void {
    this.nameCounter = Math.max(1, this.sheets.length);
  }
  /** Inserisce un foglio all’indice da zero, creandone uno se non viene passato. */
  addSheet(index?: number, sheet?: Worksheet): void {
    insertWorksheet.call(this, index, sheet);
  }
  /** Rimuove il foglio all’indice da zero nella raccolta. */
  removeSheet(index: number): void {
    removeWorksheet.call(this, index);
  }
  setSheetCount(value: number): void {
    resizeSheetCollection.call(this, value);
  }
  clearSheets(): void {
    this.setSheetCount(0);
  }
  /** The DOM element hosting this workbook (same name the trial exposes). */
  get el(): HTMLElement | undefined {
    return this.host;
  }
  /**
   * Hit-tests workbook-relative pixels (like the trial's `Workbook#hitTest`).
   * Returns `worksheetHitInfo` (with `hitTestType`: 0 corner, 1 colHeader, 2 rowHeader, 3 viewport),
   * `floatingObjectHitInfo`/`shapeHitInfo` for charts/shapes/pictures and `tabStripHitInfo` for sheet tabs.
   */
  hitTest(x: number, y: number): JsonRecord {
    return hitTestWorkbook.call(this, x, y);
  }
  getActiveSheet(): Worksheet {
    return this.getSheet(this.active);
  }
  getActiveSheetIndex(): number {
    return this.active;
  }
  /** Attiva il foglio per nome esatto; usa setActiveSheetIndex per le posizioni numeriche. */
  setActiveSheet(sheet: string): void {
    // TASK 158 trial parity: the trial activates by sheet NAME only — a Worksheet
    // object or an index is silently ignored (`.probe/t158/probe-sas.js`).
    const index = typeof sheet === 'string' ? this.getSheetIndex(sheet) : -1;
    if (index >= 0) this.setActiveSheetIndex(index);
  }
  /** Attiva il foglio all’indice da zero, emettendo gli eventi pubblici di cambio del foglio attivo. */
  setActiveSheetIndex(index: number): void {
    this._setActiveSheetIndex(index, false);
  }
  /**
   * TASK 138 (battery `n-ctrl-page-down`/`n-ctrl-page-up`, Windows): the Ctrl+PageUp/PageDown
   * KEYBOARD sheet switch changes the active sheet on the trial WITHOUT the public
   * `ActiveSheetChanging`/`ActiveSheetChanged` pair (verified live: the sheet switches, both
   * handlers stay silent). The public API keeps firing them (`batt6` in TASK 134).
   */
  _setActiveSheetIndex(index: number, silent: boolean): void {
    activateWorksheet.call(this, index, silent);
  }
  /** Legge o imposta l’indice da zero del foglio attivo; il setter restituisce questo workbook. */
  activeSheetIndex(): number;
  activeSheetIndex(value: number): this;
  activeSheetIndex(value?: number): number | this {
    if (value === undefined) return this.active;
    this.setActiveSheetIndex(value);
    return this;
  }
  /** Legge o imposta l’indice del primo foglio visibile nella barra delle schede; i valori non validi vengono riportati a zero. */
  startSheetIndex(): number;
  startSheetIndex(value: number): this;
  startSheetIndex(value?: number): number | this {
    if (value === undefined) return this.start;
    // The trial keeps an out-of-range index as 0 rather than clamping it to the last sheet.
    this.start =
      Number.isInteger(value) && value >= 0 && value < this.sheets.length
        ? value
        : 0;
    this.repaint();
    return this;
  }
  changeSheetIndex(name: string, index: number): boolean {
    return moveWorksheetIndex.call(this, name, index);
  }
  addNamedStyle(style: Style): void {
    if (typeof style.name !== 'string' || !style.name)
      throw new Error('Named style requires a name');
    this.namedStyles.set(style.name.toLowerCase(), style);
    for (const sheet of this.sheets) sheet._formatterEpoch++;
  }
  getNamedStyle(name: string): Style {
    return this.namedStyles.get(name.toLowerCase())!;
  }
  getNamedStyles(): Style[] {
    return [...this.namedStyles.values()];
  }
  removeNamedStyle(name: string): void {
    this.namedStyles.delete(name.toLowerCase());
    for (const sheet of this.sheets) sheet._formatterEpoch++;
  }
  /**
   * Workbook theme defaults (TASK 46 item 2): getter returns the registered theme object,
   * setter accepts a theme instance or a registered theme name. The trial core does not
   * expose these members at runtime; they appear once the pivot/slicer add-ons attach, so
   * the semantics here follow the public d.ts contract (see docs/STATUS.md).
   */
  defaultPivotTableTheme(): PivotTableTheme | undefined;
  defaultPivotTableTheme(themeName: string | PivotTableTheme | null): void;
  defaultPivotTableTheme(
    value?: string | PivotTableTheme | null,
  ): PivotTableTheme | undefined | void {
    if (value === undefined) return this._resolvedDefaultThemes().pivot;
    this._defaultThemes.pivot = value === null ? undefined : value;
  }
  defaultSlicerTheme(): SlicerStyle | undefined;
  defaultSlicerTheme(themeName: string | SlicerStyle | null): void;
  defaultSlicerTheme(
    value?: string | SlicerStyle | null,
  ): SlicerStyle | undefined | void {
    if (value === undefined) return this._resolvedDefaultThemes().slicer;
    this._defaultThemes.slicer = value === null ? undefined : value;
  }
  defaultTimelineTheme(): TimelineStyle | undefined;
  defaultTimelineTheme(themeName: string | TimelineStyle | null): void;
  defaultTimelineTheme(
    value?: string | TimelineStyle | null,
  ): TimelineStyle | undefined | void {
    if (value === undefined) return this._resolvedDefaultThemes().timeline;
    this._defaultThemes.timeline = value === null ? undefined : value;
  }
  /** Resolved theme objects for serialization and the getters (TASK 46). */
  private _resolvedDefaultThemes(): {
    pivot?: PivotTableTheme;
    slicer?: SlicerStyle;
    timeline?: TimelineStyle;
  } {
    return resolvedDefaultThemes.call(this);
  }
  /**
   * Print pagination information (TASK 46): `pageInfo(index)` returns
   * `{ pages: [{ row, column, rowCount, columnCount }] }` for one sheet; without an
   * argument the trial answers with the per-sheet objects of the whole workbook.
   */
  pageInfo(sheetIndex?: number): unknown {
    if (sheetIndex === undefined)
      return this.sheets.map((sheet) => ({ pages: sheetPageInfos(sheet) }));
    if (
      !Number.isSafeInteger(sheetIndex) ||
      sheetIndex < 0 ||
      sheetIndex >= this.getSheetCount()
    )
      // Trial message (verbatim, including the double space): 'Invalid  sheet index.'
      throw new Error('Invalid  sheet index.');
    return { pages: sheetPageInfos(this.getSheet(sheetIndex)) };
  }
  /**
   * Registra il callback per le richieste AI o l’ambiente usato dalle funzionalità assistite da AI
   * (TASK 46, punto 5). Il componente di riferimento (v19.2.5) non ha un servizio AI offline
   * e non espone `injectAI` a runtime; la libreria memorizza la configurazione senza inviare
   * richieste, riproducendo il comportamento offline (vedi docs/STATUS.md).
   * @remarks Parziale: solo registrazione; le richieste AI non sono implementate.
   * @throws {TypeError} Se l’argomento non è una funzione o un oggetto non nullo.
   */
  injectAI(callbackOrEnv: AIRequestCallbackLike | AIEnvironmentLike): void {
    if (
      typeof callbackOrEnv === 'function' ||
      (callbackOrEnv !== null &&
        typeof callbackOrEnv === 'object' &&
        callbackOrEnv !== undefined)
    ) {
      this._aiSettings = callbackOrEnv;
      return;
    }
    throw new TypeError(
      'injectAI expects an AIRequestCallback function or an IAIEnvironment object.',
    );
  }
  addCustomName(
    name: string,
    formula: string,
    baseRow: number,
    baseCol: number,
    comment?: string,
    isReadOnly?: boolean,
  ): void {
    registerWorkbookName.call(
      this,
      name,
      formula,
      baseRow,
      baseCol,
      comment,
      isReadOnly,
    );
  }
  getCustomName(name: string): NameInfo {
    return this.names.get(name.toLowerCase())!;
  }
  getCustomNames(): NameInfo[] {
    return [...this.names.values()];
  }
  removeCustomName(name: string): void {
    this.names.delete(name.toLowerCase());
    this.calc?.namesChanged();
  }
  clearCustomNames(): void {
    this.names.clear();
    this.calc?.namesChanged();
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
  _emit(type: string, info: EventInfo): void {
    this.events.emit(type, info);
  }
  _hasEvent(type: string): boolean {
    return this.events.has(type);
  }
  _isEventSuspended(): boolean {
    return this.events.depth > 0;
  }
  /** Sospende l’emissione degli eventi del workbook fino alle corrispondenti chiamate a resumeEvent. */
  suspendEvent(): void {
    this.events.depth++;
  }
  /** Rilascia una sospensione degli eventi; gli eventi soppressi non vengono emessi nuovamente. */
  resumeEvent(): void {
    this.events.depth = Math.max(0, this.events.depth - 1);
  }
  /** Rinvia il ridisegno del workbook e dei fogli; supporta sospensioni annidate. */
  suspendPaint(): void {
    this.batch.paint++;
  }
  /** Rilascia una sospensione del rendering, eseguendo i ridisegni in attesa al termine dell’ultima sospensione. */
  resumePaint(): void {
    this.batch.paint = Math.max(0, this.batch.paint - 1);
    if (!this.batch.paint) {
      for (const sheet of this.sheets) sheet._flushPaint();
      this.batch.flush();
    }
  }
  isPaintSuspended(): boolean {
    return this.batch.paint > 0;
  }
  /**
   * TASK 159 (trial probe `.probe/f159/cm.mjs`, both sides): `options.calculationMode = manual (1)`
   * stops edits from recalculating until `calculate()` (the engine keeps the dirty marks); Partial (2)
   * behaves like Automatic; leaving Manual does not recalculate by itself.
   */
  private applyCalculationMode(): void {
    this.calc?.setManual(this.options.calculationMode === 1);
  }
  /** Rinvia il ricalcolo; il parametro ignoreDirty non è implementato. */
  suspendCalcService(_ignoreDirty = false): void {
    this.batch.calc++;
  }
  /** Rilascia una sospensione del calcolo; l’ultima ripresa esegue il lavoro in attesa oppure ricalcola tutti i fogli. */
  resumeCalcService(recalcAll = false): void {
    this.batch.calc = Math.max(0, this.batch.calc - 1);
    if (!this.batch.calc)
      for (const sheet of this.sheets) sheet._resumeWorkbookCalc(recalcAll);
  }
  _isCalcSuspended(): boolean {
    return this.batch.calc > 0;
  }
  _isUndoing(): boolean {
    return !this.history.recording;
  }
  /** Dispatcher dei comandi condiviso dal workbook; usa i comandi per le operazioni che richiedono lo storico. */
  commandManager(): CommandManager {
    return this.manager;
  }
  /** Accede allo storico dei comandi del workbook, non allo storico di ogni scrittura diretta nel modello. */
  undoManager(): UndoManager {
    return this.history;
  }
  refresh(): void {
    this.invalidateLayout();
  }
  invalidateLayout(): void {
    if (!this.destroyed) this.batch.invalidate(true);
  }
  repaint(): void {
    if (!this.destroyed) this.batch.invalidate();
  }
  _onInvalidate(callback: (layout: boolean) => void): void {
    this.batch.onInvalidate = callback;
  }
  /**
   * Gets or sets the control `Actions.selectNextControl` focuses when the sheet
   * has no next control cell (trial probe `wb:nextcontrol-cmd`: a stored element
   * is focused and the `select*Control` commands report the focus attempt).
   */
  nextControl(value?: HTMLElement): HTMLElement | Workbook | undefined {
    if (value === undefined) return this._nextControlEl;
    this._nextControlEl = value;
    return this;
  }
  previousControl(value?: HTMLElement): HTMLElement | Workbook | undefined {
    if (value === undefined) return this._previousControlEl;
    this._previousControlEl = value;
    return this;
  }
  /** Focuses a `nextControl`/`previousControl` element; true when it had the focus method called. */
  _focusWorkbookControl(direction: number): boolean {
    const element =
      direction > 0 ? this._nextControlEl : this._previousControlEl;
    if (!element || typeof element.focus !== 'function') return false;
    element.focus();
    return true;
  }
  focus(focusIn = true): void {
    if (focusIn) (this.renderer?.root ?? this.host)?.focus();
    else this.host?.blur();
  }
  /**
   * Serializza il workbook ed elabora i valori calcolati in attesa.
   * @remarks Non implementato: le opzioni saveAsView, rowHeadersAsFrozenColumns, columnHeadersAsFrozenRows,
   * includeAutoMergedCells, saveR1C1Formula e saveExternalSourcePivotCache.
   */
  toJSON(options: SerializationOptions = {}): JsonRecord {
    const result = workbookJSONBase.call(this, options);
    const doneTables = serializePlainSheets.call(this, result, options);
    const tableSheetCount = serializeTableSheets.call(this, result, options);
    serializeDataManager.call(this, result, tableSheetCount);
    serializeWorkbookFeatures.call(this, result, options);
    return finalizeWorkbookJSON.call(this, result, doneTables);
  }
  /**
   * Sostituisce il contenuto del workbook con il documento serializzato passato, ricostruendo lo stato del calcolo.
   * @remarks Non implementato: frozenColumnsAsRowHeaders, frozenRowsAsColumnHeaders e incrementalLoading.
   */
  async fromJSON(data: object, options: JsonRecord = {}): Promise<void> {
    this.assertAlive();
    for (const key of [
      'frozenColumnsAsRowHeaders',
      'frozenRowsAsColumnHeaders',
      'incrementalLoading',
    ])
      if (options[key]) notImplemented(`Workbook.fromJSON(${key})`);
    const json = object(data);
    /* Trial (TASK 75 sweep): loading a document resets the workbook to its serialised
     * calculation mode — a calc service suspended by an earlier command must not stay
     * suspended (that left dependent values stale after the Designer reloaded). */
    this.batch.calc = 0;
    this.suspendPaint();
    this.suspendEvent();
    // TASK 128: Worksheet.fromJSON rebuilds the calc graph for a single replaced sheet;
    // inside a whole-workbook load the sheets are replaced one by one and the single
    // `calc.loadFormulas()` at the end of this method does the work instead.
    this._jsonLoading = true;
    /* TASK 144 (battery `pasteAll`/`openPasteSpecialDialog`): the trial's pending paste
     * buffer does not survive a workbook load — after `fromJSON` a `pasteAll` finds
     * nothing and a bare `openPasteSpecialDialog` opens no dialog. Our buffer lives on
     * the (persistent) view interaction, so the load must drop it explicitly — BEFORE
     * the teardown below (a repaint triggered while the sheets are already detached
     * reads `getActiveRowIndex` off the dead active sheet). */
    this._renderer?.()?.interaction?._abandonEditing?.();
    this._renderer?.()?.interaction?._clearClipboard?.();
    try {
      resetWorkbookFromJSON.call(this, json);
      const importedViewSorts = new WeakMap<View, unknown[]>();
      const importedViewExtras = new WeakMap<View, ImportedViewExtras>();
      for (const entry of list(object(json.dataManager).tables)) {
        const settings = object(entry);
        const table = this.dataManagerInstance.addTable(
          String(settings.name),
          object(settings.dataSourceOption),
        );
        if (!list(settings.views).length) {
          // Inline-data tables need one fetch so their rows are readable.
          // Fire-and-forget: sheet restore stays synchronous; the repaint when
          // the rows land is scheduled by the fetch callback.
          try {
            void Promise.resolve(table.fetch()).then(() => this.repaint());
          } catch {
            /* ignore */
          }
        }
        for (const rawView of list(settings.views)) {
          const viewSettings = object(rawView);
          // View columns are imported verbatim from the serialized array.
          const view = table.addView(
            String(viewSettings.name),
            list(viewSettings.columns) as Record<string, unknown>[],
          );
          await view.fetch();
          if (Array.isArray(viewSettings.sortInfo))
            importedViewSorts.set(view, viewSettings.sortInfo);
          importedViewExtras.set(view, {
            groups: Array.isArray(viewSettings.groupInfo)
              ? viewSettings.groupInfo
              : undefined,
            pinnedRows: Array.isArray(viewSettings.pinnedRows)
              ? viewSettings.pinnedRows
              : undefined,
            pinnedColumns: Array.isArray(viewSettings.pinnedColumns)
              ? viewSettings.pinnedColumns
              : undefined,
            // Keep incoming filter records intact, including condition-only entries.
            filters: Array.isArray(viewSettings.filterInfo)
              ? (viewSettings.filterInfo as { field: string; value: unknown }[])
              : undefined,
          });
        }
      }
      const sheetEntries = [
        ...Object.entries(object(json.sheets)).map(([name, raw]) => ({
          name,
          raw,
          table: false,
        })),
        ...Object.entries(object(json.sheetTabs)).map(([name, raw]) => ({
          name,
          raw,
          table: true,
        })),
      ].sort(
        (a, b) =>
          Number(object(a.raw).index ?? 0) - Number(object(b.raw).index ?? 0),
      );
      // Pivot slicers restore their binding/selection from this section once
      // the pivot tables themselves have been rebuilt (see _restorePivotTables).
      this._pendingPivotSlicerCaches = Array.isArray(json.slicerCaches)
        ? json.slicerCaches
        : [];
      for (const { name, raw, table } of sheetEntries) {
        const settings = sheetSettingsFromJSON(raw, options);
        const sheet = table ? new TableSheet(name) : new Worksheet(name);
        sheet._attach(this);
        sheet.fromJSON(settings);
        if (sheet instanceof TableSheet) {
          restoreTableSheet.call(
            this,
            sheet,
            settings,
            importedViewSorts,
            importedViewExtras,
          );
        }
        this.sheets.push(sheet);
      }
      restoreWorkbookFeatures.call(
        this,
        json,
        options,
        Boolean(sheetEntries.length),
      );
      restoreExtraMetadata.call(this, json);
      this._jsonLoading = false;
      this.calc?.loadFormulas();
      this.invalidateLayout();
    } finally {
      this._jsonLoading = false;
      this.resumeEvent();
      this.resumePaint();
      // TASK 160 (both-sides probe `t160-editor.json`): after a workbook reseed the trial's
      // formula bar / status bar immediately show the NEW sheet state (bar text 'old', status
      // Ready). The load announces no public events, so the host UI learns through this hook —
      // the Designer installs `workbookReloaded` and re-renders.
      // The Designer adds this optional hook dynamically, outside the public Workbook type.
      (
        this as unknown as { _hooks?: { workbookReloaded?: () => void } }
      )._hooks?.workbookReloaded?.();
    }
  }
  /** Rebuild `sheet.pivotTables` from the serialized trial-shape entries. */
  private _restorePivotTables(json: Record<string, unknown>): void {
    restorePivotTables.call(this, json);
  }
  /** Rilascia l’integrazione con l’host e il modello; puoi chiamarlo più volte in sicurezza. Non riutilizzare un workbook distrutto. */
  destroy(): void {
    destroyWorkbook.call(this);
  }
}
// `touchToolStrip` is a declared data property: the coverage report reads its
// descriptor from the prototype, the hosted constructor shadows it with the
// real strip (see the member doc above).
// The lazy manager/data properties of the official Workbook contract: the
// constructors own the real values on every instance; these prototype accessors
// give each declared member its own descriptor (TASK 105, same pattern as
// `Range.row`), so no `NotImplemented` fallback is installed for Workbook.
instanceProperties(
  Workbook,
  'collaboration',
  'contextMenu',
  'customPivotTableThemes',
  'customSlicerThemes',
  'customTableThemes',
  'customTimelineThemes',
  'docProps',
  'name',
  'namedCellTemplates',
  'options',
  'scenarioManager',
  'sheets',
  'sheetTabStyles',
  'touchToolStrip',
);

/** Structural aliases for injectAI's contract types (TASK 46; the d.ts types are ambient). */
type AIRequestCallbackLike = (...args: unknown[]) => unknown;
type AIEnvironmentLike = Record<string, unknown>;
