// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 68: the dialog pairwise sweep fixes. Expectations follow the v19 trial
 * measured black-box (docs/STATUS.md, TASK 68; screenshots .probe/t68/pairs*):
 *  - the trial's commandMap names (`insertCells`, `rowHeight`, `defaultRowHeight`,
 *    `indicatorPage`, `defineName`, `barCodeSetting`, `addCellState`,
 *    `insertSlicer`, `moveChartDialog`, ...) open their dialogs through the
 *    public `executeCommand` too;
 *  - closing a dialog with Cancel/Escape is silent: NO "Error: Cancelled"
 *    message box (the systemic pollution the sweep exposed);
 *  - Standard Height/Width write the sheet default via `setRowHeight(-1)` /
 *    `setColumnWidth(-1)`;
 *  - Create Table expands a lone cell to the current region in absolute style;
 *  - Create Sparklines defaults the data range to the current region.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  executeDesignerCommand,
  executeDesignerSpecial,
} from '../lib/designer-commands.ts';
import { applyBuiltin } from '../lib/commands/actions.ts';
import {
  showInsertCellsDialog,
  showDeleteCellsDialog,
} from '../lib/designer-dialogs.ts';
import {
  showDefaultDimensionDialog,
  showDimensionDialog,
  showProtectSheet,
} from '../lib/designer-sheet-dialogs.ts';
import {
  showGoalSeek,
  showInsertSlicerDialog,
  showInsertTable,
  showNewName,
  showSubtotal,
  showTextToColumns,
} from '../lib/designer-data-dialogs.ts';
import {
  showBarcodeDialog,
  showChartCommandDialog,
} from '../lib/designer-shapes.ts';
import {
  addCellState,
  showManageCellStatesDialog,
} from '../lib/designer-custom-styles.ts';
import { showPageSetup } from '../lib/designer-print.ts';

function makeSheet(workbook: GC.Spread.Sheets.Workbook) {
  const sheet = workbook.getActiveSheet();
  const rows = [
    ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
    ['North', 120, 135, 150, 165, null],
    ['South', 90, 105, 95, 125, null],
    ['East', 75, 80, 90, 100, null],
    ['West', 110, 115, 105, 130, null],
  ];
  rows.forEach((row, r) =>
    row.forEach((value, c) => {
      if (value !== null) sheet.setValue(r, c, value);
    }),
  );
  for (let r = 1; r <= 4; r++)
    sheet.setFormula(r, 5, `=SUM(B${r + 1}:E${r + 1})`);
  workbook.calculate();
  sheet.setActiveCell(1, 1);
  return sheet;
}

interface Opened {
  name: string;
  data: any;
  ok: (data: any) => void;
}

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  const opened: Opened[] = [];
  const boxes: { text: string; title: string }[] = [];
  const d: any = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    dialog: null as any,
    _recentCommands: [],
    _cellStatesDraft: null,
    _pageSetupSynced: new WeakSet(),
    _settingsBefore: null,
    opened,
    boxes,
    getCommand: () => undefined,
    executeSpecial: (name: string, value: unknown) =>
      executeDesignerSpecial(d, name, value),
    runUndoable: (_name: string, _args: any) => undefined,
    print: () => undefined,
    showCameraDialog: () => undefined,
    showSparklineDialog: () => undefined,
    showDialog: (
      name: string,
      data: any,
      success: (data: any) => void,
      error?: (error: unknown) => void,
    ) => {
      const record: Opened = { name, data, ok: success };
      opened.push(record);
      d.dialog = { name, data, success, error: error ?? (() => undefined) };
      return record;
    },
    /** Mirrors Designer.closeDialog: submit runs success (failures reach the
     *  error callback like DialogHost does), cancel rejects with 'Cancelled'. */
    closeDialog: (name: string, submit: boolean) => {
      const dialog = d.dialog;
      d.dialog = null;
      if (!dialog) return;
      if (submit) {
        try {
          dialog.success?.(dialog.data);
        } catch (error) {
          dialog.error?.(error);
        }
      } else dialog.error?.(new Error('Cancelled'));
    },
    showMessageBox: (text: string, title: string) => {
      boxes.push({ text, title });
    },
    executeCommand: (name: string, property?: string, value?: unknown) =>
      executeDesignerCommand(d, name, property, value),
  };
  /* Real openers so the routing test observes the actual template names. */
  const real: Record<string, (...args: any[]) => void> = {
    showInsertCellsDialog,
    showDeleteCellsDialog,
    showDimensionDialog,
    showDefaultDimensionDialog,
    showProtectSheet,
    showPageSetup,
    showInsertTable,
    showGoalSeek,
    showSubtotal,
    showTextToColumns,
    showManageCellStatesDialog,
    showInsertSlicerDialog,
    showBarcodeDialog,
    showChartCommandDialog,
    addCellState,
    showNewName,
  };
  for (const [key, fn] of Object.entries(real))
    d[key] = (...args: any[]) => fn(d, ...args);
  return d;
}

