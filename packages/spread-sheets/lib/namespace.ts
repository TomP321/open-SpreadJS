import './namespace-dependencies.ts';
import { ReportSheet, TemplateSheet } from './report/index.ts';
import { GC as Enums } from './generated/enums.ts';
import { Workbook } from './workbook.ts';
import { CommonEvents } from './events.ts';
import { FormatterBase, GeneralFormatter } from './formatter.ts';
import { CultureInfo, CultureManager } from './culture.ts';
import { UserManager } from './user-manager.ts';
import { CommandManager, UndoManager } from './commands.ts';
import { bindPivotHooks, installPivotInteraction } from './pivot/index.ts';
import { installFallbacks } from './not-implemented.ts';
import { WorkbookRenderer } from './rendering.ts';
import { Interaction } from './interaction.ts';
import { bindSlicerHosts } from './features/slicers/install.ts';
import { GlobalCalcEngineApi } from './calc/api.ts';
import {
  DataManager,
  Table as DataTable,
  View as DataView,
} from './data/index.ts';
import { PivotNamespace } from './namespace-pivot.ts';
import { createSheetsNamespace } from './namespace-sheets.ts';
import { installNamespaceHooks } from './namespace-hidden-hooks.ts';

/**
 * API del modello del foglio di calcolo, dei comandi, della formattazione, del calcolo e dei report.
 * Usa `Spread.Sheets` per creare o modificare un workbook.
 * @example
 * const workbook = new Spread.Sheets.Workbook();
 */
export const Spread = {
  ...Enums.Spread,
  Pivot: PivotNamespace,
  // The generated enum object need not declare the optional CalcEngine namespace.
  CalcEngine: {
    ...(Enums.Spread as { CalcEngine?: object }).CalcEngine,
    ...GlobalCalcEngineApi,
  },
  Common: { CultureInfo, CultureManager, UserManager, Events: CommonEvents },
  Report: { ReportSheet, TemplateSheet },
  Formatter: { FormatterBase, GeneralFormatter },
  Commands: { ...Enums.Spread.Commands, CommandManager, UndoManager },
  Sheets: createSheetsNamespace(),
};
/**
 * Namespace condiviso delle API e degli enum delle tabelle pivot, disponibile anche in `Spread.Pivot`.
 * @example
 * const mode = Pivot.PivotShowDataAs.percentOfTotal;
 */
export const Pivot = PivotNamespace;
/**
 * Namespace condiviso del foglio di calcolo, che contiene le API pubbliche Spread, Data e Pivot.
 * @example
 * const workbook = new GC.Spread.Sheets.Workbook();
 */
export const GC = {
  ...Enums,
  Spread,
  Pivot: PivotNamespace,
  Data: { ...Enums.Data, DataManager, Table: DataTable, View: DataView },
};
bindSlicerHosts(Workbook, WorkbookRenderer);
bindPivotHooks(WorkbookRenderer);
// Pivot installs methods by dynamic name onto the nominal Interaction prototype.
installPivotInteraction(
  Interaction as unknown as { prototype: Record<string, unknown> },
);
installFallbacks(GC);
// These methods belong to the separately loaded IO add-on. The reference core
// exposes undefined until that add-on patches the shared Workbook constructor.
for (const method of ['import', 'export', 'open', 'save'])
  Object.defineProperty(Workbook.prototype, method, {
    value: undefined,
    writable: true,
    configurable: true,
  });
/**
 * Gestori dei dati, tabelle, viste e relativi enum. È lo stesso namespace di `GC.Data`.
 * @example
 * const manager = new Data.DataManager();
 */
export const Data = GC.Data;
export { designerSerializationMode } from './serialization-mode.ts';
export { userColor, blocksToText } from './threaded-comments.ts';
installNamespaceHooks(Spread.Sheets);
