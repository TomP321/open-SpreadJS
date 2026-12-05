/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 149 dialog-option battery fixes. Every expectation here was measured on the official trial
 * through the dev battery (apps/designer-compare, `?side=official`, battery key cited per test);
 * the same paths are then driven on our side.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import {
  computeSpecialSelection,
  type GoToSpecialData,
} from '../lib/dialogs/GoToDialogs.tsx';
import { showGoToSpecial } from '../lib/designer-data-dialogs.ts';
import { showDimensionDialog } from '../lib/designer-sheet-dialogs.ts';
import { applyFormatCells } from '../lib/commands/style-actions.ts';
import { applyPageSetupDraft, pageSetupDraft } from '../lib/page-setup.ts';

/** The battery seed sheet: A1:C5 with the battery's `Data` sheet content. */
function batterySheet(): { sheet: any; wb: any } {
  const wb = new GC.Spread.Sheets.Workbook();
  const sheet = wb.getActiveSheet();
  sheet.name('Data');
  const rows = [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
    ['East', 75, 80],
    ['West', 110, 115],
  ];
  rows.forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
  sheet.setActiveCell(1, 1);
  sheet.setSelection(1, 1, 4, 2);
  return { sheet, wb };
}
function fakeDesigner(
  ctx: { sheet: any; wb: any },
  extra: Record<string, any> = {},
): any {
  return Object.assign(
    Object.create(Designer.prototype),
    { gc: GC, getWorkbook: () => ctx.wb, invalidate: () => undefined },
    extra,
  );
}

/** A complete Go To Special choice: the dialog's own value flags (all on) and level (direct), with the option under test. */
const special = (option: string): GoToSpecialData => ({
  option,
  numbers: true,
  text: true,
  logicals: true,
  errors: true,
  level: 'direct',
});

describe('Go To Special selection semantics (ex/gotospecial r-Row-differences / r-Column-differences / r-Current-region-ok)', () => {
  it('"Row differences" selects, per row, from the first cell that differs from the row\'s first cell — the trial lands on C2:C5 with the active cell at C2', () => {
    const d = fakeDesigner(batterySheet());
    const result = computeSpecialSelection(d, special('rowDifferences'));
    expect(result?.ranges).toEqual([
      { row: 1, col: 2, rowCount: 4, colCount: 1 },
    ]);
    expect(result?.active).toEqual({ row: 1, col: 2 });
  });
  it('"Column differences" is the column mirror — the trial lands on B3:C5 with the active cell at B3', () => {
    const d = fakeDesigner(batterySheet());
    const result = computeSpecialSelection(d, special('columnDifferences'));
    expect(result?.ranges).toEqual([
      { row: 2, col: 1, rowCount: 3, colCount: 2 },
    ]);
    expect(result?.active).toEqual({ row: 2, col: 1 });
  });
  it('"Current region" makes the region top-left the active cell (official .cell [1,1] -> [0,0])', () => {
    const d = fakeDesigner(batterySheet());
    const result = computeSpecialSelection(d, special('currentRegion'));
    expect(result?.ranges[0]).toEqual({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 3,
    });
    expect(result?.active).toEqual({ row: 0, col: 0 });
  });
  it('"Objects" without shapes answers "No objects found", not "No cells were found." (ex/gotospecial r-Objects-ok)', () => {
    const boxes: string[] = [];
    let ok: ((data: any) => void) | undefined;
    const d = fakeDesigner(batterySheet(), {
      showDialog: (_name: string, _data: any, onOk: (data: any) => void) => {
        ok = onOk;
      },
      showMessageBox: (text: string) => {
        boxes.push(text);
      },
    });
    showGoToSpecial(d);
    ok!({ option: 'objects' });
    expect(boxes[boxes.length - 1]).toBe('No objects found');
  });
});

describe('Format Cells Padding / Decoration commit shapes (ex/fc-padding, ex/fc-decoration)', () => {
  it('a Label-group write does not emit cellPadding (official pad-top stores labelOptions only)', () => {
    const ctx = batterySheet();
    applyFormatCells(fakeDesigner(ctx), {
      labelMarginTop: 6,
      labelAlignment: 0,
    });
    const style = ctx.sheet.getStyle(1, 1) as any;
    expect(style.cellPadding).toBeUndefined();
    expect(style.labelOptions.margin).toBe('6 0 0 0');
  });
  it('an empty icon slot is not serialized (official corner-add stores cornerFold only)', () => {
    const ctx = batterySheet();
    applyFormatCells(fakeDesigner(ctx), {
      decoration: {
        cornerFold: { position: 1, size: 0, color: '' },
        icons: [{ src: '', position: 1, width: 16, height: 16 }],
      },
    });
    expect((ctx.sheet.getStyle(1, 1) as any).decoration).toEqual({
      cornerFold: { position: 1, size: 0, color: '' },
    });
  });
});

describe('Page Setup clamps a typed 0 to the control minimum (ex/page-page adjust-0 / fit-0 / quality-0-ok)', () => {
  it('adjust 0% -> zoomFactor 0.1; quality 0 -> qualityFactor 1; fit 0 pages wide -> fitPagesWide 1', () => {
    const ctx = batterySheet();
    const base = {
      margins: {
        top: 0.75,
        bottom: 0.75,
        left: 0.7,
        right: 0.7,
        header: 0.3,
        footer: 0.3,
      },
      header: { left: '', center: '', right: '' },
      footer: { left: '', center: '', right: '' },
      centerH: false,
      centerV: false,
      paperName: 'Letter',
      fitTall: '',
    };
    applyPageSetupDraft(ctx.sheet, {
      ...pageSetupDraft(ctx.sheet),
      ...base,
      orientation: 1,
      scaling: 'adjust',
      adjust: 0,
      quality: 0,
      firstPage: 'Auto',
    });
    expect(ctx.sheet.printInfo().zoomFactor()).toBe(0.1);
    expect(ctx.sheet.printInfo().qualityFactor()).toBe(1);
    applyPageSetupDraft(ctx.sheet, {
      ...pageSetupDraft(ctx.sheet),
      ...base,
      orientation: 1,
      scaling: 'fit',
      adjust: 100,
      fitWide: '0',
      quality: 2,
      firstPage: 'Auto',
    });
    expect(ctx.sheet.printInfo().fitPagesWide()).toBe(1);
  });
});

describe('Row/Column dimension validation (ex/rowcol rh-neg / rh-abc / rh-empty, ex/colwidth cw-abc)', () => {
  it('invalid sizes keep the dialog open and raise the trial message box', () => {
    const boxes: { text: string; title: string }[] = [];
    let validate: ((data: any) => boolean) | undefined;
    const d = fakeDesigner(batterySheet(), {
      showDialog: (
        _name: string,
        _data: any,
        _ok: any,
        _cancel: any,
        preValidate: any,
      ) => {
        validate = preValidate;
      },
      showMessageBox: (text: string, title: string) => {
        boxes.push({ text, title });
      },
    });
    showDimensionDialog(d, 'row');
    for (const bad of ['', 'abc', '-5', 'NaN'])
      expect(validate!({ size: bad }), bad).toBe(false);
    expect(validate!({ size: '30' })).toBe(true);
    expect(boxes.length).toBe(4);
    expect(boxes[0].title).toBe('SpreadJS Designer');
    expect(boxes[0].text).toBe(
      'The value must be a number or dynamic size (number with star like 3*).',
    );
  });
});
