import type { GCRoot, Style } from '../core-internals.ts';
import type { DialogState, MessageBoxState } from './dialog-contracts.ts';
import type { SaveFileDialogState } from './file-contracts.ts';
import type {
  RibbonMenuState,
  ContextMenuState,
  DrawTool,
} from './interaction-contracts.ts';

export interface DesignerShellState {
  readonly gc: GCRoot;
  readonly host: HTMLElement;
  readonly sheetHost: HTMLElement;
  /** Merged resource (label) table the ribbon, dialogs and message boxes resolve against. */
  resources: Record<string, unknown>;

  /* UI state (mutated by the shell components and the command dispatch) */
  dialog: DialogState | null;
  /** TASK 146 (protectSheet confirm chain): every dialog currently rendered, bottom-first —
   *  parked `_keepOpenOnOk` parents under the active top dialog. */
  readonly stackedDialogs: DialogState[];
  /** TASK 146: drop a parked parent dialog whose companion chain already applied the result. */
  closeStackedDialog(templateName: string): void;
  messageBox: MessageBoxState | null;
  /** TASK 128: open backstage "Save File" dialog state (see SaveFileHost). */
  saveFileDialog: SaveFileDialogState | null;
  /** TASK 128: content changed since the last file operation (New/Open/Import confirm). */
  _fileModified: boolean;
  /** TASK 128: set while the designer runs its own file operations (load events ignored). */
  _fileOperation: boolean;
  activeTab: string;
  collapsed: boolean;
  fileMenuOpen: boolean;
  openMenu: RibbonMenuState | null;
  /** Control that opened the currently open ribbon popup (TASK 60 item 1: pressing it again
   *  dismisses the popup instead of re-opening it). */
  _menuOwner: HTMLElement | null;
  /** Set by the outside-pointerdown dismissal when the press landed on `_menuOwner`. */
  _menuToggleClosedByPress: boolean;
  openList: string | null;
  contextMenu: ContextMenuState | null;
  drawTool: DrawTool | null;
  /** Name of the shape whose text is edited inline, or whose Format Shape panel is open. */
  _editingShapeName: string | null;
  _formatShapePanel: string | null;
  /** Shape clipboard (names + serialized JSON of the copies). */
  _shapeClipboard: Record<string, unknown>[] | null;
  _formatPainterStyle: Style | null;
  _applyingPainter: boolean;
  /** TASK 70 trial parity: cached enabled state of the eight Insert-tab chart launchers.
   * Computed at designer creation (empty workbook), recomputed only after a user-driven
   * `SelectionChanged` (`byUser: true`) or an active-sheet change — never on data/API
   * writes. Measured with paired probes; see `commands/insert.ts` chartCommandsEnabled. */
  _chartLauncherState?: { value: boolean; dirty: boolean } | undefined;
}
