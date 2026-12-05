/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 147: the everyday surfaces the ribbon battery (TASK 135/144) did not cover —
 * context menus, the status bar, the name box / formula bar and the side panels — were
 * probed on BOTH sides with `apps/designer-compare/src/t147-batt.ts` (`.probe/t147-r1*.json`).
 * Each test below pins one product fix that the both-sides diff exposed; the battery key is
 * cited per assertion.
 */
import { describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  buildContextItems,
  type ContextMenuState,
} from '../lib/context-menu-items.ts';
import { resolveText } from '../lib/resolve.ts';
import { englishResources } from '../lib/resources.ts';
import {
  commitDesignerReference,
  absoluteNameReference,
} from '../lib/designer-state.ts';
import { isDefinedNameToken } from '../lib/dialogs/GoToDialogs.tsx';

const r = (value: unknown): string => resolveText(value, englishResources);

const fakeTable = (
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): any => ({
  name: () => 'Sales',
  range: () => ({ row, col, rowCount, colCount }),
});

function fakeSheet(over: Record<string, unknown> = {}): any {
  return {
    _clipboardMode: () => 'none',
    _usedRange: () => ({ row: 4, col: 4 }),
    getHyperlink: () => null,
    getRowCount: () => 200,
    getColumnCount: () => 20,
    getActiveRowIndex: () => 12,
    getActiveColumnIndex: () => 6,
    getSelections: () => [{ row: 12, col: 6, rowCount: 1, colCount: 1 }],
    setActiveCell: vi.fn(),
    setSelection: vi.fn(),
    tables: { all: () => [] },
    comments: { get: () => null },
    threadedComments: { get: () => null },
    charts: { all: () => [] },
    getCustomNames: () => [],
    ...over,
  };
}

function fakeDesigner(sheet: any): any {
  const noop = () => undefined;
  return {
    getWorkbook: () => ({ getActiveSheet: () => sheet }),
    executeBuiltin: vi.fn(noop),
    runUndoable: vi.fn(noop),
    invalidate: noop,
    showFormatCells: noop,
    showTransformCells: noop,
    showInsertCellsDialog: noop,
    showDeleteCellsDialog: noop,
    showSort: noop,
    showNewName: noop,
    showCellTagDialog: noop,
    showDefaultValueDialog: noop,
    showRichTextDialog: noop,
    showCreateCellTemplateDialog: noop,
    showHyperlink: noop,
    commentUi: () => ({ openThread: noop, insertComment: noop }),
    showHeaderTag: noop,
    showCornerTag: noop,
    showDimensionDialog: noop,
    showHeadersDialog: noop,
    showOutlineColumnDialog: noop,
    workbookStructureProtected: false,
  };
}

const labels = (items: any[]): string[] => items.map((item) => r(item.label));
const entry = (items: any[], label: string): any =>
  items.find((item) => r(item.label) === label);

describe('cell menu picks the table variant by SELECTION, not only the clicked cell (TASK 147)', () => {
  // battery key: menus.wholeSheetCell. The trial shows the table-style menu (plain Insert/Delete
  // + Table submenu, no "Transform Cells...") whenever the SELECTION touches a table — here the
  // whole sheet is selected and the right-clicked cell (12,6) is well outside the table.
  it('right-clicking an outside cell with the whole sheet selected uses the table menu', () => {
    const sheet = fakeSheet({
      tables: { all: () => [fakeTable(0, 0, 4, 5)] },
      getSelections: () => [{ row: -1, col: -1, rowCount: -1, colCount: -1 }],
    });
    const items = buildContextItems(fakeDesigner(sheet), {
      kind: 'cell',
      row: 12,
      col: 6,
    } as ContextMenuState);
    expect(labels(items)).toContain('Table');
    expect(labels(items)).not.toContain('Transform Cells...');
    expect(entry(items, 'Insert...')).toBeUndefined();
    expect(entry(items, 'Insert')).toBeTruthy();
  });

  it('a plain cell outside a table keeps the dialog-style menu (no Table)', () => {
    const sheet = fakeSheet({
      tables: { all: () => [fakeTable(0, 0, 4, 5)] },
      getSelections: () => [{ row: 12, col: 6, rowCount: 1, colCount: 1 }],
    });
    const items = buildContextItems(fakeDesigner(sheet), {
      kind: 'cell',
      row: 12,
      col: 6,
    } as ContextMenuState);
    expect(labels(items)).not.toContain('Table');
    expect(entry(items, 'Transform Cells...')).toBeTruthy();
    expect(entry(items, 'Insert...')).toBeTruthy();
  });
});

