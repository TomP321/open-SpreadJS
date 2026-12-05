import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Table, Worksheet } from '../core-internals.ts';
import type { ContextItem, ContextSubItem } from './types.ts';
import { cm } from './labels.ts';

interface TableRef {
  table: Table;
  range: { row: number; col: number; rowCount: number; colCount: number };
}

/** Table whose range contains the cell (null when outside any table). */
export function tableAt(
  sheet: { tables: { all(): Table[] } },
  row: number,
  col: number,
): TableRef | null {
  for (const table of sheet.tables.all()) {
    const r = table.range();
    if (
      row >= r.row &&
      row < r.row + r.rowCount &&
      col >= r.col &&
      col < r.col + r.colCount
    )
      return {
        table,
        range: {
          row: r.row,
          col: r.col,
          rowCount: r.rowCount,
          colCount: r.colCount,
        },
      };
  }
  return null;
}

/** Selection bounds clamped to the table so Insert/Delete submenu actions stay inside it. */
function selectionBounds(
  sheet: Worksheet,
  range: TableRef['range'],
): { startRow: number; endRow: number; startCol: number; endCol: number } {
  const sel = sheet.getSelections()[0] ?? {
    row: -1,
    col: -1,
    rowCount: 0,
    colCount: 0,
  };
  const startRow = sel.row >= range.row ? sel.row : range.row;
  const endRow =
    sel.row >= 0 &&
    sel.rowCount > 0 &&
    sel.row + sel.rowCount - 1 <= range.row + range.rowCount - 1
      ? sel.row + sel.rowCount - 1
      : range.row + range.rowCount - 1;
  const startCol = sel.col >= range.col ? sel.col : range.col;
  const endCol =
    sel.col >= 0 &&
    sel.colCount > 0 &&
    sel.col + sel.colCount - 1 <= range.col + range.colCount - 1
      ? sel.col + sel.colCount - 1
      : range.col + range.colCount - 1;
  return { startRow, endRow, startCol, endCol };
}

export function insertTableSubmenu(
  d: Designer,
  sheet: Worksheet,
  ref: TableRef,
): ContextItem {
  const bounds = selectionBounds(sheet, ref.range);
  const submenu: ContextSubItem[] = [
    {
      id: 'tableColumnsLeft',
      label: cm('tableColumnsToTheLeft'),
      menuName: 'tableInsertColumnsLeftForContextMenu',
      icon: 'context-insert-columns-left',
      action: () =>
        d.runUndoable('tableInsert', {
          where: 'columns',
          at: bounds.startCol,
          count: Math.max(1, bounds.endCol - bounds.startCol + 1),
          table: String(ref.table.name()),
        }),
    },
  ];
  if (bounds.endCol === ref.range.col + ref.range.colCount - 1)
    submenu.push({
      id: 'tableColumnsRight',
      label: cm('tableColumnsToTheRight'),
      menuName: 'tableInsertColumnsRightForContextMenu',
      icon: 'context-insert-columns-right',
      action: () =>
        d.runUndoable('tableInsert', {
          where: 'columns',
          at: bounds.endCol + 1,
          count: Math.max(1, bounds.endCol - bounds.startCol + 1),
          table: String(ref.table.name()),
        }),
    });
  submenu.push({
    id: 'tableRowsAbove',
    label: cm('tableRowsAbove'),
    menuName: 'tableInsertRowsAboveForContextMenu',
    icon: 'context-insert-rows-above',
    action: () =>
      d.runUndoable('tableInsert', {
        where: 'rows',
        at: bounds.startRow,
        count: Math.max(1, bounds.endRow - bounds.startRow + 1),
        table: String(ref.table.name()),
      }),
  });
  if (bounds.endRow === ref.range.row + ref.range.rowCount - 1)
    submenu.push({
      id: 'tableRowBelow',
      label: cm('tableRowBelow'),
      menuName: 'tableInsertRowsBelowForContextMenu',
      icon: 'context-insert-rows-below',
      action: () =>
        d.runUndoable('tableInsert', {
          where: 'rows',
          at: bounds.endRow + 1,
          count: Math.max(1, bounds.endRow - bounds.startRow + 1),
          table: String(ref.table.name()),
        }),
    });
  return {
    id: 'insert',
    label: cm('insert'),
    menuName: 'tableInsert',
    submenu,
  };
}

export function deleteTableSubmenu(
  d: Designer,
  sheet: Worksheet,
  ref: TableRef,
): ContextItem {
  const bounds = selectionBounds(sheet, ref.range);
  return {
    id: 'delete',
    label: cm('delete'),
    menuName: 'tableDelete',
    submenu: [
      {
        id: 'tableColumns',
        label: cm('tableColumns'),
        menuName: 'tableDeleteColumnsForContextMenu',
        icon: 'context-delete-columns',
        action: () =>
          d.runUndoable('tableDelete', {
            what: 'columns',
            at: bounds.startCol,
            count: Math.max(1, bounds.endCol - bounds.startCol + 1),
            table: String(ref.table.name()),
          }),
      },
      {
        id: 'tableRows',
        label: cm('tableRows'),
        menuName: 'tableDeleteRowsForContextMenu',
        icon: 'context-delete-rows',
        action: () =>
          d.runUndoable('tableDelete', {
            what: 'rows',
            at: bounds.startRow,
            count: Math.max(1, bounds.endRow - bounds.startRow + 1),
            table: String(ref.table.name()),
          }),
      },
    ],
  };
}

export function tableItem(
  d: Designer,
  sheet: Worksheet,
  table: Table | null,
): ContextItem {
  void sheet;
  const name = table ? String(table.name()) : '';
  return {
    id: 'table',
    label: cm('table'),
    menuName: 'table',
    submenu: [
      {
        id: 'totalsRow',
        label: cm('totalsRow'),
        menuName: 'totalsRow',
        icon: 'context-table-totals',
        action: () => d.runUndoable('toggleTableTotalsRow', { table: name }),
      },
      {
        id: 'convertToRange',
        label: cm('convertToRange'),
        menuName: 'contextMenuTableToRange',
        icon: 'context-convert-range',
        action: () => d.showConvertTableDialog(name),
      },
      // The trial performs no model change here for unbound tables.
      {
        id: 'convertToDataTable',
        label: cm('convertToDataTable'),
        menuName: 'TableConvertToDataTable',
        icon: 'context-convert-datatable',
        action: () => undefined,
        disabled: !table,
      },
    ],
  };
}
