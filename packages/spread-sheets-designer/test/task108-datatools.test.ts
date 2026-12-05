/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 108 item 2/3 — data tools + Formulas dialog labels (trial probes on
 * apps/designer-compare `?side=official`):
 *  - Subtotal opens with the LAST column of the range checked only (DOM `input.checked`:
 *    A1:F5 -> "Total"; A1:E5 -> "Q4"); with every box unchecked the trial still inserts
 *    the summary rows but writes no SUBTOTAL formulas;
 *  - the Insert Function dialog lists the FULL category names ("Date and Time",
 *    "Lookup and Reference", "Math and Trigonometry"), unlike the short ribbon labels;
 *  - editing a defined name reuses the dialog titled "Edit Name".
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applySubtotalToSheet } from '../lib/data-engine.ts';
import { subtotalDataFromSelection } from '../lib/dialogs/DataDialogs.tsx';
import { functionCategoryDisplay } from '../lib/function-library.ts';
import { englishResources as resources } from '../lib/resources.ts';
import { showNewName } from '../lib/designer-data-dialogs.ts';

describe('Subtotal defaults (TASK 108)', () => {
  function designerWith(values: (string | number)[][]) {
    const wb = new GC.Spread.Sheets.Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setArray(0, 0, values as any);
    sheet.setSelection(0, 0, values.length, values[0]!.length);
    return { wb, sheet, designer: { getWorkbook: () => wb } as any };
  }

  it('checks only the last column of the range', () => {
    const { designer } = designerWith([
      ['Region', 'Q1', 'Q2'],
      ['East', 1, 2],
      ['West', 3, 4],
    ]);
    const data = subtotalDataFromSelection(designer) as any;
    expect(data.checked).toEqual([false, false, true]);
  });

  it('with nothing checked inserts the summary rows but writes no formulas', () => {
    const wb = new GC.Spread.Sheets.Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Region', 'Amount'],
      ['East', 10],
      ['East', 20],
      ['West', 30],
    ] as any);
    applySubtotalToSheet(sheet, {
      region: { row: 0, col: 0, rowCount: 4, colCount: 2 },
      groupColumn: 0,
      fn: 'Sum',
      columns: [],
      replace: true,
      pageBreak: false,
      summaryBelow: true,
    } as any);
    expect([0, 1, 2, 3, 4, 5, 6].map((r) => sheet.getValue(r, 0))).toEqual([
      'Region',
      'East',
      'East',
      'East Total',
      'West',
      'West Total',
      'Grand Total',
    ]);
    expect([3, 5, 6].map((r) => sheet.getFormula(r, 1) || null)).toEqual([
      null,
      null,
      null,
    ]);
    expect([3, 5, 6].map((r) => sheet.getValue(r, 1))).toEqual([
      null,
      null,
      null,
    ]);
  });
});

describe('Insert Function category labels (TASK 108)', () => {
  it('shows the trial full names, not the short ribbon labels', () => {
    expect(functionCategoryDisplay(resources, 'Date and Time')).toBe(
      'Date and Time',
    );
    expect(functionCategoryDisplay(resources, 'Lookup and Reference')).toBe(
      'Lookup and Reference',
    );
    expect(functionCategoryDisplay(resources, 'Math and Trigonometry')).toBe(
      'Math and Trigonometry',
    );
    // The ribbon keeps its own (short) resources:
    const ribbon = (resources as any).ribbon;
    expect(ribbon.commands.formulaDateTime).toBe('Date & Time');
    expect(ribbon.commands.formulaMathTrig).toBe('Math & Trig');
  });
});

describe('Name Manager edit dialog title (TASK 108)', () => {
  it('reuses the New Name dialog with the trial title "Edit Name"', () => {
    const wb = new GC.Spread.Sheets.Workbook();
    const opened: { name: string; data: any }[] = [];
    const d: any = {
      gc: GC,
      getWorkbook: () => wb,
      invalidate: () => undefined,
      dialog: null,
      showDialog: (name: string, data: any) => opened.push({ name, data }),
      showMessageBox: () => 1,
    };
    wb.getActiveSheet().setValue(0, 0, 5);
    wb.getActiveSheet().setActiveCell(0, 0);
    showNewName(d);
    expect(opened[0].data.dialogTitle).toBeUndefined(); // New -> template title
    wb.addCustomName('Test', '=5', 0, 0);
    showNewName(d, 'Test');
    expect(opened[1].name).toBe('newNameTemplate');
    expect(opened[1].data.dialogTitle).toBe('Edit Name');
    expect(opened[1].data.name).toBe('Test');
  });
});
