import type { Designer } from '../designer.ts';
import { type Workbook } from '../core-internals.ts';
import { takeContextMenu } from '../context-menu-owner.ts';
import { installDesignerMenuData } from '../context-menu-registry.ts';
import { clearActiveDesigner } from '../designer-registry.ts';
import { designerPrivateState } from './private-state.ts';

export function designerSetWorkbook(
  designer: Designer,
  spread: Workbook,
): void {
  const state = designerPrivateState(designer);
  state.releaseContextMenu?.();
  state.workbook = spread;
  state.releaseContextMenu = takeContextMenu(spread.contextMenu);
  // Core menuData is declared with a different entry type; the installer uses
  // the same mutable array and its Designer-specific fields without conversion.
  installDesignerMenuData(
    spread.contextMenu as unknown as {
      menuData: import('../context-menu-registry.ts').DesignerMenuItemData[];
    },
  );
  const existingHost =
    typeof spread.getHost === 'function' ? spread.getHost() : null;
  if (existingHost) {
    existingHost.classList.add('gc-designer-sheet');
    designer.sheetHost.appendChild(existingHost);
  }
  state.bindWorkbookEvents();
  designer.invalidate();
}

export function designerDestroy(designer: Designer): void {
  const state = designerPrivateState(designer);
  if (state.disposed) return;
  state.disposed = true;
  if (state.frame) cancelAnimationFrame(state.frame);
  state.root.unmount();
  state.releaseContextMenu?.();
  state.subscribers.clear();
  designer._undoSheets.clear();
  designer.sheetHost.remove();
  designer.host.classList.remove('gc-designer-container', 'en');
  if (state.ownsWorkbook && typeof state.workbook.destroy === 'function')
    state.workbook.destroy();
  // TASK 127 (`.probe/t127` designer-react probe): the reference answers `undefined` from
  // getWorkbook() after destroy(), which is what the React wrapper's StrictMode/unmount cycle
  // relies on to prove the old designer is really gone.
  // The public getWorkbook signature is non-nullable, but the disposed instance
  // must return undefined at runtime; do not widen the public signature.
  state.workbook = undefined as unknown as Workbook;
  clearActiveDesigner(designer);
  designer.unbindAll();
}