describe('isDefinedNameToken (TASK 147)', () => {
  // battery key: nameBox.typedNameRaw / typedInvalid.
  it('accepts valid name tokens and rejects junk', () => {
    expect(isDefinedNameToken('MyName')).toBe(true);
    expect(isDefinedNameToken('Region_Total')).toBe(true);
    expect(isDefinedNameToken('nope!!')).toBe(false);
    expect(isDefinedNameToken('1abc')).toBe(false);
  });
});

describe('absoluteNameReference (TASK 147)', () => {
  it('builds an absolute Sheet!$A$1:$B$2 reference for the current selection', () => {
    const sheet = {
      name: () => 'Data',
      getRowCount: () => 200,
      getColumnCount: () => 20,
      getActiveRowIndex: () => 3,
      getActiveColumnIndex: () => 4,
      getSelections: () => [{ row: 3, col: 4, rowCount: 2, colCount: 2 }],
    };
    expect(absoluteNameReference(sheet as any)).toBe('Data!$E$4:$F$5');
  });
  it('collapses to a single cell when the selection is a row/col band', () => {
    const sheet = {
      name: () => 'Data',
      getRowCount: () => 200,
      getColumnCount: () => 20,
      getActiveRowIndex: () => 9,
      getActiveColumnIndex: () => 2,
      getSelections: () => [{ row: 9, col: -1, rowCount: 1, colCount: -1 }],
    };
    expect(absoluteNameReference(sheet as any)).toBe('Data!$C$10');
  });
});

describe('commitDesignerReference name-box behaviour (TASK 147)', () => {
  // battery key: nameBox.typedNameRaw — a valid-but-undefined name is DEFINED for the current
  // selection (workbook scope), returns true (no alert) and does not move the selection.
  it('defines a valid undefined name and does not alert', () => {
    const sheet = fakeSheet({
      name: () => 'Data',
      getSelections: () => [{ row: 3, col: 4, rowCount: 2, colCount: 2 }],
    });
    const addCustomName = vi.fn();
    const d: any = {
      getWorkbook: () => ({
        getActiveSheet: () => sheet,
        getSheetCount: () => 1,
        getSheet: () => sheet,
        addCustomName,
        getCustomNames: () => [],
      }),
      invalidate: vi.fn(),
      setNameBoxSelection: vi.fn(),
    };
    expect(commitDesignerReference(d, 'MyName')).toBe(true);
    expect(addCustomName).toHaveBeenCalledWith(
      'MyName',
      'Data!$E$4:$F$5',
      0,
      0,
      '',
    );
  });

  // battery key: nameBox.typedInvalid — a genuinely invalid entry alerts (returns false).
  it('alerts on a syntactically invalid entry', () => {
    const sheet = fakeSheet({ name: () => 'Data' });
    const addCustomName = vi.fn();
    const d: any = {
      getWorkbook: () => ({
        getActiveSheet: () => sheet,
        getSheetCount: () => 1,
        getSheet: () => sheet,
        addCustomName,
        getCustomNames: () => [],
      }),
      invalidate: vi.fn(),
      setNameBoxSelection: vi.fn(),
    };
    expect(commitDesignerReference(d, 'nope!!')).toBe(false);
    expect(addCustomName).not.toHaveBeenCalled();
  });

  // battery key: nameBox.typedB7 — navigating from the name box drops the shape selection,
  // so the box can show the new cell reference instead of the stale shape name.
  it('drops the floating-object selection when navigating', () => {
    let shapeSelected = true;
    const shape = {
      isSelected: vi.fn((v?: boolean) =>
        v === undefined ? shapeSelected : (shapeSelected = v),
      ),
    };
    const sheet = fakeSheet({
      name: () => 'Data',
      shapes: { all: () => [shape] },
      _userSetActiveCell: vi.fn((row: number, col: number) => {
        /* active moves */ void row;
        void col;
      }),
    });
    const d: any = {
      gc: GC,
      getWorkbook: () => ({
        getActiveSheet: () => sheet,
        setActiveSheet: vi.fn(),
        getSheetCount: () => 1,
        getSheet: () => sheet,
        getCustomNames: () => [],
      }),
      invalidate: vi.fn(),
      setNameBoxSelection: vi.fn(),
    };
    expect(commitDesignerReference(d, 'B7')).toBe(true);
    expect(shapeSelected).toBe(false);
  });
});