function makeAll() {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = makeSheet(workbook);
  return { workbook, sheet, d: makeDesigner(workbook) };
}

describe('TASK 68 executeCommand routing (official commandMap names)', () => {
  it('opens the trial dialogs for the formerly dead command names', () => {
    const { d, sheet } = makeAll();
    const expectations: [string, string][] = [
      ['insertCells', 'insertCellsDialogTemplate'],
      ['deleteCells', 'deleteCellsDialogTemplate'],
      ['rowHeight', 'rowHeightDialogTemplate'],
      ['columnWidth', 'columnWidthDialogTemplate'],
      ['defaultRowHeight', 'defaultRowHeightDialogTemplate'],
      ['defaultColumnWidth', 'defaultColumnWidthDialogTemplate'],
      ['indicatorPage', 'pageSetupDialog'],
      ['defineName', 'newNameTemplate'],
      ['cellStates', 'cellStateManagerTemplate'],
      ['manageCellState', 'cellStateManagerTemplate'],
      ['insertSlicer', 'insertSlicerDialogTemplate'],
      ['barCodeSetting', 'barcodeDialogTemplate'],
      ['moveChartDialog', 'moveChartDialogTemplate'],
      ['protectSheet', 'protectSheetDialogTemplate'],
      ['goalSeek', 'GoalSeekDialogTemplate'],
      ['subtotal', 'subTotalDialogTemplate'],
    ];
    for (const [command, template] of expectations) {
      d.opened.length = 0;
      // TASK 158: `Subtotal` refuses a single-row selection with the trial's message box BEFORE
      // opening the dialog (`.probe/t158/v3-official.json` `sub_guard`, identical on both sides),
      // so the dialog case needs the multi-row selection the trial's own flow starts from.
      // The selection is set explicitly every round so no case inherits the previous one's.
      const wide = command === 'subtotal';
      sheet.setSelection(0, 0, wide ? 5 : 1, wide ? 2 : 1);
      expect(d.executeCommand(command), command).toBe(true);
      expect(
        d.opened.map((o: Opened) => o.name),
        command,
      ).toContain(template);
    }
  });

  it('chart dialog commands resolve the chart (no chart: only Move Chart opens)', () => {
    const { d } = makeAll();
    d.executeCommand('changeChartTypeDialog');
    expect(d.opened).toHaveLength(0);
    d.executeCommand('selectData');
    expect(d.opened).toHaveLength(0);
    d.executeCommand('moveChartDialog');
    expect(d.opened.map((o: Opened) => o.name)).toContain(
      'moveChartDialogTemplate',
    );
  });

  it('still returns false for unknown names (no accidental routing)', () => {
    const { d } = makeAll();
    expect(d.executeCommand('notARealCommandAtAll')).toBe(false);
  });
});

