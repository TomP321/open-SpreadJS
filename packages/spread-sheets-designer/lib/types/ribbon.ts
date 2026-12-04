import type { ICommand } from "./command.ts";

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

export interface IRibbonPanelConfig {
  panels: IRibbonPanel[];
  ribbonHeight?: number;
}
