import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Table, Worksheet } from '../core-internals.ts';
import type {
  ContextItem,
  ContextMenuState,
  ClipboardMode,
  ClipboardHead,
  ContextAction,
} from './types.ts';
import { cm, res } from './labels.ts';
import {
  tableAt,
  insertTableSubmenu,
  deleteTableSubmenu,
  tableItem,
} from './table-items.ts';
import { pivotAt } from './range-queries.ts';
import { sortItem } from './sort-item.ts';
import { shiftSubmenu } from './clipboard-items.ts';
import { appendCommentItems } from './comment-items.ts';
import { appendHyperlinkItems } from './hyperlink-items.ts';

export function cellItems(
  d: Designer,
  sheet: Worksheet,
  menu: ContextMenuState,
  clip: ClipboardMode,
  clipboardHead: ClipboardHead,
  anchor: () => void,
  anchorKeepSelection: () => void,
  run: ContextAction,
): ContextItem[] {
  // TASK 147 (battery key menus.wholeSheetCell): the trial picks the table-style menu (plain
  // Insert/Delete + Table submenu, no Transform Cells) when the SELECTION touches a table —
  // not only when the right-clicked cell is inside one. Right-clicking an empty cell with the
  // whole sheet selected gives the table menu; a plain multi-cell range outside a table keeps
  // the dialog-style Insert.../Delete... + Transform Cells.
  const touchesTable = (table: Table): boolean =>
    sheet.getSelections().some((selection) => {
      const range = table.range();
      const selectionRow = selection.row < 0 ? 0 : selection.row;
      const selectionRowCount =
        selection.row < 0 || selection.rowCount < 0
          ? sheet.getRowCount()
          : selection.rowCount;
      const selectionCol = selection.col < 0 ? 0 : selection.col;
      const selectionColCount =
        selection.col < 0 || selection.colCount < 0
          ? sheet.getColumnCount()
          : selection.colCount;
      return (
        selectionRow < range.row + range.rowCount &&
        selectionRow + selectionRowCount > range.row &&
        selectionCol < range.col + range.colCount &&
        selectionCol + selectionColCount > range.col
      );
    });
  const selectionTable = sheet.tables.all().find(touchesTable);
  const inTable =
    tableAt(sheet, menu.row, menu.col) ??
    (selectionTable
      ? { table: selectionTable, range: selectionTable.range() }
      : null);
  // Pivot-table range behaves like a menu-wise table: the trial suppresses
  // "Transform Cells..." there (.probe/t51/out/official/menu-pivot-sub7.png).
  // T55 pass 2 Custom Sort rule: the live trial keeps "Custom Sort..." ENABLED for plain,
  // empty and table cells (hover-read in ?side=official, 2026-11-18; the greyed items in
  // menu-tablecell/menu-cell-sub7.png belong to dimmed/modal captures), while
  // menu-pivot-sub7.png shows the only genuine grey — inside a pivot range.
  const inPivot = pivotAt(sheet, menu.row, menu.col);
  const items: ContextItem[] = clipboardHead(clip !== 'none');
  if (clip === 'none') {
    if (inTable) {
      items.push(
        insertTableSubmenu(d, sheet, inTable),
        deleteTableSubmenu(d, sheet, inTable),
      );
    } else {
      items.push(
        {
          id: 'insertCells',
          label: cm('insert2'),
          menuName: 'insertDialog',
          action: run(() => d.showInsertCellsDialog()),
        },
        {
          id: 'deleteCells',
          label: cm('delete2'),
          menuName: 'deleteDialog',
          action: run(() => d.showDeleteCellsDialog()),
        },
      );
    }
  } else if (clip === 'copy') {
    if (inTable)
      items.push(
        insertTableSubmenu(d, sheet, inTable),
        deleteTableSubmenu(d, sheet, inTable),
      );
    else
      items.push({
        id: 'deleteCells',
        label: cm('delete2'),
        menuName: 'deleteDialog',
        action: run(() => d.showDeleteCellsDialog()),
      });
  } else {
    items.push({
      id: 'deleteCells',
      label: cm('delete2'),
      menuName: 'deleteDialog',
      action: run(() => d.showDeleteCellsDialog()),
    });
  }
  items.push({
    id: 'clear',
    label: cm('clearContents'),
    menuName: 'gc.spread.contextMenu.clearContents',
    action: () => {
      anchorKeepSelection();
      d.executeBuiltin('clearContent');
    },
  });
  if (clip === 'copy' && !inTable)
    items.push({
      id: 'insertCopiedCells',
      label: cm('insertCopiedCells2'),
      menuName: 'insertCopiedCells',
      action: () => undefined,
      submenu: shiftSubmenu(d, 'copied', run),
    });
  if (clip === 'cut' && !inTable)
    items.push({
      id: 'insertCutCells',
      label: cm('insertCutCells2'),
      menuName: 'insertCutCells',
      action: () => undefined,
      submenu: shiftSubmenu(d, 'cut', run),
    });
  items.push(
    {
      id: 'filter',
      label: cm('filter'),
      menuName: 'gc.spread.contextMenu.filter',
      action: run(() => d.executeBuiltin('setFilterData')),
    },
    sortItem(d, sheet, inPivot),
  );
  if (inTable) items.push(tableItem(d, sheet, inTable.table));
  appendCommentItems(d, sheet, menu, items, anchor, run);
  items.push({
    id: 'format',
    label: res(d, 'formatCells', 'Format Cells...'),
    menuName: 'formatCells',
    icon: 'context-format-cells',
    action: run(() => d.showFormatCells()),
  });
  if (!inTable && !inPivot)
    items.push({
      id: 'transform',
      label: cm('transformCells'),
      menuName: 'transformCells',
      icon: 'context-transform-cells',
      action: run(() => d.showTransformCells()),
    });
  appendHyperlinkItems(d, sheet, menu, items, run);
  items.push(
    {
      id: 'richText',
      label: cm('richText'),
      menuName: 'richText',
      icon: 'context-rich-text',
      action: run(() => d.showRichTextDialog(menu.row, menu.col)),
    },
    {
      id: 'defineName',
      label: cm('defineName'),
      menuName: 'defineName',
      action: run(() => d.showNewName()),
    },
    {
      id: 'tag',
      label: cm('tag'),
      menuName: 'cellTag',
      action: run(() => d.showCellTagDialog(menu.row, menu.col)),
    },
    {
      id: 'defaultValue',
      label: cm('defaultValue'),
      menuName: 'defaultValue',
      action: run(() => d.showDefaultValueDialog(menu.row, menu.col)),
    },
    {
      id: 'createTemplate',
      label: cm('createCellTemplate'),
      menuName: 'createNamedCellTemplate',
      action: run(() => d.showCreateCellTemplateDialog()),
    },
  );
  return items;
}
