/**
 * Data source for the Designer's context menus. Reproduces the reference
 * product's entries, order, submenu flags and disabled state per work area
 * (entries collected black-box in .probe/t6/OFFICIAL-MENUS.md).
 */
import type { DesignerApi as Designer } from './designer-api.ts';
import type { Worksheet } from './core-internals.ts';
import { internals } from './core-internals.ts';
import type {
  ContextItem,
  ContextMenuState,
} from './context-menu-builders/types.ts';
import { cm } from './context-menu-builders/labels.ts';
import { PASTE_ROW } from './context-menu-builders/clipboard-items.ts';
import { headerItems } from './context-menu-builders/header-items.ts';
import { cornerItems } from './context-menu-builders/corner-items.ts';
import { cellItems } from './context-menu-builders/cell-items.ts';
import { chartItems } from './context-menu-builders/chart-items.ts';

export type {
  ContextItem,
  ContextSubItem,
  ContextMenuState,
} from './context-menu-builders/types.ts';
export { applyMenuData } from './context-menu-builders/apply-menu-data.ts';
export { tableAt } from './context-menu-builders/table-items.ts';
export {
  insertSheetAt,
  deleteSheetAt,
  hideSheetOfTab,
} from './context-menu-builders/sheet-tab-actions.ts';

/** Builds the menu entries for the given right-click context. */
export function buildContextItems(
  d: Designer,
  menu: ContextMenuState,
): ContextItem[] {
  const sheet: Worksheet = d.getWorkbook().getActiveSheet();
  const clip = internals(sheet)._clipboardMode();
  const anchor = (): void => {
    if (menu.row >= 0 && menu.col >= 0) {
      sheet.setActiveCell(menu.row, menu.col);
      sheet.setSelection(menu.row, menu.col, 1, 1);
    }
  };
  // TASK 106: the Paste Options buttons are different — a right-click INSIDE a multi-cell selection
  // keeps it (measured on the official: J4:M4 selected, right-click L4, "Paste Value" fills all four
  // and the selection stays), so they only re-anchor when the clicked cell is outside the selection.
  const anchorKeepSelection = (): void => {
    if (menu.row < 0 || menu.col < 0) return;
    const inside = sheet
      .getSelections()
      .some(
        (r) =>
          r.row >= 0 &&
          r.col >= 0 &&
          menu.row >= r.row &&
          menu.row < r.row + r.rowCount &&
          menu.col >= r.col &&
          menu.col < r.col + r.colCount,
      );
    if (inside) return;
    sheet.setActiveCell(menu.row, menu.col);
    sheet.setSelection(menu.row, menu.col, 1, 1);
  };
  const run =
    (action: () => void): (() => void) =>
    () => {
      anchor();
      action();
    };
  const focus =
    (axis: 'row' | 'col'): (() => void) =>
    () => {
      // Keep an existing whole-row/column selection that already covers the right-clicked header so
      // Insert/Delete/Hide/Format apply to ALL selected rows/columns (the official keeps the block;
      // collapsing to the single right-clicked header acted on one row — TASK 106). Only focus the
      // single header when the current selection does not already represent it (e.g. a cell range).
      const R = sheet.getRowCount(),
        C = sheet.getColumnCount();
      if (axis === 'row' && menu.row >= 0) {
        const covered = sheet
          .getSelections()
          .some(
            (r) =>
              r.col < 0 &&
              (r.row < 0 ||
                (r.row <= menu.row &&
                  menu.row < r.row + (r.rowCount < 0 ? R : r.rowCount))),
          );
        if (!covered) sheet.setSelection(menu.row, -1, 1, -1);
      }
      if (axis === 'col' && menu.col >= 0) {
        const covered = sheet
          .getSelections()
          .some(
            (r) =>
              r.row < 0 &&
              (r.col < 0 ||
                (r.col <= menu.col &&
                  menu.col < r.col + (r.colCount < 0 ? C : r.colCount))),
          );
        if (!covered) sheet.setSelection(-1, menu.col, -1, 1);
      }
    };

  const clipboardHead = (pasteSpecial: boolean): ContextItem[] => {
    const head: ContextItem[] = [
      {
        id: 'cut',
        label: cm('cut'),
        menuName: 'contextMenuCut',
        icon: 'ribbon-button-cut',
        action: () => d.executeBuiltin('cut'),
      },
      {
        id: 'copy',
        label: cm('copy'),
        menuName: 'contextMenuCopy',
        icon: 'ribbon-button-copy',
        action: () => d.executeBuiltin('copy'),
      },
      {
        id: 'pasteOptions',
        label: cm('pasteOptions'),
        menuName: 'contextMenuPaste',
        pasteRow: PASTE_ROW(d, anchorKeepSelection),
      },
    ];
    if (pasteSpecial && clip === 'copy')
      head.push({
        id: 'pasteSpecial',
        label: cm('pasteSpecial'),
        menuName: 'ContextMenuPasteSpecial',
        action: () => d.showPasteSpecial(),
      });
    return head;
  };

  if (menu.kind === 'row' || menu.kind === 'col') {
    return headerItems(
      d,
      sheet,
      menu,
      clip,
      focus(menu.kind === 'row' ? 'row' : 'col'),
      clipboardHead,
    );
  }
  if (menu.kind === 'corner') return cornerItems(d, sheet, clip, clipboardHead);
  if (menu.kind === 'cell')
    return cellItems(
      d,
      sheet,
      menu,
      clip,
      clipboardHead,
      anchor,
      anchorKeepSelection,
      run,
    );
  if (menu.kind === 'chart') return chartItems(d, sheet, menu);
  return [];
}
