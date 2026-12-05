import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';
import type {
  ContextItem,
  ContextMenuState,
  ClipboardMode,
  ClipboardHead,
} from './types.ts';
import { cm, res } from './labels.ts';

export function headerItems(
  d: Designer,
  sheet: Worksheet,
  menu: ContextMenuState,
  clip: ClipboardMode,
  select: () => void,
  clipboardHead: ClipboardHead,
): ContextItem[] {
  const isRow = menu.kind === 'row';
  const items: ContextItem[] = clipboardHead(clip !== 'none');
  if (clip === 'none')
    items.push({
      id: 'insert',
      label: cm('insert'),
      menuName: isRow
        ? 'gc.spread.contextMenu.insertRows'
        : 'gc.spread.contextMenu.insertColumns',
      action: () => {
        select();
        d.executeBuiltin(isRow ? 'insertSheetRows' : 'insertSheetColumns');
      },
    });
  items.push(
    {
      id: 'delete',
      label: cm('delete'),
      menuName: isRow
        ? 'gc.spread.contextMenu.deleteRows'
        : 'gc.spread.contextMenu.deleteColumns',
      action: () => {
        select();
        d.executeBuiltin(isRow ? 'deleteSheetRows' : 'deleteSheetColumns');
      },
    },
    {
      id: 'clear',
      label: cm('clearContents'),
      menuName: 'gc.spread.contextMenu.clearContents',
      action: () => {
        select();
        d.executeBuiltin('clearContent');
      },
    },
  );
  if (clip === 'copy')
    items.push({
      id: 'insertCopiedCells',
      label: cm('insertCopiedCells'),
      menuName: isRow
        ? 'gc.spread.contextMenu.rowHeaderinsertCopiedCells'
        : 'gc.spread.contextMenu.colHeaderinsertCopiedCells',
      action: () => {
        select();
        d.runUndoable('insertCopiedCellsDirection', {
          direction: isRow ? 'down' : 'right',
        });
      },
    });
  if (clip === 'cut')
    items.push({
      id: 'insertCutCells',
      label: cm('insertCutCells'),
      menuName: isRow
        ? 'gc.spread.contextMenu.rowHeaderinsertCutCells'
        : 'gc.spread.contextMenu.colHeaderinsertCutCells',
      action: () => {
        select();
        d.runUndoable('insertCutCellsDirection', {
          direction: isRow ? 'down' : 'right',
        });
      },
    });
  items.push({
    id: 'format',
    label: res(d, 'formatCells', 'Format Cells...'),
    menuName: 'formatCells',
    icon: 'context-format-cells',
    action: () => {
      select();
      d.showFormatCells();
    },
  });
  // The trial shows "Transform Cells..." on both header menus; a header fully inside a
  // table behaves like a table cell and the trial suppresses it there (.probe/t51 evidence:
  // live plain-sheet probe shows it on col C, the table-covered pass2 crop did not).
  const headerInTable = isRow
    ? sheet.tables.all().some((t) => {
        const r = t.range();
        return menu.row >= r.row && menu.row < r.row + r.rowCount;
      })
    : sheet.tables.all().some((t) => {
        const r = t.range();
        return menu.col >= r.col && menu.col < r.col + r.colCount;
      });
  if (!headerInTable)
    items.push({
      id: 'transform',
      label: cm('transformCells'),
      menuName: 'transformCells',
      icon: 'context-transform-cells',
      action: () => {
        select();
        d.showTransformCells();
      },
    });
  items.push(
    {
      id: 'tag',
      label: cm('tag'),
      menuName: isRow ? 'rowTag' : 'colTag',
      action: () => {
        select();
        d.showHeaderTag(isRow ? 'row' : 'col', isRow ? menu.row : menu.col);
      },
    },
    /* TASK 122: these two labels followed the loaded language package via `contextMenu`. */
    {
      id: 'size',
      label: isRow
        ? res(d, 'rowHeight', 'Row Height...')
        : res(d, 'columnWidth', 'Column Width...'),
      menuName: isRow ? 'rowHeight' : 'columnWidth',
      action: () => {
        select();
        d.showDimensionDialog(isRow ? 'row' : 'column');
      },
    },
    {
      id: 'hide',
      label: cm('hide'),
      menuName: isRow
        ? 'gc.spread.contextMenu.hideRows'
        : 'gc.spread.contextMenu.hideColumns',
      action: () => {
        select();
        d.executeBuiltin(isRow ? 'hideRows' : 'hideColumns');
      },
    },
    {
      id: 'unhide',
      label: cm('unhide'),
      menuName: isRow
        ? 'gc.spread.contextMenu.unhideRows'
        : 'gc.spread.contextMenu.unhideColumns',
      action: () => {
        select();
        d.executeBuiltin(isRow ? 'unHideRows' : 'unHideColumns');
      },
    },
    {
      id: 'headers',
      label: cm('headers'),
      menuName: isRow ? 'rowHeaders' : 'columnHeaders',
      action: () => {
        select();
        d.showHeadersDialog(isRow ? 'row' : 'col', isRow ? menu.row : menu.col);
      },
    },
  );
  if (!isRow)
    items.push({
      id: 'outlineColumn',
      label: cm('outlineColumn'),
      menuName: 'contextMenuOutlineColumn',
      action: () => {
        select();
        d.showOutlineColumnDialog(menu.col);
      },
    });
  return items;
}
