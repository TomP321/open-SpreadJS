import type { ICommand } from './command.ts';
import type { IRibbonPanel, IRibbonPanelConfig } from './ribbon.ts';

/**
 * Descrive un pannello laterale con posizione, dimensioni CSS e nome del template UI. Non tutte le opzioni hanno un comportamento dedicato.
 * @example
 * const panel: ISidePanel = { position: 'right', uiTemplate: 'customPanel' };
 */
export interface ISidePanel {
  position: 'left' | 'right' | 'top' | 'bottom' | 'full' | 'floating' | 'popup';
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

/**
 * Configurazione del Designer: comandi, ribbon, menu, pannelli e scorciatoie. Le mappe si fondono con i default; gli array li sostituiscono.
 * @example
 * const config: IDesignerConfig = { quickAccessBar: [] };
 */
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