describe('TASK 68 no error box on Cancel', () => {
  it('closing a dialog does not show an "Error: Cancelled" message box', () => {
    const { d, sheet } = makeAll();
    for (const command of [
      'insertTable',
      'goalSeek',
      'subtotal',
      'textToColumn',
    ]) {
      d.opened.length = 0;
      d.boxes.length = 0;
      // TASK 158: the Subtotal guard needs a multi-row selection (see the case above); every
      // other command runs from the plain single-cell selection, as before.
      const wide = command === 'subtotal';
      sheet.setSelection(0, 0, wide ? 5 : 1, wide ? 2 : 1);
      d.executeCommand(command);
      expect(d.opened.length, command).toBeGreaterThan(0);
      d.closeDialog(d.opened[0]!.name, false);
      expect(d.boxes, command).toEqual([]);
    }
  });

  it('real failures still reach the message box', () => {
    const { d } = makeAll();
    d.executeCommand('goalSeek');
    d.closeDialog('GoalSeekDialogTemplate', true); // changingCell '' is invalid
    expect(d.boxes.length).toBe(1);
    expect(d.boxes[0]!.title).toBe('Goal Seek');
  });
});

describe('TASK 68 dialog defaults', () => {
  /* TASK 109 re-measurement on the running trial (?side=official, 2026-11-24): with
   * only B2 active the dialog prefills `$B$2` and OK creates a 1x1 Table1 — the
   * trial does NOT expand the selection to the current region. The previous
   * expectation was a measurement error; it is corrected, not loosened. */
  it('Create Table prefills the selection verbatim in absolute style', () => {
    const { d } = makeAll();
    d.executeCommand('insertTable');
    expect(d.opened[0]!.data.range).toBe('$B$2');
    expect(d.opened[0]!.data.hasHeaders).toBe(true);
  });

  it('Goal Seek defaults Set cell to the absolute active cell', () => {
    const { d } = makeAll();
    d.executeCommand('goalSeek');
    expect(d.opened[0]!.data.formulaCell).toBe('$B$2');
    expect(d.opened[0]!.data.maxIterations).toBe(200);
    expect(d.opened[0]!.data.tolerance).toBe(0.001);
  });

  it('Barcode opens with the trial empty form and no type means no insert', () => {
    const { d } = makeAll();
    showBarcodeDialog(d);
    const record = d.opened[0]!;
    expect(record.data.barcodeType).toBe('');
    let inserted = false;
    d.runUndoable = (name: string) => {
      if (name === 'applyBarcode') inserted = true;
    };
    record.ok({ ...record.data });
    expect(inserted).toBe(false);
    record.ok({ ...record.data, barcodeType: 'QRCODE', value: 'hi' });
    expect(inserted).toBe(true);
  });
});

describe('TASK 68 Standard Height / Standard Width', () => {
  it('writes the sheet default through setRowHeight(-1) / setColumnWidth(-1)', () => {
    const { sheet, d } = makeAll();
    showDefaultDimensionDialog(d, 'row');
    expect(d.opened[0]!.name).toBe('defaultRowHeightDialogTemplate');
    expect(d.opened[0]!.data.size).toBe(sheet.getRowHeight(0));
    const applied: [string, any][] = [];
    d.runUndoable = (name: string, args: any) => {
      applied.push([name, args]);
    };
    d.opened[0]!.ok({ size: 30 });
    expect(applied).toEqual([
      ['setDefaultDimensionSize', { axis: 'row', value: 30 }],
    ]);
    // The action itself: setRowHeight(-1) changes the default for rows without an explicit height.
    applyBuiltin(d, 'setDefaultDimensionSize', { axis: 'row', value: 30 });
    expect((sheet as any).getDefaultRowHeight()).toBe(30);
    expect(sheet.getRowHeight(3)).toBe(30);
  });
});

describe('TASK 68 cell states standalone', () => {
  it('addCellState without the manager opens the editor with the current region', () => {
    const { d } = makeAll();
    addCellState(d);
    const record = d.opened[0]!;
    expect(record.name).toBe('newCellStateTemplate');
    expect(record.data.range).toBe('A1:F5');
  });
});
