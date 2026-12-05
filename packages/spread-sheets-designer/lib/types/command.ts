import type { IListGroupItemData } from "./list.ts";
import type { IDesignerCommandContext } from "./command-context.ts";

/**
 * Tipo di controllo associato al comando nel ribbon. Accetta anche stringhe personalizzate; non tutti i tipi hanno un renderer dedicato.
 * @example
 * const type: CommandType = 'button';
 */
export type CommandType =
  | "button"
  | "dropdown"
  | "separator"
  | "checkbox"
  | "comboBox"
  | "text"
  | "spinner"
  | "list-preview"
  | "colorPicker"
  | "groupHeader"
  | "chartFormat"
  | "tableFooter"
  | "SparklineColorPicker"
  | "textBox"
  | "listContent"
  | string;

/**
 * Descrive un tasto con i relativi modificatori opzionali per configurare una scorciatoia.
 * @example
 * const shortcut: IActivationKey = { key: 's', ctrlKey: true };
 */
export interface IActivationKey {
  key: string;
  altKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
}

/**
 * Definisce un comando identificato da commandName, con metadati UI, callback di esecuzione e calcolo dello stato.
 * @example
 * const command: ICommand = { commandName: 'writeCell', text: 'Scrivi', type: 'button' };
 */
export interface ICommand {
  title?: string;
  text?: string;
  iconClass?: string;
  type?: CommandType;
  bigButton?: boolean | string;
  direction?: string;
  commandName: string;
  tip?: string;
  showNoColor?: boolean;
  showMoreColor?: boolean;
  renderPaletteOnly?: boolean;
  height?: number;
  keyTip?: string;
  commandOptions?: unknown;
  showDropdownButton?: boolean;
  /**
   * Draws the right-pointing submenu arrow on a dropdown row even without child
   * commands (the trial shows it on the "From Data Table" rows of Insert Table and
   * Insert Pivot Table). TASK 55.
   */
  dropdownArrow?: boolean;
  comboWidth?: number;
  comboHeight?: number;
  group?: string;
  isGroupItem?: boolean;
  textBoxWidth?: number;
  textBoxHeight?: number;
  listContent?: IListGroupItemData[];
  maxWidth?: number;
  maxHeight?: number;
  iconWidth?: number;
  iconHeight?: number;
  needAsyncUpdate?: boolean;
  visibleContext?: string;
  enableContext?: string;
  getState?: (context: IDesignerCommandContext) => CommandState | undefined;
  execute?: (
    context: IDesignerCommandContext,
    propertyName?: string,
    value?: unknown,
  ) => void;
  init?: (context: IDesignerCommandContext) => void;
  dropdownList?: IListGroupItemData[];
  subCommands?: string[];
  dropdownMaxWidth?: number;
  dropdownMaxHeight?: number;
  commandMap?: Record<string, unknown>;
  keepFocusInSpread?: boolean;
  visiblePriority?: number;
  hidden?: boolean;
  /** Internal marker: execute through the workbook command manager so undo/redo capture it. */
  undoable?: boolean;
}

/**
 * Stato di un comando calcolato rispetto al workbook, usato per testo, valore, abilitazione e selezione del controllo.
 * @example
 * const state: CommandState = { enabled: true, checked: false };
 */
export interface CommandState {
  text?: string;
  value?: unknown;
  checked?: boolean;
  enabled?: boolean;
  visible?: boolean;
  /** TASK 135: the official greys some controls (e.g. the Background checkboxes
   * without a background) while its public `getState().enabled` stays true —
   * `uiDisabled` carries that renderer-only signal. Not part of getState output. */
  uiDisabled?: boolean;
  iconClass?: string;
  color?: string;
}

/**
 * Mappa di comandi indicizzata per identificativo, da passare in IDesignerConfig.commandMap.
 * @example
 * const commandMap: CommandMap = { writeCell: { commandName: 'writeCell' } };
 */
export type CommandMap = Record<string, ICommand>;
