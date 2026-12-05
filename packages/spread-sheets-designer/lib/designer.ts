import type { DesignerConfigProviderTheme } from './config-provider-theme.ts';
import { createRoot, type Root } from 'react-dom/client';
import type {
  CommandState,
  ICommand,
  IDialogTemplate,
  IDesignerConfig,
  ITheme,
  MessageBoxIcon,
  MessageBoxButtons,
} from './types.ts';
import type {
  CommentUiFacade,
  ContextMenuState,
  DialogData,
  DialogErrorCallback,
  DialogState,
  DialogSuccessCallback,
  DialogValidCallback,
  DrawTool,
  MessageBoxCallback,
  MessageBoxState,
  SaveFileDialogState,
  SaveFileResult,
  DesignerApi,
  DesignerEventHandler,
  DesignerEvents,
  ClipboardData,
  RibbonMenuState,
  DockPane,
} from './designer-api.ts';
import { CommandNames, TemplateNames } from './names-generated.ts';
import {
  activateDockPane as activateDockPaneHelper,
  dockPaneVisible,
  dockStackOpen,
  setDockPane as setDockPaneHelper,
} from './dock-panes.ts';
import { DefaultConfig, ToolBarModeConfig } from './config.ts';
import { mergeConfig } from './config-merge.ts';
import { defaultTheme } from './theme-default.ts';
import { getResources, messageText } from './resolve.ts';
import { activeSheet } from './commands/actions.ts';
import { selectedShapes as insertSelectedShapes } from './commands/insert.ts';
import {
  shapesOf,
  type DesignerShape,
  type GCRoot,
  type Style,
  type Workbook,
  type Worksheet,
} from './core-internals.ts';
import type { GC } from '@mescius/spread-sheets';
import { registerBuiltinTemplates } from './dialogs/templates.ts';
import { type SortLevel } from './data-engine.ts';
import { type SettingValue } from './settings-model.ts';
import { FindReplaceController } from './find.ts';
import { DialogHost } from './dialogs/DialogHost.tsx';
import {
  emitDesignerEvent,
  getActive,
  getTemplate,
  registerTemplate,
  setActiveDesigner,
} from './designer-registry.ts';
import {
  executeDesignerBuiltin,
  executeDesignerCommand,
  executeDesignerSpecial,
} from './designer-commands.ts';
import {
  computeCommandState,
  commitDesignerReference,
  getDesignerSelectionInfo,
  searchDesignerCommands,
} from './designer-state.ts';
import { bindDesignerWorkbookEvents } from './designer-events.ts';
import {
  createCustomCellStyle,
  showCellTagDialog,
  showConvertTableDialog,
  showCornerTag,
  showCreateCellTemplateDialog,
  showDefaultValueDialog,
  showDeleteCellsDialog,
  showFormatCells,
  showHeaderTag,
  showHeadersDialog,
  startNewCellStyleFormat,
  showInsertCellsDialog,
  showNewCellStyleDialog,
  showOutlineColumnDialog,
  showPasteSpecial,
  showRichTextDialog,
  showTransformCells,
} from './designer-dialogs.ts';
import {
  addCellState,
  clearPivotStyleElement,
  clearTableStyleElement,
  clearTableStyleOfSelection,
  deletePivotTheme,
  duplicatePivotTheme,
  setDefaultPivotTheme,
  editCellStateStyle,
  editPivotStyleElement,
  editTableStyleElement,
  pivotThemeDraft,
  pickCellStateRange,
  removeCellState,
  showManageCellStatesDialog,
  showNewPivotTableStyleDialog,
  showNewTableStyleDialog,
  type CellStatesDraft,
  type PivotStyleDraft,
} from './designer-custom-styles.ts';
import {
  deleteConditionalRule,
  duplicateConditionalRule,
  editConditionalRule,
  editConditionalRuleStyle,
  moveConditionalRule,
  newConditionalRule,
  pickConditionalQuickRuleStyle,
  refreshConditionalRuleManager,
  showNewFormattingRule,
  showQuickConditionalRule,
  showRuleManagerDialog,
  toggleConditionalRuleStop,
  type ConditionalRuleDraft,
  type QuickRuleKind,
} from './designer-conditional-formatting.ts';
import type { TableStyleDraft } from './dialogs/TableStyleDialogs.tsx';
import {
  confirmDeleteName,
  deleteName,
  insertFormula,
  openFunctionArguments,
  removeSubtotalsNow,
  showAutoOutline,
  showCircleInvalidData,
  showClearInvalidCircles,
  showDataValidation,
  showGoalSeek,
  showHyperlink,
  showInsertFunction,
  showInsertTable,
  showNameManager,
  showNewName,
  showRemoveDuplicates,
  showSort,
  showGroupDialog,
  showGoTo,
  showGoToSpecial,
  showSeries,
  showSubtotal,
  showTextToColumns,
  showZoom,
  showInsertSlicerDialog,
} from './designer-data-dialogs.ts';
import {
  applyFocusCellColor,
  ensureStructureEditable,
  showBuiltInFileIcons,
  showConfirmPassword,
  showDefaultDimensionDialog,
  showDimensionDialog,
  showFormatComment,
  showMoveOrCopySheet,
  showProtectSheet,
  showProtectWorkbook,
  showSettings,
  showSheetSettings,
  showTabStyleSettings,
  showUnhideSheet,
  showUnprotectSheet,
  toggleFocusCell,
  clearSelectionCellType,
  clearSelectionCellDropdown,
  applySelectionCellType,
  zoomToSelection,
  pickWorksheetBackground,
} from './designer-sheet-dialogs.ts';
import {
  armDrawTool,
  beginShapeTextEdit,
  executeChartCommand,
  executeShapeCommand,
  finishDrawTool,
  pickImageFile,
  placePicture,
  saveChartAsPicture,
  saveShapeAsPicture,
  showBarcodeDialog,
  showCameraDialog,
  showChangeChartTypeDialog,
  showFormatChartAreaDialog,
  showMoveChartDialog,
  showSelectDataDialog,
  showChartCommandDialog,
  showShapeLinkDialog,
  showShapeSizeDialog,
  showSparklineDialog,
  showChartAltTextDialog,
} from './designer-shapes.ts';
import {
  hasActiveFormulaSparkline,
  hasActiveSparkline,
  hasActiveTable,
  hasSelectedChart,
} from './contextual-actions.ts';
import {
  applyThemeColors,
  applyThemeFonts,
  applyWorkbookTheme,
  openThemeMenu,
  printDesigner,
  showCustomHeaderFooter,
  showPageSetup,
  syncPageLayoutDefaults,
} from './designer-print.ts';
import {
  applyUndoableAction,
  commitFormula,
  restoreUndoable,
  runUndoable,
} from './designer-undo.ts';
import {
  activePivot,
  hasActivePivot,
  showCalcItemSolveOrder,
  showCalculatedField,
  showCalculatedItem,
  showChangeDataSource,
  showInsertPivotTable,
  showMovePivotTable,
  showPivotFieldSettings,
  showPivotGrouping,
  showPivotTableOptions,
  showReportFilterPages,
  showValueFieldSettings,
  type PivotTable as PivotTableType,
} from './pivot-designer.ts';
import { newWorkbook, openFile, saveFile } from './designer-file.ts';
import {
  designerSetWorkbook,
  designerDestroy,
} from './designer-class/workbook-lifecycle.ts';
import {
  designerSetConfig,
  designerGetCommand,
  designerSetCommandState,
} from './designer-class/configuration.ts';
import {
  designerBind,
  designerUnbind,
  designerUnbindAll,
} from './designer-class/event-subscriptions.ts';
import {
  designerInvalidate,
  designerInvalidateNow,
} from './designer-class/render-invalidation.ts';
import { designerUpdateGlobalCommands } from './designer-class/global-commands.ts';
import {
  designerShowDialog,
  designerCloseStackedDialog,
} from './designer-class/dialog-open.ts';
import { designerCloseDialog } from './designer-class/dialog-close.ts';
import {
  designerShowMessageBox,
  designerCloseMessageBox,
} from './designer-class/message-box.ts';
import {
  designerOpenSaveFileDialog,
  designerCloseSaveFileDialog,
} from './designer-class/save-file-dialog.ts';
import {
  designerRenderApp,
  designerApplyThemeToHost,
} from './designer-class/theme.ts';
import {
  designerCommentUi,
  designerNavigateComment,
} from './designer-class/comments.ts';
import {
  designerSetCalculationMode,
  designerCalculationMode,
  designerCalculate,
} from './designer-class/calculation.ts';
import { designerInsertFunctionText } from './designer-class/formula-insertion.ts';

