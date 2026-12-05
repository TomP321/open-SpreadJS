import type { GC } from '@mescius/spread-sheets';
import type { Worksheet } from '../core-internals.ts';
import type { IDialogTemplate } from '../types.ts';
import type {
  CommentUiFacade,
  DrawTool,
  DockPane,
} from './interaction-contracts.ts';

export interface DesignerObjectViewCommands {
  commentUi(): CommentUiFacade;
  readonly threadedPanelOpen: boolean;
  readonly selectionPaneOpen: boolean;
  /** True while the PivotTable field-list dock panel is visible. */
  readonly pivotFieldListOpen: boolean;
  /** True after the field-list panel was opened once (mounted but hidden while closed). */
  readonly pivotFieldListMounted: boolean;
  readonly commandPaletteOpen: boolean;
  readonly formulaEditorOpen: boolean;
  readonly focusAutoHighlight: boolean;

  /* shapes & charts */
  nextShapeName(base: string): string;
  armDrawTool(tool: DrawTool): void;
  finishDrawTool(box: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): void;
  placePicture(mode: 'in' | 'over'): Promise<void>;
  pickImageFile(): Promise<{ src: string; name: string } | null>;
  beginShapeTextEdit(): void;
  executeShapeCommand(name: string, value?: unknown): void;
  executeChartCommand(name: string): void;
  saveShapeAsPicture(): void;
  saveChartAsPicture(chart: GC.Spread.Sheets.Charts.Chart): void;
  hasSelectedShapes(): boolean;
  selectedShapeCount(): number;

  /* Contextual-tab triggers (TASK 74): which object the current selection names. */
  hasActiveTable(): boolean;
  hasSelectedChart(): boolean;
  hasActiveSparkline(): boolean;
  hasActiveFormulaSparkline(): boolean;
  /** Opens the trial's chart "Alt Text" dialog for the selected chart. */
  showChartAltTextDialog(): void;

  /* view & print */
  getSelectionInfo(): {
    reference: string;
    formula: string;
    value: unknown;
    canUndo: boolean;
    canRedo: boolean;
  };
  commitFormula(text: string, move?: 'down' | 'right'): void;
  commitReference(reference: string): boolean;
  toggleFocusCell(): void;
  clearSelectionCellType(): void;
  applySelectionCellType(commandName: string): void;
  clearSelectionCellDropdown(): void;
  applyFocusCellColor(color: string): void;
  zoomToSelection(): void;
  /**
   * Open/close a pane slot of the shared right dock (TASK 77): keeps the mount order, hands
   * activation to the newest open pane (closing the active one falls back to the previous pane,
   * trial-measured) and syncs the pane's own open flag (`_showComments`, `_selectionPaneOpen`,
   * `_pivotFieldListOpen`).
   */
  setDockPane(pane: DockPane, open: boolean): void;
  /** True when `pane` is the visible pane of the dock stack. */
  dockPaneVisible(pane: DockPane): boolean;
  /** Show an already open pane (tab rail click). */
  activateDockPane(pane: DockPane): void;
  /** True while any dock pane is open (the stack container is mounted). */
  readonly dockStackOpen: boolean;
  print(): void;
  syncPageLayoutDefaults(sheet: Worksheet): void;
  pickWorksheetBackground(): void;
  showPageSetup(initialTab?: 'page' | 'margins' | 'header' | 'print'): void;
  showCustomHeaderFooter(
    kind: 'header' | 'footer',
    current: Record<string, string>,
    done: (values: Record<string, string>) => void,
  ): void;
  applyWorkbookTheme(name: string): void;
  applyThemeColors(name: string): void;
  applyThemeFonts(name: string): void;
  registerTemplate(name: string, template: IDialogTemplate): void;
  getTemplate(name: string): IDialogTemplate | null;
}
