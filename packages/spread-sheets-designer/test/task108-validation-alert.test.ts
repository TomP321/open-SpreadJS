/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 108 item 2 — the data-validation alert dialog, Designer half.
 *
 * Trial behaviour measured on apps/designer-compare `?side=official` (TASK 108): an invalid
 * edit raises a modal dialog — title = validator `errorTitle` or 'SpreadJS Designer', text =
 * `errorMessage` or the two default lines ("The Value you entered is not valid." / "A user
 * has restricted values that can be entered into this cell."), red icon + OK/Cancel for a
 * Stop alert; OK keeps the edit open, Cancel restores the old value. The core refuses the
 * commit and emits `EditValidationFailed`; `bindDesignerWorkbookEvents` turns that into the
 * dialog and routes the answers to the interaction's retry/cancel hooks.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { bindDesignerWorkbookEvents } from '../lib/designer-events.ts';
import { MessageBoxIcon, MessageBoxButtons } from '../lib/types.ts';

const DV = GC.Spread.Sheets.DataValidation;

function makeDesigner(workbook: GC.Spread.Sheets.Workbook): any {
  const d: any = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    _workbookHandlers: [],
    _recentCommands: [],
    messages: [] as {
      text: string;
      title: string;
      icon: number;
      buttons: number;
    }[],
    showMessageBox: (
      text: string,
      title: string,
      icon: number,
      success?: () => void,
      error?: () => void,
      buttons?: number,
    ) => {
      d.messages.push({
        text,
        title,
        icon,
        buttons: buttons ?? MessageBoxButtons.ok,
      });
      d.lastCallbacks = { success, error };
    },
  };
  return d;
}

let wb: GC.Spread.Sheets.Workbook;
let d: any;

beforeEach(() => {
  wb = new GC.Spread.Sheets.Workbook();
  const sheet = wb.getActiveSheet();
  sheet.setValue(0, 0, 'North');
  sheet.setDataValidator(
    0,
    0,
    DV.createListValidator('North,South,East,West') as never,
  );
  d = makeDesigner(wb);
  bindDesignerWorkbookEvents(d);
});

describe('EditValidationFailed → alert dialog (TASK 108)', () => {
  it('shows the default Stop alert and refuses the write', () => {
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: wb.getActiveSheet().name(),
      row: 0,
      col: 0,
      newValue: 'XYZ',
    });
    expect(d.messages).toHaveLength(1);
    const box = d.messages[0];
    expect(box.title).toBe('SpreadJS Designer');
    expect(box.text).toBe(
      'The Value you entered is not valid.\n\nA user has restricted values that can be entered into this cell.',
    );
    expect(box.icon).toBe(MessageBoxIcon.error);
    expect(box.buttons).toBe(MessageBoxButtons.okCancel);
    expect(wb.getActiveSheet().getValue(0, 0)).toBe('North');
  });

  it('uses the validator custom title/message and routes OK/Cancel to the editor', () => {
    const sheet = wb.getActiveSheet();
    const validator = DV.createListValidator('North,South');
    validator.errorTitle('Bad region');
    validator.errorMessage('Value must be in the list');
    sheet.setDataValidator(0, 0, validator as never);
    let retried = 0,
      cancelled = 0;
    // Headless sheet: fake the view the designer reads the interaction hooks through.
    (sheet as any)._view = () => ({
      interaction: {
        validationRetry: () => {
          retried += 1;
        },
        validationCancel: () => {
          cancelled += 1;
        },
      },
    });
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sheet.name(),
      row: 0,
      col: 0,
      newValue: 'QZ',
    });
    expect(d.messages[0]).toMatchObject({
      title: 'Bad region',
      text: 'Value must be in the list',
    });
    d.lastCallbacks.success(1);
    expect(retried).toBe(1);
    d.lastCallbacks.error();
    expect(cancelled).toBe(1);
  });

  it('Warning alerts take the warning icon; Information commits with a single OK', () => {
    const sheet = wb.getActiveSheet();
    const warn = DV.createListValidator('North,South');
    warn.errorStyle(1);
    sheet.setDataValidator(0, 0, warn as never);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sheet.name(),
      row: 0,
      col: 0,
      newValue: 'X',
    });
    expect(d.messages[0].icon).toBe(MessageBoxIcon.warning);

    const info = DV.createListValidator('North,South');
    info.errorStyle(2);
    sheet.setDataValidator(0, 0, info as never);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sheet.name(),
      row: 0,
      col: 0,
      newValue: 'Y',
    });
    expect(d.messages).toHaveLength(2);
    expect(d.messages[1].icon).toBe(MessageBoxIcon.info);
    expect(d.messages[1].buttons).toBe(MessageBoxButtons.ok);
    expect(sheet.getValue(0, 0)).toBe('Y');
  });

  it('no dialog when the alert is switched off, and API setValue never blocks', () => {
    const sheet = wb.getActiveSheet();
    const silent = DV.createListValidator('North,South');
    silent.showErrorMessage(false);
    sheet.setDataValidator(0, 0, silent as never);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sheet.name(),
      row: 0,
      col: 0,
      newValue: 'Whatever',
    });
    expect(d.messages).toHaveLength(0);
    expect(sheet.getValue(0, 0)).toBe('Whatever');
    // The plain value API is not an edit: validators never dialog there.
    sheet.setValue(1, 0, 'anything');
    expect(d.messages).toHaveLength(0);
  });
});