import {
  resolveDesignerHost,
  requireDesignerCore,
  initializeDesignerResources,
  attachInitialWorkbookHost,
  initializeWorkbookBindings,
} from './designer-class/initialization.ts';

export type {
  CommentUiFacade,
  DialogData,
  DialogErrorCallback,
  DialogState,
  DialogSuccessCallback,
  DialogValidCallback,
  MessageBoxCallback,
  MessageBoxState,
  DesignerEventHandler,
  DesignerEvents,
  RibbonMenuState,
  ContextMenuState,
  DrawTool,
};

/* Dialog/message-box entry points and the template registry moved to
 * designer-registry.ts; they are re-exported here so every public import path
 * of this module keeps working unchanged. */
export {
  registerTemplate,
  getTemplate,
  showDialog,
  closeDialog,
  showMessageBox,
} from './designer-registry.ts';

/**
 * Editor imperativo di fogli di calcolo con ribbon, dialoghi e workbook ospitato.
 * Crealo in un contenitore DOM esistente e distruggilo quando smonti il componente che lo possiede.
 * @example
 * const designer = new Designer('designer-host');
 * await designer.waitForDefaultTemplateLoaded();
 * designer.getWorkbook().getActiveSheet().setValue(0, 0, 'Ciao');
 * // Prima di rimuovere il contenitore:
 * designer.destroy();
 */
export class Designer implements DesignerApi {
  readonly gc: GCRoot;
  readonly host: HTMLElement;
  private workbook: Workbook;
  private ownsWorkbook = false;
  private releaseContextMenu?: () => void;
  private config: IDesignerConfig;
  /** Merged resource (label) table the ribbon, dialogs and message boxes resolve against. */
  resources: Record<string, unknown>;
  private theme: ITheme = { ...defaultTheme };
  private configProviderTheme?: DesignerConfigProviderTheme;
  private consumerConfigProviderTheme?: DesignerConfigProviderTheme;
  private root: Root;
  readonly sheetHost: HTMLElement;
  private version = 0;
  private subscribers = new Set<() => void>();
  private frame = 0;
  private data = new Map<string, unknown>();
  private events: Partial<Record<string, DesignerEventHandler[]>> = {};
  private disposed = false;
  _undoTarget?: string;
  _undoSheets = new Map<number, Worksheet>();
  _undoSheetIds = new WeakMap<object, number>();
  /** TASK 157 item 5: set while the undo bridge applies a command (see `designer-undo.ts`). */
  _undoBridgeBusy = false;
  dialog: DialogState | null = null;
  /* TASK 146 (protectSheet/ok, official probe): the trial keeps a dialog open UNDER a companion
   * it opens from its own OK (Protect Sheet stays open beneath the Confirm Password dialog, and
   * returns with its typed values after a Cancel or a mismatch). `_dialogBelow` holds those parked
   * parents, bottom-first; only dialogs marked `_keepOpenOnOk` park themselves there. */
  private _dialogBelow: DialogState[] = [];
  /** All dialogs currently rendered, bottom-first (parked parents below the active top dialog). */
  get stackedDialogs(): DialogState[] {
    const below = this._dialogBelow ?? [];
    return [...below, ...(this.dialog ? [this.dialog] : [])];
  }
  /** Remove a parked parent dialog (its OK chain already completed) without re-running callbacks. */
  closeStackedDialog(templateName: string): void {
    designerCloseStackedDialog(this, templateName);
  }
  messageBox: MessageBoxState | null = null;
  /** TASK 128: content changed since the last file operation (open/import/save/new) — the
   *  backstage New/Open/Import then asks "Current file has been modified…". */
  _fileModified = false;
  /** TASK 128: set while the designer runs its own file operations so the load-time change
   *  events do not re-mark the workbook modified. */
  _fileOperation = false;
  /** TASK 128: open "Save File" dialog (File ▸ Export), resolved by `closeSaveFileDialog`. */
  saveFileDialog: SaveFileDialogState | null = null;
  private saveFileDialogDone: ((result: SaveFileResult | null) => void) | null =
    null;
  activeTab = 'home';
  collapsed = false;
  fileMenuOpen = false;
  openMenu: RibbonMenuState | null = null;
  _menuOwner: HTMLElement | null = null;
  _menuToggleClosedByPress = false;
  openList: string | null = null;
  contextMenu: ContextMenuState | null = null;
  findController: FindReplaceController;
  private initialized: Promise<void>;
  private resolveInitialized!: () => void;

  /**
   * Monta l’editor e inizializza workbook, comandi e template integrati.
   * @param {HTMLDivElement | string} host - Div esistente o suo id nel DOM.
   * @param {IDesignerConfig | undefined} [config] - Override da fondere con la configurazione predefinita.
   * @param {unknown} [spread] - Workbook esistente da ospitare senza crearne uno nuovo.
   * @param {Record<string, unknown> | undefined} [spreadOptions] - Opzioni del costruttore del workbook, se non ne fornisci uno.
   * @throws se il contenitore non viene trovato o il costruttore del workbook non è disponibile.
   */
  constructor(
    host: HTMLDivElement | string,
    config?: IDesignerConfig,
    spread?: unknown,
    spreadOptions?: Record<string, unknown>,
  ) {
    this.host = resolveDesignerHost(host);
    this.host.classList.add('gc-designer-container', 'en');
    this.host.style.position = this.host.style.position || 'relative';
    this.gc = requireDesignerCore();
    this.resources = getResources();
    initializeDesignerResources(this);
    this.config = mergeConfig(DefaultConfig, config ?? null);
    this.findController = new FindReplaceController(this);

    this.sheetHost = document.createElement('div');
    this.sheetHost.className = 'gc-designer-sheet-host';

    if (spread) {
      // The public constructor accepts an externally supplied workbook as unknown;
      // keep its identity (including workbooks from the script-tag namespace).
      this.workbook = spread as Workbook;
      attachInitialWorkbookHost(this);
      this.ownsWorkbook = false;
    } else {
      this.workbook = new this.gc.Spread.Sheets.Workbook(
        this.sheetHost,
        spreadOptions ?? {},
      );
      this.ownsWorkbook = true;
    }

    initializeWorkbookBindings(this);
    this.applyThemeToHost();
    this.initialized = new Promise<void>((resolve) => {
      this.resolveInitialized = resolve;
    });
    this.root = createRoot(this.host);
    this.renderApp();
    registerBuiltinTemplates(this);
    // The registry module keeps the last-created Designer (`getActiveDesigner()`); storing `this` here
    // is the intended registry, not a this-alias workaround.
    setActiveDesigner(this);
    this.updateGlobalCommands();
    queueMicrotask(() => {
      this.resolveInitialized();
      this.emit('DesignerResetDone', { designer: this });
    });
  }

