import { GC } from '@mescius/spread-sheets';
import {
  Designer,
  DefaultConfig,
  ToolBarModeConfig,
  CommandNames,
  TemplateNames,
  findControl,
  getActiveDesigner,
} from './designer.ts';
import { installDesigner, DesignerEventsClass } from './install.ts';
import { sheetsNamespace, type GCRoot } from './core-internals.ts';
import { englishResources } from './resources.ts';

installDesigner(GC);
// The optional script-tag namespace is not part of the platform globalThis type.
const globalGC = (globalThis as { GC?: GCRoot }).GC;
if (globalGC && globalGC !== GC) installDesigner(globalGC);
const sheets = sheetsNamespace(GC);
if (!sheets.DesignerResources) sheets.DesignerResources = englishResources;

/**
 * Namespace del core condiviso, con il Designer registrato nel namespace Sheets.
 * @example
 * const workbook = new GC.Spread.Sheets.Workbook();
 */
export { GC };
/**
 * Namespace del core condiviso che contiene il foglio di calcolo e i servizi comuni.
 * @example
 * console.log(Spread === GC.Spread);
 */
export { Spread } from '@mescius/spread-sheets';
/**
 * Namespace dei dati del core condiviso, senza creare una seconda istanza del core.
 * @example
 * console.log(Data === GC.Data);
 */
export { Data } from '@mescius/spread-sheets';
/**
 * Namespace delle tabelle pivot del core condiviso, senza creare una seconda istanza del core.
 * @example
 * console.log(Pivot === GC.Pivot);
 */
export { Pivot } from '@mescius/spread-sheets';
export { Designer };
export type { DesignerConfigProviderTheme } from './config-provider-theme.ts';
export { DefaultConfig };
export { ToolBarModeConfig };
export { CommandNames };
export { TemplateNames };
export { findControl };
export { getActiveDesigner };
export { installDesigner };
/**
 * Identificativi degli eventi da usare con Designer.bind e Designer.unbind.
 * @example
 * designer.bind(Events.FileLoaded, () => console.log('Operazione completata'));
 */
export const Events = DesignerEventsClass;
export { englishResources };
export type { CommandType } from './types.ts';
export type { IActivationKey } from './types.ts';
export type { ICommand } from './types.ts';
export type { CommandState } from './types.ts';
export type { ICommandGroup } from './types.ts';
export type { IButtonGroup } from './types.ts';
export type { IRibbonPanel } from './types.ts';
export type { IRibbonPanelConfig } from './types.ts';
export type { ISidePanel } from './types.ts';
export type { IDesignerConfig } from './types.ts';
export type { CommandMap } from './types.ts';
export type { IListItemData } from './types.ts';
export type { IListSubItemData } from './types.ts';
export type { IListGroupItemData } from './types.ts';
export type { IColorGroup } from './types.ts';
export type { ITheme } from './types.ts';
export type { IComponentBaseOption } from './types.ts';
export type { IBindingComponentBaseOption } from './types.ts';
export type { IComponentDialogButtonOption } from './types.ts';
export type { IDialogTemplate } from './types.ts';
export type { IComponentRenderType } from './types.ts';
export type { ITemplateConfig } from './types.ts';
export type { IconType } from './types.ts';
export type { RuleType } from './types.ts';
export { FileType } from './types.ts';
export { MessageBoxButtons } from './types.ts';
export { MessageBoxIcon } from './types.ts';
export { MessageBoxResult } from './types.ts';
export { ThemeTokens } from './types.ts';
export type { IRegistry } from './types.ts';
export type { IDesignerCommandContext } from './types.ts';
export { registerTemplate } from './designer.ts';
export { getTemplate } from './designer.ts';
export { showDialog } from './designer.ts';
export { closeDialog } from './designer.ts';
export { showMessageBox } from './designer.ts';
export { getResources } from './resolve.ts';
export { setResources } from './resolve.ts';
export { DesignerContext } from './store.ts';
export { DesignerProvider } from './DesignerProvider.tsx';
export type { DesignerProviderProps } from './DesignerProvider.tsx';
export { useDesignerControls } from './useDesignerControls.ts';
export type { DesignerControls } from './useDesignerControls.ts';
export { useDesignerVersion } from './store.ts';
