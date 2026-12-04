import type { Table, Worksheet } from '../core-internals.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { appendCommentItems } from './comments.ts';
import { cm, res } from './labels.ts';
import { shiftSubmenu } from './paste-row.ts';
import { sortItem } from './sort-link.ts';
import { deleteTableSubmenu, insertTableSubmenu, pivotAt, tableAt, tableItem } from './table-menu.ts';
import type { ContextItem, ContextMenuState } from './types.ts';

export function buildCellItems(d: Designer, sheet: Worksheet, menu: ContextMenuState, clip: 'none' | 'copy' | 'cut', clipboardHead: (pasteSpecial: boolean) => ContextItem[], run: (action: () => void) => () => void, anchor: () => void, anchorKeepSelection: () => void): ContextItem[] {
  // TASK 147 (battery key menus.wholeSheetCell): the trial picks the table-style menu (plain
  // Insert/Delete + Table submenu, no Transform Cells) when the SELECTION touches a table —
  // not only when the right-clicked cell is inside one. Right-clicking an empty cell with the
  // whole sheet selected gives the table menu; a plain multi-cell range outside a table keeps
  // the dialog-style Insert.../Delete... + Transform Cells.
  const touchesTable = (table: Table): boolean => sheet.getSelections().some((selection) => {
    const range = table.range();
    const startRow = selection.row < 0 ? 0 : selection.row, rowCount = selection.row < 0 || selection.rowCount < 0 ? sheet.getRowCount() : selection.rowCount;
    const startCol = selection.col < 0 ? 0 : selection.col, colCount = selection.col < 0 || selection.colCount < 0 ? sheet.getColumnCount() : selection.colCount;
    return startRow < range.row + range.rowCount && startRow + rowCount > range.row && startCol < range.col + range.colCount && startCol + colCount > range.col;
  });
  const selectionTable = sheet.tables.all().find(touchesTable);
  const inTable = tableAt(sheet, menu.row, menu.col) ?? (selectionTable ? { table: selectionTable, range: selectionTable.range() } : null);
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
      items.push(insertTableSubmenu(d, sheet, inTable), deleteTableSubmenu(d, sheet, inTable));
    } else {
      items.push(
        { id: 'insertCells', label: cm('insert2'), menuName: 'insertDialog', action: run(() => d.showInsertCellsDialog()) },
        { id: 'deleteCells', label: cm('delete2'), menuName: 'deleteDialog', action: run(() => d.showDeleteCellsDialog()) },
      );
    }
  } else if (clip === 'copy') {
    if (inTable) items.push(insertTableSubmenu(d, sheet, inTable), deleteTableSubmenu(d, sheet, inTable));
    else items.push({ id: 'deleteCells', label: cm('delete2'), menuName: 'deleteDialog', action: run(() => d.showDeleteCellsDialog()) });
  } else {
    items.push({ id: 'deleteCells', label: cm('delete2'), menuName: 'deleteDialog', action: run(() => d.showDeleteCellsDialog()) });
  }
  items.push({ id: 'clear', label: cm('clearContents'), menuName: 'gc.spread.contextMenu.clearContents', action: () => { anchorKeepSelection(); d.executeBuiltin('clearContent'); } });
  if (clip === 'copy' && !inTable) items.push({ id: 'insertCopiedCells', label: cm('insertCopiedCells2'), menuName: 'insertCopiedCells', action: () => undefined, submenu: shiftSubmenu(d, 'copied', run) });
  if (clip === 'cut' && !inTable) items.push({ id: 'insertCutCells', label: cm('insertCutCells2'), menuName: 'insertCutCells', action: () => undefined, submenu: shiftSubmenu(d, 'cut', run) });
  items.push(
    { id: 'filter', label: cm('filter'), menuName: 'gc.spread.contextMenu.filter', action: run(() => d.executeBuiltin('setFilterData')) },
    sortItem(d, sheet, inPivot),
  );
  if (inTable) items.push(tableItem(d, sheet, inTable.table));
  appendCommentItems(d, sheet, menu, items, run, anchor);
  items.push(
    { id: 'format', label: res(d, 'formatCells', 'Format Cells...'), menuName: 'formatCells', icon: 'context-format-cells', action: run(() => d.showFormatCells()) },
  );
  if (!inTable && !inPivot) items.push({ id: 'transform', label: cm('transformCells'), menuName: 'transformCells', icon: 'context-transform-cells', action: run(() => d.showTransformCells()) });
  const linkedCell = sheet.getHyperlink(menu.row, menu.col);
  if (linkedCell?.url) {
    /* TASK 157 item 6 (`.probe/t157/k46-link-comment.mjs`, 19.2.5 trial, real right-click on a
     * cell that carries a hyperlink): the trial replaces the "Link..." row with
     * "Edit Hyperlink...", "Open Hyperlink" and "Remove Hyperlink" at the same place, in that
     * order. "Remove Hyperlink" is undoable and records `Designer.removeHyperlink`. */
    items.push(
      { id: 'editHyperlink', label: cm('editHyperlink') + '...', menuName: 'editHyperlink', icon: 'context-link', action: run(() => d.showHyperlink()) },
      {
        id: 'openHyperlink', label: cm('openHyperlink'), menuName: 'openHyperlink',
        action: () => {
          let name = '_blank';
          switch (linkedCell.target) {
            case 1: name = '_self'; break;
            case 2: name = '_parent'; break;
            case 3: name = '_top'; break;
          }
          window.open(String(linkedCell.url), name);
        },
      },
      { id: 'removeHyperlink', label: cm('removeHyperlink'), menuName: 'removeHyperlink', icon: 'context-link', action: () => d.runUndoable('removeHyperlink', { row: menu.row, col: menu.col }) },
    );
  } else {
    items.push({ id: 'link', label: cm('link'), menuName: 'link', icon: 'context-link', action: run(() => d.showHyperlink()) });
  }
  items.push(
    { id: 'richText', label: cm('richText'), menuName: 'richText', icon: 'context-rich-text', action: run(() => d.showRichTextDialog(menu.row, menu.col)) },
    { id: 'defineName', label: cm('defineName'), menuName: 'defineName', action: run(() => d.showNewName()) },
    { id: 'tag', label: cm('tag'), menuName: 'cellTag', action: run(() => d.showCellTagDialog(menu.row, menu.col)) },
    { id: 'defaultValue', label: cm('defaultValue'), menuName: 'defaultValue', action: run(() => d.showDefaultValueDialog(menu.row, menu.col)) },
    { id: 'createTemplate', label: cm('createCellTemplate'), menuName: 'createNamedCellTemplate', action: run(() => d.showCreateCellTemplateDialog()) },
  );
  return items;
}