  /* public API ------------------------------------------------------------ */
  /**
   * Accede al workbook ospitato.
   * @returns {Workbook} - Workbook corrente; a runtime dopo destroy restituisce undefined,
   * nonostante la firma pubblica non nullable. Non usare un’istanza distrutta.
   */
  getWorkbook(): Workbook {
    return this.workbook;
  }
  /**
   * Sostituisce il riferimento al workbook, ricollega il suo contenitore e sottoscrive gli eventi.
   * @param {Workbook} spread - Workbook da mostrare.
   * @remarks Non distrugge il workbook precedente né modifica la responsabilità di distruzione stabilita alla creazione.
   */
  setWorkbook(spread: Workbook): void {
    designerSetWorkbook(this, spread);
  }
  /**
   * Legge i dati applicativi locali all’istanza.
   * @param {string} key - Chiave passata in precedenza a setData.
   * @returns {unknown} - Valore memorizzato, o undefined se la chiave manca.
   */
  getData(key: string): unknown {
    return this.data.get(key);
  }
  /**
   * Memorizza dati locali all’istanza e pianifica un aggiornamento della UI.
   * @param {string} key - Chiave dei dati.
   * @param {unknown} value - Valore memorizzato senza copiarlo.
   */
  setData(key: string, value: unknown): void {
    this.data.set(key, value);
    this.invalidate();
  }
  /**
   * Legge o seleziona la scheda del ribbon; quando imposti un id riapre il ribbon e chiude il menu File.
   * @param {string | undefined} [ribbonTabId] - id della scheda da attivare.
   * @returns {string} - id della scheda attiva.
   */
  activeRibbonTab(ribbonTabId?: string): string {
    if (ribbonTabId !== undefined) {
      this.activeTab = ribbonTabId;
      this.collapsed = false;
      this.fileMenuOpen = false;
      this.invalidate();
    }
    return this.activeTab;
  }
  /**
   * @returns {IDesignerConfig} - configurazione corrente dell'istanza (non una copia).
   */
  getConfig(): IDesignerConfig {
    return this.config;
  }
  /**
   * Ricostruisce la configurazione a partire dai default, sostituendo gli array e fondendo le mappe.
   * Se la scheda attiva viene rimossa, seleziona la prima scheda principale disponibile.
   * @param {IDesignerConfig} config - override da applicare ai default, non alla configurazione precedente.
   * @example
   * designer.setConfig({ ribbon: [{ id: 'custom', text: 'Azioni', buttonGroups: [] }] });
   */
  setConfig(config: IDesignerConfig): void {
    designerSetConfig(this, config);
  }
  /** Pianifica un aggiornamento raggruppato della UI al prossimo frame di animazione. */
  refresh(): void {
    this.invalidate();
  }
  /**
   * Rilascia la root della UI, la registrazione attiva e le sottoscrizioni agli eventi.
   * Distrugge il workbook se il Designer è stato creato senza un workbook fornito dal chiamante.
   * Puoi chiamarlo più volte; non riutilizzare l’istanza dopo la distruzione.
   */
  destroy(): void {
    designerDestroy(this);
  }
  /**
   * Attende la registrazione dei template integrati.
   * @returns {Promise<void>} - Promise risolta dopo l’inizializzazione dei template.
   * Non garantisce che il browser abbia già disegnato la UI React.
   */
  waitForDefaultTemplateLoaded(): Promise<void> {
    return this.initialized;
  }

  /**
   * Registra una callback sul bus degli eventi condiviso dai Designer.
   * @param {string} type - Nome da Events oppure nome personalizzato.
   * @param {DesignerEventHandler | undefined} [fn] - Callback; registrare più volte la stessa funzione per lo stesso nome è idempotente.
   * @remarks Gli eventi possono provenire da un altro Designer; controlla il campo designer del payload.
   */
  bind(type: string, fn?: DesignerEventHandler): void {
    designerBind(this, type, fn);
  }
  /**
   * Rimuove una callback dal bus degli eventi condiviso.
   * @param {string} type - Nome dell’evento.
   * @param {DesignerEventHandler | undefined} [fn] - Callback da rimuovere; se omessa elimina tutte le callback per quel nome.
   */
  unbind(type: string, fn?: DesignerEventHandler): void {
    designerUnbind(this, type, fn);
  }
  /** Rimuove dal bus condiviso le callback registrate da questa istanza. */
  unbindAll(): void {
    designerUnbindAll(this);
  }
  private emit(type: string, ...args: unknown[]): void {
    emitDesignerEvent(type, ...args);
  }

  /* command system -------------------------------------------------------- */
  /**
   * Cerca un comando nella configurazione, con fallback al catalogo standard.
   * @param {string | undefined} [commandName] - identificativo; omettilo per leggere tutta la mappa corrente.
   * @returns {ICommand | Record<string, ICommand> | undefined} - comando, mappa o undefined se il nome non è trovato.
   * @example
   * const command = designer.getCommand(CommandNames.FontWeight);
   */
  getCommand(
    commandName?: string,
  ): ICommand | Record<string, ICommand> | undefined {
    return designerGetCommand(this, commandName);
  }
  /**
   * Esegue un comando tramite il dispatcher del Designer, aggiornando anche l'elenco dei comandi recenti.
   * @param {string} commandName - identificativo da CommandNames o dalla mappa personalizzata.
   * @param {string | undefined} [propertyName] - proprietà associata al controllo.
   * @param {unknown} [value] - valore da inoltrare alla callback del comando.
   * @returns {boolean} - true se il comando è gestito (anche quando apre un dialogo); false se non riconosciuto o se la callback fallisce.
   * @example
   * designer.executeCommand(CommandNames.FontWeight, 'fontWeight', true);
   */
  executeCommand(
    commandName: string,
    propertyName?: string,
    value?: unknown,
  ): boolean {
    return executeDesignerCommand(this, commandName, propertyName, value);
  }
  executeBuiltin(
    commandName: string,
    propertyName?: string,
    value?: unknown,
  ): void {
    executeDesignerBuiltin(this, commandName, propertyName, value);
  }
  runUndoable(commandName: string, args: Record<string, unknown>): void {
    runUndoable(this, commandName, args);
  }
  applyUndoableAction(name: string, args: DialogData): boolean | void {
    return applyUndoableAction(this, name, args);
  }
  restoreUndoable(sheetJSON: string): void {
    restoreUndoable(this, sheetJSON);
  }
  executeSpecial(name: string, value: unknown, propertyName?: string): boolean {
    return executeDesignerSpecial(this, name, value, propertyName);
  }
  /**
   * Calcola lo stato dal workbook e dalla callback getState personalizzata, se presente.
   * @param {string} commandName - identificativo del comando.
   * @returns {CommandState} - stato calcolato per la UI corrente.
   */
  getCommandState(commandName: string): CommandState {
    return computeCommandState(this, commandName);
  }
  /**
   * Memorizza un override sul comando, se presente, e richiede un aggiornamento della UI.
   * @param {string} commandName - identificativo del comando.
   * @param {CommandState} state - stato da memorizzare.
   */
  setCommandState(commandName: string, state: CommandState): void {
    designerSetCommandState(this, commandName, state);
  }

