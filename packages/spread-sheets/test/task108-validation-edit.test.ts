/**
 * TASK 108 item 2 — data validation as a real user flow, core half.
 *
 * Measured black-box on apps/designer-compare `?side=official` (TASK 108):
 *  - a Stop/Warning alert on a blocked UI edit shows the dialog and commits nothing;
 *    OK retries the edit, Cancel restores the old value — so the `editCell` command
 *    must REFUSE the write and report the rejection through `EditValidationFailed`;
 *  - an Information alert (errorStyle 2) commits the value and only acknowledges;
 *  - showErrorMessage(false) commits silently (no dialog at all);
 *  - the in-cell dropdown arrow paints on the ACTIVE cell at rest (not only while
 *    editing), so `hasValidationDropdown` gates arrow paint and click hit-testing.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  hasValidationDropdown,
  validationDropdownRect,
} from '../lib/rendering-draw.ts';

const { Workbook } = GC.Spread.Sheets;
const DV = GC.Spread.Sheets.DataValidation;

function setup(validator: {
  showErrorMessage?: (v: boolean) => unknown;
  errorStyle?: (v: number) => unknown;
}) {
  const wb = new Workbook();
  const sheet = wb.getActiveSheet();
  sheet.setValue(0, 0, 'North');
  sheet.setDataValidator(0, 0, validator as never);
  return { wb, sheet };
}

describe('editCell validation rejection (TASK 108)', () => {
  it('refuses an invalid Stop commit, keeps the old value and emits EditValidationFailed', () => {
    const { wb, sheet } = setup(
      DV.createListValidator('North,South,East,West'),
    );
    let event: Record<string, unknown> | undefined;
    sheet.bind(
      'EditValidationFailed',
      (_s: unknown, args: Record<string, unknown>) => {
        event = args;
      },
    );
    const options = {
      cmd: 'editCell',
      sheetName: sheet.name(),
      row: 0,
      col: 0,
      newValue: 'XYZ',
    };
    expect(wb.commandManager().execute(options)).toBe(false);
    expect(sheet.getValue(0, 0)).toBe('North');
    expect((options as Record<string, unknown>)._validationRejected).toBe(true);
    expect(event?.row).toBe(0);
    expect(event?.col).toBe(0);
    expect(
      (event?.validator as { errorTitle?: () => string }).errorTitle?.(),
    ).toBe('');
    wb.undoManager().undo();
    expect(sheet.getValue(0, 0)).toBe('North');
  });

  it('refuses an invalid Warning commit the same way', () => {
    const v = DV.createNumberValidator(
      GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators
        .between as never,
      1,
      5,
      true,
    );
    v.errorStyle(1);
    const { wb, sheet } = setup(v);
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sheet.name(),
        row: 0,
        col: 0,
        newValue: 9,
      }),
    ).toBe(false);
    expect(sheet.getValue(0, 0)).toBe('North');
  });

  it('commits an invalid Information-style edit and reports ValidationError after the write', () => {
    const v = DV.createListValidator('North,South');
    v.errorStyle(2);
    const { wb, sheet } = setup(v);
    const seen: unknown[] = [];
    sheet.bind(
      GC.Spread.Sheets.Events.ValidationError,
      (_s: unknown, args: unknown) => seen.push(args),
    );
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sheet.name(),
        row: 0,
        col: 0,
        newValue: 'Other',
      }),
    ).toBe(true);
    expect(sheet.getValue(0, 0)).toBe('Other');
    expect(seen).toHaveLength(1);
  });

  it('commits silently when the error alert is switched off', () => {
    const v = DV.createListValidator('North,South');
    v.showErrorMessage(false);
    const { wb, sheet } = setup(v);
    let fired = 0;
    sheet.bind('EditValidationFailed', () => {
      fired += 1;
    });
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sheet.name(),
        row: 0,
        col: 0,
        newValue: 'Anything',
      }),
    ).toBe(true);
    expect(sheet.getValue(0, 0)).toBe('Anything');
    expect(fired).toBe(0);
  });

  it('accepts a valid list pick and a blank with ignore blank on', () => {
    const v = DV.createListValidator('North,South');
    v.ignoreBlank(true);
    const { wb, sheet } = setup(v);
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sheet.name(),
        row: 0,
        col: 0,
        newValue: 'South',
      }),
    ).toBe(true);
    expect(sheet.getValue(0, 0)).toBe('South');
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sheet.name(),
        row: 0,
        col: 0,
        newValue: '',
      }),
    ).toBe(true);
    expect(sheet.getValue(0, 0)).toBe('');
  });

  it('a formula commit is not blocked by the value validator', () => {
    const { wb, sheet } = setup(DV.createListValidator('North,South'));
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sheet.name(),
        row: 0,
        col: 0,
        newValue: '=1+1',
      }),
    ).toBe(true);
    expect(sheet.getFormula(0, 0)).toBe('1+1');
  });
});

describe('in-cell dropdown arrow geometry (TASK 108)', () => {
  it('a list validator with a dropdown qualifies; switched off or other types do not', () => {
    const sheet = new Workbook().getActiveSheet();
    const list = DV.createListValidator('a,b');
    sheet.setDataValidator(2, 3, list as never);
    expect(hasValidationDropdown(sheet, 2, 3)).toBe(true);
    list.inCellDropdown(false);
    expect(hasValidationDropdown(sheet, 2, 3)).toBe(false);
    list.inCellDropdown(true);
    const number = DV.createNumberValidator(
      GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators
        .between as never,
      1,
      2,
      true,
    );
    sheet.setDataValidator(2, 4, number as never);
    expect(hasValidationDropdown(sheet, 2, 4)).toBe(false);
    expect(hasValidationDropdown(sheet, 0, 0)).toBe(false);
  });

  it('the arrow box sits inside the right edge of the cell', () => {
    const rect = validationDropdownRect({
      x: 10,
      y: 20,
      width: 119,
      height: 17,
    });
    expect(rect).toEqual({ x: 111, y: 20, width: 18, height: 16 });
    const narrow = validationDropdownRect({ x: 0, y: 0, width: 8, height: 17 });
    expect(narrow.width).toBe(8);
    expect(narrow.x).toBe(0);
  });
});
