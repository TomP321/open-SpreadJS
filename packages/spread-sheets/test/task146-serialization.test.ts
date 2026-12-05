/**
 * TASK 146 — dialog-visible serialization parity.
 *
 * Each expectation is the shape the official 19.2.5 trial answers for the SAME state, measured by
 * the t146 behavior battery (`apps/designer-compare/src/t146-beh.ts`, `?side=official` vs
 * `?side=ours`, dumps in `.probe/t146/beh-*.json`); the battery key is cited per test.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const S = GC.Spread.Sheets;

function fresh(): InstanceType<typeof S.Workbook> {
  return new S.Workbook(undefined, { sheetCount: 1 });
}

describe('TASK 146 sheet defaults (battery row-col/defaultRowHeight/ok)', () => {
  it('a clean sheet carries no defaults block', () => {
    const wb = fresh();
    const json = wb.toJSON() as {
      sheets: Record<string, { defaults?: unknown }>;
    };
    expect(json.sheets.Sheet1.defaults).toBeUndefined();
    wb.destroy();
  });
  it('one customized dimension default serialises the WHOLE trial block', () => {
    const wb = fresh();
    wb.getSheet(0).defaults.rowHeight = 22;
    const json = wb.toJSON() as {
      sheets: Record<string, { defaults: Record<string, unknown> }>;
    };
    expect(json.sheets.Sheet1.defaults).toEqual({
      _isExcelDefaultColumnWidth: false,
      colHeaderRowHeight: 20,
      colWidth: 62,
      rowHeaderColWidth: 40,
      rowHeight: 22,
    });
    wb.destroy();
  });
  it('a loaded _isExcelDefaultColumnWidth marker rides through the round trip', () => {
    const wb = fresh();
    wb.fromJSON({
      sheetCount: 1,
      sheets: {
        Sheet1: {
          name: 'Sheet1',
          index: 0,
          defaults: { rowHeight: 30, _isExcelDefaultColumnWidth: true },
        },
      },
    } as never);
    const json = wb.toJSON() as {
      sheets: Record<string, { defaults: Record<string, unknown> }>;
    };
    expect(json.sheets.Sheet1.defaults).toEqual({
      _isExcelDefaultColumnWidth: true,
      colHeaderRowHeight: 20,
      colWidth: 62,
      rowHeaderColWidth: 40,
      rowHeight: 30,
    });
    wb.destroy();
  });
});

describe('TASK 146 table JSON (battery table-chart/insertTable/ok)', () => {
  it('the trial always writes `reservedElement`, undefined-valued when unset (an own key JSON drops)', () => {
    const wb = fresh();
    const sheet = wb.getSheet(0);
    sheet.setValue(0, 0, 'Region');
    sheet.setValue(0, 1, 'Q1');
    sheet.tables.add('Table1', 0, 0, 2, 2); // official argument order: name first
    const json = wb.toJSON() as {
      sheets: Record<string, { tables?: Record<string, unknown>[] }>;
    };
    const table = json.sheets.Sheet1.tables?.[0] as Record<string, unknown>;
    expect(table.name).toBe('Table1');
    expect(Object.keys(table)).toContain('reservedElement');
    expect(table.reservedElement).toBeUndefined(); // battery-normalised (undefined->null) on both sides
    wb.destroy();
  });
});

describe('TASK 146 data-validation JSON (battery validation/dataValidation/ok)', () => {
  it('composite conditions keep ignoreBlank on the OUTER condition only', () => {
    const wb = fresh();
    const sheet = wb.getSheet(0);
    const V = S.DataValidation;
    const validator = V.createNumberValidator(6, 1, 10, true); // between, whole numbers
    sheet.setDataValidator(1, 1, 4, 2, validator);
    const json = wb.toJSON() as {
      sheets: Record<string, { validations?: Record<string, unknown>[] }>;
    };
    const entry = json.sheets.Sheet1.validations?.[0];
    const condition = entry?.condition as Record<
      string,
      Record<string, unknown>
    >;
    expect(condition.item1).toEqual({
      conType: 1,
      compareType: 3,
      expected: 1,
      integerValue: true,
      ranges: [{ row: 1, col: 1, rowCount: 4, colCount: 2 }],
    });
    expect(condition.item2).toEqual({
      conType: 1,
      compareType: 5,
      expected: 10,
      integerValue: true,
      ranges: [{ row: 1, col: 1, rowCount: 4, colCount: 2 }],
    });
    expect(condition.ignoreBlank).toBe(true);
    wb.destroy();
  });
});

describe('TASK 146 cell-value rule operands (battery cf/highlightCellsRulesGreaterThan/ok)', () => {
  it('a formula operand stays in expression form and mirrors into `formula`', () => {
    const wb = fresh();
    const sheet = wb.getSheet(0);
    const rules = sheet.conditionalFormats;
    rules.addCellValueRule(
      CF_OPS.greaterThan,
      '=100',
      undefined,
      new S.Style(),
      [new S.Range(1, 1, 4, 2)],
    );
    const json = wb.toJSON() as {
      sheets: Record<
        string,
        { conditionalFormats?: { rules?: Record<string, unknown>[] } }
      >;
    };
    const rule = json.sheets.Sheet1.conditionalFormats?.rules?.[0];
    expect(rule?.value1).toBe('=100');
    expect(rule?.formula).toBe('100');
    const view = rules.getRules()[0] as unknown as {
      value1(): unknown;
      formula(): unknown;
    };
    expect(view.value1()).toBe('=100');
    expect(view.formula()).toBe('100');
    wb.destroy();
  });
  it('plain text operands keep the trial quoting form', () => {
    const wb = fresh();
    const sheet = wb.getSheet(0);
    sheet.conditionalFormats.addCellValueRule(
      CF_OPS.equalsTo,
      'West',
      undefined,
      new S.Style(),
      [new S.Range(0, 0, 1, 1)],
    );
    const json = wb.toJSON() as {
      sheets: Record<
        string,
        { conditionalFormats?: { rules?: Record<string, unknown>[] } }
      >;
    };
    expect(json.sheets.Sheet1.conditionalFormats?.rules?.[0].value1).toBe(
      '="West"',
    );
    wb.destroy();
  });
  it('a between rule carries value1/value2 and NO formula key (probe-cf-new, official New Formatting Rule)', () => {
    const wb = fresh();
    const sheet = wb.getSheet(0);
    const rule = sheet.conditionalFormats.addCellValueRule(
      CF_OPS.between,
      '=100',
      '',
      new S.Style(),
      [new S.Range(1, 1, 1, 1)],
    );
    const json = wb.toJSON() as {
      sheets: Record<
        string,
        { conditionalFormats?: { rules?: Record<string, unknown>[] } }
      >;
    };
    const record = json.sheets.Sheet1.conditionalFormats?.rules?.[0] as Record<
      string,
      unknown
    >;
    expect(record.value1).toBe('=100');
    /* TASK 149b (fresh live probe, ?side=official detached Workbook):
     * `addCellValueRule(between, "", "10")` → `value2:"=\"10\""`, and `between "", ""` →
     * `value1/value2` BOTH `"=\"\""` — the API quotes an empty bound to `"=\"\""`. The bare `""`
     * the official DIALOG writes for an empty bound is the dialog path (core flag
     * `dialogEmptyOperand`, set by the Designer dialog; covered by the task149 dialog tests). */
    expect(record.value2).toBe('=""');
    expect('formula' in record).toBe(false);
    expect(
      (rule as unknown as { formula(): unknown }).formula(),
    ).toBeUndefined();
    wb.destroy();
  });
});