  /* workbook events/state ------------------------------------------------- */
  _workbookHandlers: [string, DesignerEventHandler][] = [];
  private boundSheet?: Worksheet;
  private bindWorkbookEvents(): void {
    bindDesignerWorkbookEvents(this);
  }
  /**
   * Sottoscrive gli aggiornamenti della UI, non le singole modifiche del workbook.
   * @param {() => void} callback - Richiamata dopo il cambio della versione.
   * @returns {() => void} - Funzione per annullare la sottoscrizione.
   */
  subscribe = (callback: () => void): (() => void) => {
    this.subscribers.add(callback);
    return () => this.subscribers.delete(callback);
  };
  /** @returns {number} - Contatore di versione usato dalle sottoscrizioni allo store della UI. */
  getVersion = (): number => this.version;
  /** Richiede un aggiornamento raggruppato della UI; ignorato dopo la distruzione. */
  invalidate(): void {
    designerInvalidate(this);
  }
  /**
   * Immediate (non-rAF) state flush. Dialog open/close and message-box transitions must land in
   * the DOM synchronously: a chained flow (Protect Sheet OK -> Confirm Password dialog) resolves
   * `.gc-designer-dialog` locators right away, and a rAF-delayed swap makes those locators see the
   * dying dialog (the trial's jQuery dialog closes synchronously in the click).
   */
  invalidateNow(): void {
    designerInvalidateNow(this);
  }
  // Fields used by commands and the find dialog.
  _formatPainterStyle: Style | null = null;
  /** @internal Working style for the New Cell Style dialog's Format... round-trip (TASK 111). */
  newCellStyleDraft: Style | undefined = undefined;
  /** @internal True while the Style dialog is temporarily replaced by Format Cells (TASK 111). */
  _newCellStyleHandoff = false;
  /** @internal The Style dialog's name field, preserved across the Format... round-trip. */
  _newCellStylePendingName = '';
  _applyingPainter = false;
  _clipboard: ClipboardData | null = null;
  /** Chart Cut/Copy payload (chart JSON); consumed by paste when a chart is copied. */
  _chartClipboard: { cut: boolean; items: Record<string, unknown>[] } | null =
    null;
  /** Custom Sort level list remembered across opens (trial session state). */
  _sortSettings: {
    levels: SortLevel[];
    hasHeaders: boolean;
    byRows: boolean;
  } | null = null;
  _seriesSettings: {
    seriesIn: string;
    type: string;
    unit: string;
    trend: boolean;
    step: string;
    stop: string;
  } | null = null;
  /** Sheets whose Page Layout defaults have been synced into printInfo (trial parity). */
  _pageSetupSynced = new WeakSet<object>();
  _protectedWorkbook = false;
  _structureProtection: { protected: boolean; password: string } = {
    protected: false,
    password: '',
  };
  _focusCell = false;
  _focusAutoHighlight = true;
  /* TASK 135: official-state mirrors measured by the ribbon battery. */
  _templateDesignChecked = false;
  _scenarioPanelOpen = false;
  _autoGenerateLabel = false;
  _fitScaleDirty = false;
  /** TASK 55: true once the user picks a paper size from the Size menu (drives the check box). */
  _paperTouched = false;
  _selectionPaneOpen = false;
  _commandPaletteOpen = false;
  _formulaEditorOpen = false;
  /** PivotTable docked field-list panel (TASK 47): open flag + shown pivot. */
  _pivotFieldListOpen = false;
  /** TASK 77: the selection-follow rule is armed until a manual panel close (see DesignerApi). */
  _pivotFieldListFollow = true;
  /** Trial keeps the panel mounted after the first open (hidden while closed). */
  _pivotFieldListMounted = false;
  _pivotFieldListName: string | null = null;
  /** Open chevron menu of a field-list panel item (position in page pixels). */
  _pivotItemMenu: {
    fieldName: string;
    x: number;
    y: number;
    nonce: number;
  } | null = null;
  /** Command names recently run through executeCommand, most recent first (feeds the Command Palette). */
  _recentCommands: string[] = [];
  _formulaInsertion: { text: string; nonce: number } | null = null;
  _commentIndex = 0;
  _showComments = false;
  /**
   * TASK 77 dock stack (trial-measured layout, probed live on the running trial): the Selection
   * pane, the threaded comments panel and the PivotTable field list share one right dock — a
   * 315px active pane flush right (grid viewport 263 on the 640px compare frame), and when two or
   * more panes are open the pane keeps 315px and a further 39px tab rail appears right of it
   * (stack 354, viewport 224). `_dockPanes` keeps the open panes in mount order; `_dockActive` is
   * the visible one; opening a pane activates it, closing the active one falls back to the
   * previous pane of the stack. Before this layout two open panes each took their own dock slot
   * and crushed the sheet viewport (the TASK 75 zoomSelection harness artifact).
   */
  _dockPanes: DockPane[] = [];
  _dockActive: DockPane | null = null;

  /** True while the Selection dock panel is visible. */
  get selectionPaneOpen(): boolean {
    return this._selectionPaneOpen;
  }
  /** Open/close a dock pane slot; see `dock-panes.ts` for the trial-measured layout. */
  setDockPane(pane: DockPane, open: boolean): void {
    setDockPaneHelper(this, pane, open);
  }
  /** True when `pane` is the visible pane of the dock stack. */
  dockPaneVisible(pane: DockPane): boolean {
    return dockPaneVisible(this, pane);
  }
  /** Show an already open pane (the tab rail click). */
  activateDockPane(pane: DockPane): void {
    activateDockPaneHelper(this, pane);
  }
  /** True while any dock pane is open (the stack container is mounted). */
  get dockStackOpen(): boolean {
    return dockStackOpen(this);
  }
  /** True while the PivotTable field-list dock panel is visible. */
  get pivotFieldListOpen(): boolean {
    return this._pivotFieldListOpen;
  }
  /** True after the field-list panel was opened once (trial keeps it in the DOM, hidden). */
  get pivotFieldListMounted(): boolean {
    return this._pivotFieldListMounted;
  }
  /** True while the Command Palette overlay is open. */
  get commandPaletteOpen(): boolean {
    return this._commandPaletteOpen;
  }
  /** True while the bottom formula-editor dock panel is visible. */
  get formulaEditorOpen(): boolean {
    return this._formulaEditorOpen;
  }
  /** Designer-side 'Show Auto-Highlight' preference of the Focus Cell menu. */
  get focusAutoHighlight(): boolean {
    return this._focusAutoHighlight;
  }
  /** Read-only copy of the most recently executed command names (feeds the Command Palette). */
  get recentCommands(): string[] {
    return [...this._recentCommands];
  }

  /**
   * Command Palette candidates: every command with a human-readable title, optionally
   * fuzzy-filtered by `query` (substring matches rank before subsequence matches).
   */
  searchCommands(
    query: string,
    limit = 8,
  ): { name: string; title: string; iconClass?: string }[] {
    return searchDesignerCommands(this, query, limit);
  }

  /* formula bar ----------------------------------------------------------- */
  getSelectionInfo(): {
    reference: string;
    formula: string;
    value: unknown;
    canUndo: boolean;
    canRedo: boolean;
  } {
    return getDesignerSelectionInfo(this);
  }
  commitFormula(text: string, move?: 'down' | 'right'): void {
    commitFormula(this, text, move);
  }
  commitReference(reference: string): boolean {
    return commitDesignerReference(this, reference);
  }
  /* dialogs and themes ---------------------------------------------------- */
  /** Set while a ribbon/gallery command waits for the user to drag a rectangle on the sheet. */
  drawTool: DrawTool | null = null;
  /** Name of the shape whose text is edited inline, or whose Format Shape panel is open. */
  _editingShapeName: string | null = null;
  _formatShapePanel: string | null = null;
  /** Shape clipboard (names + serialized JSON of the copies). */
  _shapeClipboard: Record<string, unknown>[] | null = null;

  nextShapeName(base: string): string {
    return shapesOf(activeSheet(this)).nextName(base);
  }

  /** Arms the drag-on-sheet placement tool for shapes/text boxes/form controls. */
  armDrawTool(tool: NonNullable<Designer['drawTool']>): void {
    armDrawTool(this, tool);
  }
  /** Completes a draw-tool drag with the sheet-pixel rectangle the user drew. */
  finishDrawTool(box: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): void {
    finishDrawTool(this, box);
  }
  async placePicture(mode: 'in' | 'over'): Promise<void> {
    await placePicture(this, mode);
  }

  /** Opens the native file picker for picture insertion; resolves with a data URL. */
  pickImageFile(): Promise<{ src: string; name: string } | null> {
    return pickImageFile(this);
  }

