import type { Designer } from '../designer.ts';
import {
  designerCore,
  sheetsNamespace,
  type GCRoot,
} from '../core-internals.ts';
import { mergeResources } from '../resolve.ts';
import { syncCalcLanguageDescriptionsForActivePackage } from '../function-library.ts';
import { takeContextMenu } from '../context-menu-owner.ts';
import { installDesignerMenuData } from '../context-menu-registry.ts';
import { installUndoBridge, installFormulaCommit } from '../designer-undo.ts';
import { installTabRenameAlert } from '../designer-sheet-dialogs.ts';
import { snapshotChartLauncherState } from '../commands/insert.ts';
import { designerPrivateState } from './private-state.ts';

export function resolveDesignerHost(
  host: HTMLDivElement | string,
): HTMLElement {
  let element: HTMLElement | null;
  if (typeof host === 'string') {
    element =
      typeof document === 'undefined' ? null : document.getElementById(host);
  } else {
    element = host;
  }
  if (!element)
    throw new Error(
      `Designer host not found: ${typeof host === 'string' ? host : ''}`,
    );
  return element;
}

export function requireDesignerCore(): GCRoot {
  // GAP-52-2: the core is resolved from `globalThis.GC` when the page loaded one (script-tag
  // install) and otherwise from the core namespace this package imports (bundler install), so a
  // bundler app that only imports the aliased core can construct a Designer without any bridge.
  const gc = designerCore();
  if (!gc?.Spread?.Sheets?.Workbook) {
    throw new Error(
      'GC.Spread.Sheets.Workbook is required before creating a Designer',
    );
  }
  return gc;
}

export function initializeDesignerResources(designer: Designer): void {
  const initial = sheetsNamespace(designer.gc).DesignerResources;
  if (initial) designer.resources = mergeResources(designer.resources, initial);
  // TASK 89: fill the active calc language package's function descriptions from the loaded
  // resources now, so the core's autocomplete/tooltip shows them from the first keystroke
  // (later activations are covered by the lazy sync in activeCalcLanguage()).
  syncCalcLanguageDescriptionsForActivePackage();
}

export function attachInitialWorkbookHost(designer: Designer): void {
  const state = designerPrivateState(designer);
  const existingHost =
    typeof state.workbook.getHost === 'function'
      ? state.workbook.getHost()
      : null;
  if (existingHost && existingHost !== designer.sheetHost) {
    existingHost.classList.add('gc-designer-sheet');
    designer.sheetHost.appendChild(existingHost);
  }
}

export function initializeWorkbookBindings(designer: Designer): void {
  const state = designerPrivateState(designer);
  state.releaseContextMenu = takeContextMenu(state.workbook.contextMenu);
  // Core menuData is declared with a different entry type; the installer uses
  // the same mutable array and its Designer-specific fields without conversion.
  installDesignerMenuData(
    state.workbook.contextMenu as unknown as {
      menuData: import('../context-menu-registry.ts').DesignerMenuItemData[];
    },
  );
  installUndoBridge(designer);
  installFormulaCommit(designer);
  installTabRenameAlert(designer);
  state.bindWorkbookEvents();
  // TASK 70 trial parity: the chart-launcher enabled state is snapshotted with the workbook
  // the Designer was created against (an empty sheet → all eight launchers greyed out, exactly
  // what the trial shows at startup even after the host loads data and selects through the API).
  snapshotChartLauncherState(designer);
}