describe('TASK 146 workbook-scoped names (battery functions/defineName/ok)', () => {
  it('bare refs inside a workbook-scoped name get the trial dangling `!`', () => {
    const wb = fresh();
    wb.addCustomName('MyTotal1', '$B$2:$C$5', 1, 1, '');
    wb.addCustomName('MyTotal2', 'Sheet1!$B$2:$C$5', 1, 1, '');
    const json = wb.toJSON() as { names?: Record<string, unknown>[] };
    expect(json.names).toContainEqual({
      name: 'MyTotal1',
      formula: '!$B$2:$C$5',
      row: 1,
      col: 1,
      isReadOnly: false,
    });
    expect(json.names).toContainEqual({
      name: 'MyTotal2',
      formula: 'Sheet1!$B$2:$C$5',
      row: 1,
      col: 1,
      isReadOnly: false,
    });
    wb.destroy();
  });
});

describe('TASK 146 anonymous comment author (battery NewThreadedComment/ok + cancel)', () => {
  it('the guest poster id is a braced v4 GUID like the trial mints, stable for the session', async () => {
    const { defaultCurrentUserId } =
      await import('../lib/threaded-comments.ts');
    const id = defaultCurrentUserId();
    expect(id).toMatch(
      /^\{[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\}$/i,
    );
    expect(defaultCurrentUserId()).toBe(id);
  });
});

const CF_OPS = S.ConditionalFormatting.ComparisonOperators;