  /** "Create camera shape" dialog with the current selection pre-filled ($A$1 style like the trial). */
  showCameraDialog(): void {
    showCameraDialog(this);
  }

  showBarcodeDialog(): void {
    showBarcodeDialog(this);
  }

  /** "Create Sparklines" dialog; `sparklineFunction` selects LINE/AREA/COLUMN/... formulas. */
  showSparklineDialog(sparklineFunction: string): void {
    showSparklineDialog(this, sparklineFunction);
  }

  showShapeLinkDialog(): void {
    showShapeLinkDialog(this);
  }

  /** Exports the selected shape as a PNG download ("Save as Picture"). */
  saveShapeAsPicture(): void {
    saveShapeAsPicture(this);
  }

  /* ===== Context menu dialogs (task 61) ===== */

  /** Cell Insert... dialog: radios like the trial, then the chosen shift on the model. */
  showInsertCellsDialog(): void {
    showInsertCellsDialog(this);
  }
  /** Cell Delete... dialog: radios like the trial, then the chosen shift on the model. */
  showDeleteCellsDialog(): void {
    showDeleteCellsDialog(this);
  }
  /** Paste Special... dialog (the trial's eleven paste options, five operations, skip blanks/transpose). */
  showPasteSpecial(): void {
    showPasteSpecial(this);
  }
  showCellTagDialog(row: number, col: number): void {
    showCellTagDialog(this, row, col);
  }
  /** Tag... on a row/column header cell: the trial titles these dialogs per header kind. */
  showHeaderTag(axis: 'row' | 'col', index: number): void {
    showHeaderTag(this, axis, index);
  }
  /** Tag... on the sheet corner. */
  showCornerTag(): void {
    showCornerTag(this);
  }
  showDefaultValueDialog(row: number, col: number): void {
    showDefaultValueDialog(this, row, col);
  }
  /** Rich text... editor for a cell (text + font; per-run styling is a known gap). */
  showRichTextDialog(row: number, col: number): void {
    showRichTextDialog(this, row, col);
  }
  /** Transform Cells... dialog: apply a `LAMBDA(x, expr)`-style formula to each selected cell. */
  showTransformCells(): void {
    showTransformCells(this);
  }
  /** Trial: Convert to Range asks "Do you want to convert the table to a normal range ?" first. */
  showConvertTableDialog(table: string): void {
    showConvertTableDialog(this, table);
  }
  showCreateCellTemplateDialog(): void {
    showCreateCellTemplateDialog(this);
  }
  /** New Cell Style... dialog (Cell Styles gallery footer). */
  showNewCellStyleDialog(): void {
    showNewCellStyleDialog(this);
  }
  createCustomCellStyle(name: string): void {
    createCustomCellStyle(this, name);
  }
  /* TASK 65: Format Table gallery footers (New Table Style... / Clear) and the
   * Cell Styles gallery's Manage Cell States manager with its Create dialog. */
  /** Working copy of the New Table Style dialog, kept across the Format... round-trip. */
  _tableStyleDraft: TableStyleDraft | undefined = undefined;
  /** Working copy of the Manage Cell States list, committed to the sheet on OK. */
  _cellStatesDraft: CellStatesDraft | null = null;
  /** New Table Style... dialog (Format Table gallery footer). */
  showNewTableStyleDialog(): void {
    showNewTableStyleDialog(this);
  }
  /** Format... on the New Table Style dialog's element list (Font/Border/Fill tabs). */
  editTableStyleElement(key: string): void {
    editTableStyleElement(this, key);
  }
  /** Clear on the New Table Style dialog: forget the selected element's style. */
  clearTableStyleElement(key: string): void {
    clearTableStyleElement(this, key);
  }
  /** Format Table gallery's Clear: remove the style of the table under the cursor. */
  clearTableStyleOfSelection(): void {
    clearTableStyleOfSelection(this);
  }
  /* TASK 93: PivotTable Styles gallery's New Pivot Table Style... (+ Modify via name). */
  _pivotStyleDraft: PivotStyleDraft | undefined = undefined;
  showNewPivotTableStyleDialog(name?: string): void {
    showNewPivotTableStyleDialog(
      this,
      name ? pivotThemeDraft(this, name) : undefined,
    );
  }
  editPivotStyleElement(key: string): void {
    editPivotStyleElement(this, key);
  }
  clearPivotStyleElement(key: string): void {
    clearPivotStyleElement(this, key);
  }
  /* TASK 93: the PivotTable Styles gallery tile context menu. */
  duplicatePivotTheme(name: string, builtIn?: boolean): void {
    duplicatePivotTheme(this, name, builtIn);
  }
  deletePivotTheme(name: string): void {
    deletePivotTheme(this, name);
  }
  setDefaultPivotTheme(name: string): void {
    setDefaultPivotTheme(this, name);
  }
  /** Manage Cell States dialog (Cell Styles gallery footer). */
  showManageCellStatesDialog(): void {
    showManageCellStatesDialog(this);
  }
  /** Add Cell States: the Create Cell States dialog for a new row of the working list. */
  addCellState(): void {
    addCellState(this);
  }
  /** Remove Cell State: drop the selected row of the working list. */
  removeCellState(): void {
    removeCellState(this);
  }
  /** Format... of the Create Cell States dialog. */
  editCellStateStyle(): void {
    editCellStateStyle(this);
  }
  /** Range-picker button of the Create Cell States dialog. */
  pickCellStateRange(): void {
    pickCellStateRange(this);
  }
  /* TASK 65 item 4: the conditional-formatting rule dialogs (gallery footers and
   * the New Rule... / Manage Rules... buttons). */
  _conditionalRuleDraft: ConditionalRuleDraft | undefined = undefined;
  /** New Formatting Rule dialog; `preset` picks the rule kind the gallery opens. */
  showNewFormattingRuleDialog(preset?: string): void {
    showNewFormattingRule(this, preset);
  }
  /** Conditional Formatting Rules Manager dialog. */
  showConditionalRuleManager(): void {
    showRuleManagerDialog(this);
  }
  /** TASK 68: manager `Apply` / scope dropdown. */
  refreshConditionalRuleManager(scope?: string): void {
    refreshConditionalRuleManager(this, scope);
  }
  /** TASK 68: manager ▲/▼ reorder of one rule. */
  moveConditionalRule(index: number, delta: number): void {
    moveConditionalRule(this, index, delta);
  }
  /** The manager's New Rule... button. */
  newConditionalRule(): void {
    newConditionalRule(this);
  }
  /** The manager's Edit Rule... button. */
  editConditionalRule(index: number): void {
    editConditionalRule(this, index);
  }
  /** The manager's Duplicate button. */
  duplicateConditionalRule(index: number): void {
    duplicateConditionalRule(this, index);
  }
  /** The manager's Delete button. */
  deleteConditionalRule(index: number): void {
    deleteConditionalRule(this, index);
  }
  /** The Stop If True checkbox of a rule row. */
  toggleConditionalRuleStop(index: number, stop: boolean): void {
    toggleConditionalRuleStop(this, index, stop);
  }
  /** Format... inside the rule dialog (the Format Cells pick owned by the draft). */
  editConditionalRuleStyle(): void {
    editConditionalRuleStyle(this);
  }
  /** TASK 109: the small dialog of one Highlight Cells Rules / Top 10 Items menu item. */
  showQuickConditionalRuleDialog(kind: QuickRuleKind): void {
    showQuickConditionalRule(this, kind);
  }
  /** TASK 109: "Custom Format..." inside a quick rule dialog. */
  pickConditionalQuickRuleStyle(): void {
    pickConditionalQuickRuleStyle(this);
  }
  /** Headers... dialog (row/column header cells), entry point for the row/col context menus. */
  showHeadersDialog(axis?: 'row' | 'col', index?: number): void {
    showHeadersDialog(this, axis, index);
  }
  /** Outline Column... dialog (indicator options stored on the worksheet). */
  showOutlineColumnDialog(col?: number): void {
    showOutlineColumnDialog(this, col);
  }
  /** Chart Cut/Copy/z-order commands from the chart context menu. */
  executeChartCommand(name: string): void {
    executeChartCommand(this, name);
  }
  /** "Save as Picture" for charts: rasterize our SVG artwork to PNG and download. */
  saveChartAsPicture(chart: GC.Spread.Sheets.Charts.Chart): void {
    saveChartAsPicture(this, chart);
  }
  showChangeChartTypeDialog(chart: GC.Spread.Sheets.Charts.Chart): void {
    showChangeChartTypeDialog(this, chart);
  }
  showSelectDataDialog(chart: GC.Spread.Sheets.Charts.Chart): void {
    showSelectDataDialog(this, chart);
  }
  showMoveChartDialog(chart: GC.Spread.Sheets.Charts.Chart | null): void {
    showMoveChartDialog(this, chart);
  }
  showFormatChartAreaDialog(chart: GC.Spread.Sheets.Charts.Chart): void {
    showFormatChartAreaDialog(this, chart);
  }

