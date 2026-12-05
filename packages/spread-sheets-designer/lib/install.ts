/* Installs the designer namespace onto the GC core (GC.Spread.Sheets.Designer),
 * mirroring the official entry points, and the designer event-name constants.
 * This is the package's mount point used by `src/index.ts` and `src/browser.ts`;
 * it is the only module that imports the Designer class as a VALUE from
 * `designer.ts` (nothing in designer.ts imports this file, so there is no cycle). */
import {
  FileType,
  MessageBoxButtons,
  MessageBoxIcon,
  MessageBoxResult,
  ThemeTokens,
} from './types.ts';
import type { ITheme } from './types.ts';
import { CommandNames, TemplateNames } from './names-generated.ts';
import { DefaultConfig, ToolBarModeConfig } from './config.ts';
import { defaultTheme } from './theme-default.ts';
import { getResources, setResources as setGlobalResources } from './resolve.ts';
import {
  getActive,
  registerTemplate,
  getTemplate,
  showDialog,
  closeDialog,
  showMessageBox,
} from './designer-registry.ts';
import {
  sheetsNamespace,
  designerCore,
  type GCRoot,
} from './core-internals.ts';
import { Designer, findControl } from './designer.ts';

/**
 * Identificativi degli eventi condivisi per inizializzazione e operazioni su file.
 * Usali con Designer.bind: il payload contiene il Designer di origine.
 * @example
 * designer.bind(Events.DesignerResetDone, () => console.log("Pronto"));
 */
export class DesignerEventsClass {
  /** Inizio di un'operazione su file; il payload include designer e fileName. */
  static FileLoading = 'FileLoading';
  /** Fine di un'operazione su file; in caso di fallimento il payload può contenere un errore. */
  static FileLoaded = 'FileLoaded';
  /** Inizializzazione e template pronti; il payload include designer. */
  static DesignerResetDone = 'DesignerResetDone';
}

/**
 * Registra costruttori, costanti e funzioni del Designer sul namespace del core.
 * L’import del pacchetto li registra automaticamente; usa la funzione per una registrazione esplicita.
 * @param {GCRoot | undefined} [gc] - Namespace di destinazione; omettilo per usare il core condiviso.
 * @returns {GCRoot} - Lo stesso oggetto core con il namespace Sheets.Designer registrato.
 * @throws se manca il namespace Sheets del core.
 * @example
 * installDesigner(GC);
 */
export function installDesigner(gc?: GCRoot): GCRoot {
  const target = gc ?? designerCore();
  if (!target?.Spread?.Sheets)
    throw new Error('GC.Spread.Sheets is required to install the Designer');
  // The trial's Designer embeds a core build whose serialiser is more eager; our shared core
  // switches to that behaviour while the Designer is installed (TASK 75, hidden core hook).
  sheetsNamespace(target)._setDesignerSerialization?.(true);
  const DesignerNamespace: Record<string, unknown> = {
    Designer,
    DefaultConfig,
    ToolBarModeConfig,
    CommandNames,
    TemplateNames,
    Events: DesignerEventsClass,
    FileType,
    MessageBoxButtons,
    MessageBoxIcon,
    MessageBoxResult,
    ThemeTokens,
    findControl,
    // Keep JS property-key coercion (including the "undefined" key for an omitted name).
    getCommand: (name?: string) =>
      getActive()?.getCommand(name) ??
      DefaultConfig.commandMap?.[name as string] ??
      (name ? undefined : DefaultConfig.commandMap),
    getResources,
    setResources: setGlobalResources,
    getTemplate,
    registerTemplate,
    showDialog,
    closeDialog,
    showMessageBox,
    getTheme: () => getActive()?.getTheme() ?? { ...defaultTheme },
    setTheme: (theme: Partial<ITheme> | null) => getActive()?.setTheme(theme),
    LicenseKey: '',
  };
  sheetsNamespace(target).Designer = DesignerNamespace;
  return target;
}
