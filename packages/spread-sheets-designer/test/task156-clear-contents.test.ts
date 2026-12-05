/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 156 item 7 (`.probe/t157/k3.mjs` + `k8.mjs`, both sides, real right-clicks):
 * "Clear Contents" from the CELL context menu acts on the whole current selection —
 * B4:B5 held ZZZ/YYY, right-click inside the block, Clear Contents → BOTH cells empty and the
 * 2x1 selection stays. (Ours first collapsed the selection to the right-clicked cell and cleared
 * only ZZZ.) Right-clicking OUTSIDE the selection still re-anchors (TASK 106 evidence). */
import { describe, expect, it, vi } from 'vitest';

import {
  buildContextItems,
  type ContextMenuState,
} from '../lib/context-menu-items.ts';

/** Minimal stand-in for a core Worksheet (same shape as task156-context-menu-data.test.ts). */
function fakeSheet(
  selections: {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  }[],
): any {
  return {
    _clipboardMode: () => 'none',
    _usedRange: () => ({ row: 4, col: 5 }),
    getHyperlink: () => null,
    getRowHeight: () => 20,
    getColumnWidth: () => 70,
    getRowCount: () => 200,
    getColumnCount: () => 20,
    getActiveRowIndex: () => selections[0]!.row,
    getActiveColumnIndex: () => selections[0]!.col,
    getSelections: () => selections,
    setActiveCell: vi.fn(),
    setSelection: vi.fn(),
    tables: { all: () => [] },
    comments: { get: () => null },
    threadedComments: { get: () => null },
    charts: { all: () => [], get: () => null },
  };
}

function fakeDesigner(sheet: any): any {
  const noop = () => undefined;
  return {
    getWorkbook: () => ({
      getActiveSheet: () => sheet,
      contextMenu: { menuData: [] },
    }),
    executeBuiltin: vi.fn(noop),
    executeSpecial: vi.fn(noop),
    runUndoable: vi.fn(noop),
    invalidate: noop,
    showFormatCells: noop,
    showSort: noop,
    showNewName: noop,
    showHyperlink: noop,
    showPasteSpecial: noop,
    showInsertCellsDialog: noop,
    showDeleteCellsDialog: noop,
    showTransformCells: noop,
    showHeaderTag: noop,
    showCornerTag: noop,
    showDimensionDialog: noop,
    showHeadersDialog: noop,
    showOutlineColumnDialog: noop,
    showDialog: noop,
  };
}

const menu = (row: number, col: number): ContextMenuState => ({
  kind: 'cell',
  row,
  col,
});

function clearAction(sheet: any) {
  const d = fakeDesigner(sheet);
  const items = buildContextItems(d, menu(3, 1));
  const item = items.find((x) => x.id === 'clear');
  expect(item).toBeTruthy();
  return { d, item: item! };
}

describe('TASK 156 Clear Contents keeps the selection', () => {
  it('right-click inside a multi-cell selection clears ALL of it and never re-anchors', () => {
    const sheet = fakeSheet([{ row: 3, col: 1, rowCount: 2, colCount: 1 }]); // B4:B5
    const { d, item } = clearAction(sheet);
    item.action!();
    expect(d.executeBuiltin).toHaveBeenCalledWith('clearContent');
    expect(sheet.setSelection).not.toHaveBeenCalled(); // trial: selection stays 2x1 (k8.mjs selAfter)
    expect(sheet.setActiveCell).not.toHaveBeenCalled();
  });

  it('right-click outside the selection still re-anchors to the clicked cell', () => {
    const sheet = fakeSheet([{ row: 0, col: 0, rowCount: 1, colCount: 1 }]); // A1; menu at B4
    const { d, item } = clearAction(sheet);
    item.action!();
    expect(d.executeBuiltin).toHaveBeenCalledWith('clearContent');
    expect(sheet.setActiveCell).toHaveBeenCalledWith(3, 1);
    expect(sheet.setSelection).toHaveBeenCalledWith(3, 1, 1, 1);
  });
});