  /** Inline text editing of a shape: a contentEditable overlay positioned over it. */
  beginShapeTextEdit(): void {
    beginShapeTextEdit(this);
  }

  /* Insert-tab shape commands (context menu / ribbon). */
  executeShapeCommand(name: string, value?: unknown): void {
    executeShapeCommand(this, name, value);
  }
  /** True when the active sheet has one or more selected floating shapes/pictures. */
  hasSelectedShapes(): boolean {
    return insertSelectedShapes(this).length > 0;
  }

  /** "Size and Position" dialog for the active shape (ribbon Size dropdown). */
  showShapeSizeDialog(shape: DesignerShape | undefined): void {
    showShapeSizeDialog(this, shape);
  }
  /** Number of selected shapes (the trial enables Group only for a selection of two or more). */
  selectedShapeCount(): number {
    return insertSelectedShapes(this).length;
  }

  /* Contextual-tab triggers (TASK 74): Table Design / Chart Design / Sparkline. */
  /** True while the active cell lies inside a table (trial's `TableSelected`). */
  hasActiveTable(): boolean {
    return hasActiveTable(this);
  }
  /** True while a floating chart is selected (trial's `CanFormatChart`). */
  hasSelectedChart(): boolean {
    return hasSelectedChart(this);
  }
  /** True while the active cell holds a cell sparkline (trial's `SparklineSelected`). */
  hasActiveSparkline(): boolean {
    return hasActiveSparkline(this);
  }
  /** True while the active cell holds a sparkline formula (trial's `FormulaSparklineSelected`). */
  hasActiveFormulaSparkline(): boolean {
    return hasActiveFormulaSparkline(this);
  }
  /** Chart Design tab: the trial's Alt Text dialog for the selected chart. */
  showChartAltTextDialog(): void {
    showChartAltTextDialog(this);
  }

  showFormatCells(tab?: string): void {
    showFormatCells(this, tab);
  }
  /** The New Cell Style dialog's Format... button (TASK 111): seeds a working style draft from the
   *  active cell, closes the Style dialog temporarily (our host renders one dialog) and opens
   *  Format Cells, then reopens the Style dialog with the draft so OK records it on the style. */
  showCellStyleFormat(): void {
    startNewCellStyleFormat(this);
  }
  insertFunctionText(name: string, suffix = '('): void {
    designerInsertFunctionText(this, name, suffix);
  }
  showInsertTable(): void {
    showInsertTable(this);
  }
  /* PivotTable UI (TASK 47). */
  /** True while the active cell is inside a pivot table (contextual tab trigger). */
  hasActivePivot(): boolean {
    return hasActivePivot(this);
  }
  /** The pivot table under the active cell (null when there is none). */
  activePivot(): PivotTableType | null {
    return activePivot(this);
  }
  showInsertPivotTable(): void {
    showInsertPivotTable(this);
  }
  showChangeDataSource(): void {
    showChangeDataSource(this);
  }
  showMovePivotTable(): void {
    showMovePivotTable(this);
  }
  showPivotFieldSettings(fieldName: string): void {
    showPivotFieldSettings(this, fieldName);
  }
  showValueFieldSettings(fieldName: string): void {
    showValueFieldSettings(this, fieldName);
  }
  showPivotTableOptions(): void {
    showPivotTableOptions(this);
  }
  showPivotGrouping(): void {
    showPivotGrouping(this);
  }
  /* TASK 77: the Fields, Items & Sets dialogs + Show Report Filter Pages. */
  showCalculatedField(): void {
    showCalculatedField(this);
  }
  showCalculatedItem(): void {
    showCalculatedItem(this);
  }
  showCalcItemSolveOrder(): void {
    showCalcItemSolveOrder(this);
  }
  showReportFilterPages(): void {
    showReportFilterPages(this);
  }
  showHyperlink(): void {
    showHyperlink(this);
  }
  /** Formulas ▸ Insert Function: search, category gallery and function gallery. */
  showInsertFunction(): void {
    showInsertFunction(this);
  }
  /** Opens the Function Arguments dialog for one function (see designer-data-dialogs). */
  openFunctionArguments(name: string): void {
    openFunctionArguments(this, name);
  }
  /** Writes a finished formula into the active cell through the undoable editor. */
  insertFormula(formula: string): void {
    insertFormula(this, formula);
  }
  /**
   * Range picker of the Function Arguments dialog: while a row is armed, the
   * next selection made in the sheet is written into that argument.
   */
  functionArgumentPicker = (
    index: number,
    done: (address: string) => void,
  ): void => {
    this._rangePick = index < 0 ? null : { index, done };
  };
  _rangePick: { index: number; done: (address: string) => void } | null = null;
  /** Name Manager: the names grid, the trial's filters and its toolbar. */
  showNameManager(): void {
    showNameManager(this);
  }
  showGoTo(): void {
    showGoTo(this);
  }
  showGoToSpecial(): void {
    showGoToSpecial(this);
  }
  showSeries(): void {
    showSeries(this);
  }
  private _nameBoxSelection: { name: string; row: number; col: number } | null =
    null;
  setNameBoxSelection(name: string, row: number, col: number): void {
    this._nameBoxSelection = { name, row, col };
  }
  getNameBoxSelection(): { name: string; row: number; col: number } | null {
    return this._nameBoxSelection;
  }
  showNewName(previousId?: string): void {
    showNewName(this, previousId);
  }
  deleteName(id: string): void {
    deleteName(this, id);
  }
  /**
   * The trial confirms before removing a name: a message box with the name in
   * the sentence. Deleting does not create an undo unit there, so neither do we.
   */
  confirmDeleteName(id: string): void {
    confirmDeleteName(this, id);
  }
  showDataValidation(): void {
    showDataValidation(this);
  }
  /** Custom Sort dialog. The trial keeps the level list for the whole session. */
  showSort(): void {
    showSort(this);
  }
  showRemoveDuplicates(): void {
    showRemoveDuplicates(this);
  }
  showGroupDialog(kind: 'group' | 'ungroup'): void {
    showGroupDialog(this, kind);
  }
  showTextToColumns(): void {
    showTextToColumns(this);
  }
  showSubtotal(): void {
    showSubtotal(this);
  }
  /** The Subtotal dialog's Remove button: strip subtotal rows and outlines. */
  removeSubtotalsNow(data?: DialogData): void {
    removeSubtotalsNow(this, data);
  }
  /** Group ▸ Auto Outline; the trial asks before touching an existing outline. */
  showAutoOutline(): void {
    showAutoOutline(this);
  }
  /** Data Validation ▸ Circle Invalid Data / Clear Validation Circles. */
  showCircleInvalidData(): void {
    showCircleInvalidData(this);
  }
  showClearInvalidCircles(): void {
    showClearInvalidCircles(this);
  }
  showGoalSeek(): void {
    showGoalSeek(this);
  }
  showZoom(): void {
    showZoom(this);
  }
  /** Toggle the workbook-level Focus Cell highlight (active row/column tint). */
  toggleFocusCell(): void {
    toggleFocusCell(this);
  }
  clearSelectionCellType(): void {
    clearSelectionCellType(this);
  }
  applySelectionCellType(commandName: string): void {
    applySelectionCellType(this, commandName);
  }
  clearSelectionCellDropdown(): void {
    clearSelectionCellDropdown(this);
  }
  /** Set the Focus Cell tint colour (implies enabling the highlight). */
  applyFocusCellColor(color: string): void {
    applyFocusCellColor(this, color);
  }
  zoomToSelection(): void {
    zoomToSelection(this);
  }
  /** Official Protect Sheet dialog: 18 permission checkboxes plus an optional password. */
  showProtectSheet(sheet?: Worksheet): void {
    showProtectSheet(this, sheet);
  }
  /** Official "Confirm Password" companion dialog; callback receives null on cancel. */
  showConfirmPassword(done: (password: string | null) => void): void {
    showConfirmPassword(this, done);
  }
  /** Official Unprotect Sheet dialog: prompts for the password and reports mismatches. */
  showUnprotectSheet(sheet?: Worksheet): void {
    showUnprotectSheet(this, sheet);
  }
  /** Workbook structure protection dialogs (see designer-sheet-dialogs). */
  showProtectWorkbook(): void {
    showProtectWorkbook(this);
  }
  /** True while workbook structure protection (designer scope) is active. */
  get workbookStructureProtected(): boolean {
    return this._structureProtection.protected;
  }
  /** Returns false (and explains why) while structure protection blocks sheet lifecycle edits. */
  ensureStructureEditable(): boolean {
    return ensureStructureEditable(this);
  }
  /** Comment/thread overlay API of the active sheet's renderer (hover cards, editors). */
  commentUi(): CommentUiFacade {
    return designerCommentUi(this);
  }
  /** True while the threaded comments dock panel is open. */
  get threadedPanelOpen(): boolean {
    return this._showComments;
  }
  showFormatComment(): void {
    showFormatComment(this);
  }
  showInsertPicture(): void {
    this.notImplementedPlugin('Picture');
  }
  notImplementedPlugin(feature: string): void {
    this.showMessageBox(
      messageText(
        this,
        'pluginMissing',
        '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.',
        [feature],
      ),
      feature,
      1,
    );
  }
  /**
   * The trial's Page Layout tab seeds the print header/heading visibility and
   * the first page number into printInfo the first time the tab is shown, and
   * those values then appear in the saved JSON. Reproduced for parity.
   */
  syncPageLayoutDefaults(sheet: Worksheet): void {
    syncPageLayoutDefaults(this, sheet);
  }
  /** Opens the Themes / Colors / Fonts gallery anchored at its ribbon button. */
  openThemeMenu(command: string): void {
    openThemeMenu(this, command);
  }
  /**
   * Themes gallery: the trial applies the whole named built-in theme (its
   * colour *and* font scheme) through `sheet.currentTheme(name)`; the sheet
   * JSON then keeps the plain built-in name instead of a custom record.
   */
  applyWorkbookTheme(name: string): void {
    applyWorkbookTheme(this, name);
  }
  /** Colors gallery: replaces the colour scheme of every sheet's theme. */
  applyThemeColors(name: string): void {
    applyThemeColors(this, name);
  }
  /** Fonts gallery: replaces the font scheme of every sheet's theme. */
  applyThemeFonts(name: string): void {
    applyThemeFonts(this, name);
  }
  /** Print button / File > Print: run the core workbook print pipeline. */
  print(): void {
    printDesigner(this);
  }
  /** Sheet Background: opens the native file picker and stores the image URL. */
  pickWorksheetBackground(): void {
    pickWorksheetBackground(this);
  }
  showPageSetup(
    initialTab: 'page' | 'margins' | 'header' | 'print' = 'page',
  ): void {
    showPageSetup(this, initialTab);
  }
  showCustomHeaderFooter(
    kind: 'header' | 'footer',
    current: Record<string, string>,
    done: (values: Record<string, string>) => void,
  ): void {
    showCustomHeaderFooter(this, kind, current, done);
  }
  showMoveOrCopySheet(sheet?: Worksheet): void {
    showMoveOrCopySheet(this, sheet);
  }

