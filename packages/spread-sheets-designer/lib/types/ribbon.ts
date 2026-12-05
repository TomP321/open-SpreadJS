import type { ICommand } from "./command.ts";

/**
 * Nodo del ribbon che raggruppa riferimenti a comandi o altri nodi; può definire menu e separatori.
 * @example
 * const group: ICommandGroup = { commands: ['fontWeight'] };
 */
export interface ICommandGroup {
  commands?: (string | ICommandGroup)[];
  children?: (ICommandGroup | string)[];
  type?: "group" | "separator" | "dropdown" | string;
  direction?: string;
  command?: string | Partial<ICommand>;
  keyTip?: string;
  dropdownMaxWidth?: number;
  dropdownMaxHeight?: number;
  showDropdownButton?: boolean;
  visiblePriority?: number;
  hidden?: boolean;
  className?: string;
  /** TASK 135: the official default config carries ribbon-context expressions on
   * command nodes too (data; our renderer evaluates the few that matter). */
  visibleWhen?: string;
}

/**
 * Gruppo di controlli di una scheda del ribbon, con etichetta e nodo commandGroup.
 * @example
 * const group: IButtonGroup = { label: 'Testo', commandGroup: { commands: ['fontWeight'] } };
 */
export interface IButtonGroup {
  class?: string;
  label?: string;
  keyTip?: string;
  thumbnailClass?: string;
  thumbnailGroupId?: string;
  indicator?: string;
  commandGroup: ICommandGroup;
  overflow?: boolean;
  overflowTitle?: string;
  buttonGroupName?: string;
  visibleWhen?: string;
}

/**
 * Scheda del ribbon identificata da id, con titolo e gruppi; contextual distingue le schede contestuali.
 * @example
 * const panel: IRibbonPanel = { id: 'custom', text: 'Azioni', buttonGroups: [] };
 */
export interface IRibbonPanel {
  id: string;
  text: string;
  buttonGroups: IButtonGroup[];
  keyTip?: string;
  visibleWhen?: string;
  /** Contextual tab (trial's "Shape Format"): only shown while the trigger (a shape selection) holds. */
  contextual?: boolean;
  overflow?: boolean;
  overflowTitle?: string;
  active?: boolean;
}

/**
 * Configurazione della barra con elenco delle schede e altezza opzionale in pixel.
 * @example
 * const ribbon: IRibbonPanelConfig = { panels: [], ribbonHeight: 50 };
 */
export interface IRibbonPanelConfig {
  panels: IRibbonPanel[];
  ribbonHeight?: number;
}
