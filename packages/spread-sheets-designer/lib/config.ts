import type { IDesignerConfig, IRibbonPanel } from './types.ts';
import { createCommandMap } from './commands/index.ts';
import { mainTabs } from './config/main-tabs.ts';
import { toolbarTabs } from './config/toolbar.ts';
import { sidePanels } from './config/side-panels.ts';
import { contextMenu } from './config/context-menu.ts';

const base: IDesignerConfig = {
  commandMap: createCommandMap(),
  ribbon: mainTabs,
  fileMenu: 'fileMenuButton',
  sidePanels,
  contextMenu,
  quickAccessBar: [],
};

/**
 * Configurazione standard del Designer, con ribbon completo, comandi e pannelli.
 * È un oggetto condiviso e mutabile: passa le personalizzazioni al costruttore
 * o a setConfig per non modificare i default delle altre istanze.
 * @example
 * const config = { ...DefaultConfig, quickAccessBar: [] };
 */
export const DefaultConfig: IDesignerConfig = base;

/**
 * Configurazione compatta con ribbon di 50 pixel e i gruppi essenziali di Home.
 * @example
 * const designer = new Designer('designer-host', ToolBarModeConfig);
 */
export const ToolBarModeConfig: IDesignerConfig = {
  ...base,
  ribbon: { panels: toolbarTabs, ribbonHeight: 50 },
  commandMap: createCommandMap(),
};

/**
 * Split the configured ribbon into the always-visible main tabs and the
 * contextual tabs (trial's "Shape Format") that the host renders only while
 * their trigger holds, mirroring the documented main-tab list.
 */
export function resolveRibbon(config: IDesignerConfig): {
  panels: IRibbonPanel[];
  contextualPanels: IRibbonPanel[];
  ribbonHeight: number;
} {
  const configuredPanels = Array.isArray(config.ribbon)
    ? config.ribbon
    : (config.ribbon?.panels ?? mainTabs);
  const ribbonHeight = Array.isArray(config.ribbon)
    ? 142
    : (config.ribbon?.ribbonHeight ?? 142);
  return {
    panels: configuredPanels.filter((panel) => !panel.contextual),
    contextualPanels: configuredPanels.filter((panel) => panel.contextual),
    ribbonHeight,
  };
}

export { ribbonCollapseThresholds } from './config/collapse-thresholds.ts';