  showUnhideSheet(): void {
    showUnhideSheet(this);
  }

  showDimensionDialog(axis: 'row' | 'column'): void {
    showDimensionDialog(this, axis);
  }
  /** TASK 68: Standard Height / Standard Width (the `defaultRowHeight`/`defaultColumnWidth` commands). */
  showDefaultDimensionDialog(axis: 'row' | 'column'): void {
    showDefaultDimensionDialog(this, axis);
  }
  /** TASK 68: Insert Slicer dialog over the active sheet's pivot fields. */
  showInsertSlicerDialog(): void {
    showInsertSlicerDialog(this);
  }
  /** TASK 68: chart dialog commands (`changeChartTypeDialog`, `selectData`, `moveChartDialog`). */
  showChartCommandDialog(
    kind: 'changeChartType' | 'selectData' | 'moveChart',
  ): void {
    showChartCommandDialog(this, kind);
  }
  /**
   * Opens the Spread Settings dialog. Every ribbon button of the group opens the
   * same window, each on its own tab (observed in the trial), and like the trial
   * nothing reaches the workbook until OK.
   */
  showSettings(command: string): void {
    showSettings(this, command);
  }
  /** Opens the Sheet Settings dialog for the active sheet. */
  showSheetSettings(command: string): void {
    showSheetSettings(this, command);
  }
  /** `Manage Icons` on the General tab: the workbook's built-in file icons. */
  showBuiltInFileIcons(): void {
    showBuiltInFileIcons(this);
  }
  /** `Manage Style`: the sheet-tab state styles of the workbook. */
  showTabStyleSettings(): void {
    showTabStyleSettings(this);
  }
  _settingsBefore: Record<string, SettingValue> | null = null;
  navigateComment(direction: number): void {
    designerNavigateComment(this, direction);
  }
  /**
   * Calculation mode of the Formulas tab's Calculation Options gallery. The
   * public `options.calculationMode` value is the source of truth (the trial
   * writes it too); suspending the calculation service is how our engine
   * implements the manual mode.
   */
  setCalculationMode(mode: 'automatic' | 'partial' | 'manual'): void {
    designerSetCalculationMode(this, mode);
  }
  /** Calculation mode as the workbook reports it. */
  get calculationMode(): 'automatic' | 'partial' | 'manual' {
    return designerCalculationMode(this);
  }
  /** Recalculates everything (F9 / Calculate Now) or the active sheet only (Shift+F9 / Calculate Sheet).
   *  TASK 159 (trial probe `.probe/f159/w20-calc.json`): formulas on OTHER sheets keep their old values. */
  calculate(all: boolean): void {
    designerCalculate(this, all);
  }

