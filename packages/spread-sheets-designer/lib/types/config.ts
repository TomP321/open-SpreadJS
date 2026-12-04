import type { ICommand } from "./command.ts";
import type { IRibbonPanel, IRibbonPanelConfig } from "./ribbon.ts";

export interface ISidePanel {
  position: "left" | "right" | "top" | "bottom" | "full" | "floating" | "popup";
  width?: string;
  height?: string;
  minWidth?: string;
  maxWidth?: string;
  minHeight?: string;
  maxHeight?: string;
  command?: string;
  allowResize?: boolean;
  showCloseButton?: boolean;
  alwaysRerender?: boolean;
  showResizeLine?: boolean;
  uiTemplate: string;
  classList?: string[];
  canStack?: boolean;
}

export interface IDesignerConfig {
  templateMap?: Record<string, string>;
  commandMap?: Record<string, ICommand>;
  quickAccessBar?: string[];
  ribbon?: IRibbonPanel[] | IRibbonPanelConfig;
  contextMenu?: string[];
  sidePanels?: ISidePanel[];
  fileMenu?: string;
  templatesConfig?: string;
  keyboard?: {
    commands?: {
      commandName: string;
      key: string;
      altKey?: boolean;
      ctrlKey?: boolean;
      shiftKey?: boolean;
      metaKey?: boolean;
    }[];
    [key: string]: unknown;
  };
}