  openFind(mode: 'find' | 'replace', searchText?: string): void {
    this.findController.open(mode, searchText);
  }
  showDialog(
    templateName: string,
    bindingData: DialogData,
    successCallback: DialogSuccessCallback,
    errCallback?: DialogErrorCallback,
    validCallback?: DialogValidCallback,
    popupElement?: HTMLElement,
  ): void;
  showDialog(
    templateName: string,
    bindingData: DialogData,
    successCallback: DesignerEventHandler,
    errCallback?: DesignerEventHandler,
    validCallback?: DesignerEventHandler,
    popupElement?: HTMLElement,
  ): void;
  showDialog(
    templateName: string,
    bindingData: DialogData,
    successCallback: DesignerEventHandler,
    errCallback?: DesignerEventHandler,
    validCallback?: DesignerEventHandler,
    popupElement?: HTMLElement,
  ): void {
    designerShowDialog(
      this,
      templateName,
      bindingData,
      successCallback,
      errCallback,
      validCallback,
      popupElement,
    );
  }
  closeDialog(templateName: string, submitValue: boolean): void {
    designerCloseDialog(this, templateName, submitValue);
  }
  showMessageBox(
    text: string,
    title: string,
    icon: MessageBoxIcon,
    successCallback?: MessageBoxCallback,
    errCallback?: () => void,
    buttons?: MessageBoxButtons,
  ): void;
  showMessageBox(
    text: string,
    title: string,
    icon: MessageBoxIcon,
    successCallback?: DesignerEventHandler,
    errCallback?: DesignerEventHandler,
    buttons?: MessageBoxButtons,
  ): void;
  showMessageBox(
    text: string,
    title: string,
    icon: MessageBoxIcon,
    successCallback?: DesignerEventHandler,
    errCallback?: DesignerEventHandler,
    buttons?: MessageBoxButtons,
  ): void {
    designerShowMessageBox(
      this,
      text,
      title,
      icon,
      successCallback,
      errCallback,
      buttons,
    );
  }
  closeMessageBox(result: number): void {
    designerCloseMessageBox(this, result);
  }
  /** TASK 128: open the backstage "Save File" dialog (File ▸ Export and the modified-file
   *  save-first flow) and wait for OK (name + Excel file type) or Cancel (null). */
  openSaveFileDialog(
    kind: SaveFileDialogState['kind'],
  ): Promise<SaveFileResult | null> {
    return designerOpenSaveFileDialog(this, kind);
  }
  closeSaveFileDialog(result: SaveFileResult | null): void {
    designerCloseSaveFileDialog(this, result);
  }
  registerTemplate(name: string, template: IDialogTemplate): void {
    registerTemplate(name, template);
  }
  getTemplate(name: string): IDialogTemplate | null {
    return getTemplate(name);
  }
  /**
   * Applica il tema Ant Design del consumer alla root React indipendente del Designer.
   * Si usa quando il wrapper React non fornisce un tema effettivo dal ConfigProvider.
   * Omettilo per ripristinare i default di Ant Design nel Designer imperativo.
   * Non modifica il workbook né il tema storico restituito da getTheme.
   * @param {DesignerConfigProviderTheme | undefined} [theme] - Tema, incluse personalizzazioni di token e componenti.
   * @returns {void}
   * @example
   * designer.setConfigProviderTheme({ token: { fontSize: 16 } });
   */
  setConfigProviderTheme(theme?: DesignerConfigProviderTheme): void {
    if (this.disposed) return;
    this.configProviderTheme = theme;
    this.renderApp();
  }
  /**
   * Sincronizza il tema effettivo del consumer React con la root indipendente.
   * Se definito, prevale su setConfigProviderTheme.
   * Con undefined ripristina il tema imperativo o i default di Ant Design.
   * @param {DesignerConfigProviderTheme | undefined} [theme] - Configurazione effettiva del ConfigProvider.
   * @returns {void}
   */
  setConsumerConfigProviderTheme(theme?: DesignerConfigProviderTheme): void {
    if (this.disposed) return;
    this.consumerConfigProviderTheme = theme;
    this.renderApp();
  }
  private renderApp(): void {
    designerRenderApp(
      this,
      this.consumerConfigProviderTheme ?? this.configProviderTheme,
    );
  }
  /**
   * Fonde le chiavi storiche del tema; null le riporta ai valori predefiniti.
   * @remarks I valori ITheme restano disponibili tramite getTheme e le variabili
   * CSS esplicite sul contenitore per le estensioni. Non controllano i token UI:
   * per lo stile del Designer usa ConfigProvider o setConfigProviderTheme.
   * @param {Partial<ITheme> | null} theme - Tema storico parziale o null per il reset.
   * @returns {void}
   * @example
   * designer.setTheme({ colorForeground: '#123456' });
   */
  setTheme(theme: Partial<ITheme> | null): void {
    this.theme = theme ? { ...this.theme, ...theme } : { ...defaultTheme };
    this.applyThemeToHost();
    this.invalidate();
  }
  /**
   * Legge i valori storici del tema, non i token risolti di Ant Design.
   * @remarks Gli aggiornamenti del ConfigProvider non alterano questi valori.
   * @returns {ITheme} - Copia superficiale del tema storico.
   * @example
   * console.log(designer.getTheme().colorForeground);
   */
  getTheme(): ITheme {
    return { ...this.theme };
  }
  applyThemeToHost(): void {
    designerApplyThemeToHost(this);
  }

  /* file operations ------------------------------------------------------- */
  /**
   * Reimposta il workbook corrente a un unico foglio vuoto ed emette FileLoaded.
   * Non chiede conferma; per una conferma interattiva usa il menu File.
   */
  newWorkbook(): void {
    newWorkbook(this);
  }
  /**
   * Apre un file del workbook oppure, senza argomento, apre il selettore dei file.
   * @param {File | undefined} [file] - File JSON o SJS del workbook. Le estensioni Excel e CSV
   * avviano il percorso di importazione interattivo, che richiede l’add-on I/O.
   * @returns {Promise<void>} - Promise dell’operazione sul file fornito; se apre il selettore
   * non attende la scelta dell’utente. Gli errori sono segnalati tramite eventi e UI.
   */
  async openFile(file?: File): Promise<void> {
    await openFile(this, file);
  }
  /**
   * Scarica il JSON del workbook corrente ed emette FileLoaded.
   * @param {boolean} [asNew] - true usa il nome file della copia anziché quello predefinito.
   */
  saveFile(asNew = false): void {
    saveFile(this, asNew);
  }
  /** Scarica il JSON del workbook con nome workbook-copy.ssjson. */
  saveAs(): void {
    saveFile(this, true);
  }

  /* helpers --------------------------------------------------------------- */
  private updateGlobalCommands(): void {
    designerUpdateGlobalCommands(this);
  }
}

/**
 * Recupera il Designer registrato più di recente.
 * @returns {Designer | undefined} - Istanza attiva, o undefined se nessuna è registrata.
 * Distruggendola svuoti il riferimento attivo senza ripristinare un’istanza precedente.
 * @example
 * getActiveDesigner()?.refresh();
 */
export function getActiveDesigner(): Designer | undefined {
  // The registry exposes the structural DesignerApi to avoid a class dependency.
  // The constructor registers the concrete instance returned by this public accessor.
  return getActive() as Designer | undefined;
}
/**
 * Cerca il Designer attivo per contenitore (non è un registro di tutti gli editor montati).
 * @param {HTMLElement | string} host - Elemento contenitore o suo id nel DOM.
 * @returns {Designer | undefined} - Designer attivo se il contenitore corrisponde, altrimenti undefined.
 * @example
 * const designer = findControl('designer-host');
 */
export function findControl(host: HTMLElement | string): Designer | undefined {
  const element =
    typeof host === 'string' ? document.getElementById(host) : host;
  if (!element) return undefined;
  for (const designer of [getActive()])
    // The active registry stores the concrete Designer behind its structural facade.
    if (designer?.host === element) return designer as Designer;
  return undefined;
}

/* installDesigner and DesignerEventsClass live in install.ts (the namespace
 * mount point); `src/index.ts` and `src/browser.ts` import them from there.
 * They are deliberately NOT re-exported here: install.ts imports the Designer
 * class as a value, so importing install.ts from this file would be a cycle. */

export { CommandNames, TemplateNames, DefaultConfig, ToolBarModeConfig };
export type {
  ICommand,
  IDesignerConfig,
  IDialogTemplate,
  ITheme,
  MessageBoxButtons,
  MessageBoxIcon,
  CommandState,
};
export { DialogHost };
