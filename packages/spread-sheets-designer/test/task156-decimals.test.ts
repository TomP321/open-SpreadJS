// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 156 item 1 (`.probe/t156/decimals.mjs` → `decimals-after.json`, both sides of
 * designer-compare): Increase/Decrease Decimal step ONE digit per click and edit the format
 * IN PLACE (never after the section): `0%` -> `0.0%` -> `0.00%` (the supervisor measured the
 * trial's two clicks as 0% -> 0.00%), a section without a decimal part gains `.0` right after
 * its last digit placeholder, the accounting `??` padding grows the same way, and dates,
 * fractions, `@` and the untouched sections of a multi-section code are left alone.
 * Every expectation below is the trial's recorded format code.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyBuiltin } from '../lib/commands/actions.ts';

const S = GC.Spread.Sheets as any;

function makeDesigner(formatter?: string): { d: any; sheet: any } {
  const workbook = new S.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.name('Data');
  sheet.setValue(0, 0, 0.256);
  if (formatter !== undefined) sheet.setStyleRecord(0, 0, { formatter });
  sheet.setActiveCell(0, 0);
  sheet.setSelection(0, 0, 1, 1, S.SheetArea.user);
  const d = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    resources: {},
    showDialog: () => undefined,
  };
  return { d, sheet };
}

/** The stored format code, in the shape the trial's `formatString()` reported in the probe. */
function formatCode(sheet: any): string | null {
  const fm = sheet.getActualStyle(0, 0).formatter;
  if (fm === undefined || fm === null) return null;
  if (typeof fm === 'object')
    return fm.formatString ? fm.formatString() : JSON.stringify(fm);
  return String(fm);
}

describe('TASK 156: Increase/Decrease Decimal (trial parity)', () => {
  let d: any;
  let sheet: any;
  beforeEach(() => {
    ({ d, sheet } = makeDesigner());
  });

  const set = (code: string): void => {
    sheet.setStyleRecord(0, 0, { formatter: code });
  };
  const step = (cmd: string, n: number): (string | null)[] => {
    const out: (string | null)[] = [];
    for (let i = 0; i < n; i++) applyBuiltin(d, cmd);
    out.push(formatCode(sheet));
    return out;
  };
  const seq = (cmd: string, n: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      applyBuiltin(d, cmd);
      out.push(String(formatCode(sheet)));
    }
    return out;
  };

  it('steps the percent family one digit at a time (probe `percent`)', () => {
    set('0%');
    expect(seq('increaseDecimal', 2)).toEqual(['0.0%', '0.00%']);
    expect(seq('decreaseDecimal', 2)).toEqual(['0.0%', '0%']);
    applyBuiltin(d, 'decreaseDecimal');
    expect(formatCode(sheet)).toBe('0%');
  });

  it('keeps the suffix in place and pads before it (probes `pct-space`, `literal-suffix`, `dollar-literal`)', () => {
    set('0 %');
    expect(seq('increaseDecimal', 2)).toEqual(['0.0 %', '0.00 %']);
    set('0 "pcs"');
    expect(step('increaseDecimal', 1)).toEqual(['0.0 "pcs"']);
    set('$0.00" red"');
    expect(seq('decreaseDecimal', 2)).toEqual(['$0.0" red"', '$0" red"']);
  });

  it('steps currency and comma formats like the trial (probes `currency`, `comma`)', () => {
    set('[$$-409]#,##0.00');
    expect(seq('increaseDecimal', 1)).toEqual(['[$$-409]#,##0.000']);
    set('#,##0');
    expect(seq('increaseDecimal', 2)).toEqual(['#,##0.0', '#,##0.00']);
    expect(seq('decreaseDecimal', 3)).toEqual(['#,##0.0', '#,##0', '#,##0']);
  });

  it('shifts every numeric section and the accounting ?? padding (probes `accounting`, `neg-section`)', () => {
    set(
      '_([$$-409]* #,##0.00_);_([$$-409]* (#,##0.00);_([$$-409]* "-"??_);_(@_)',
    );
    expect(step('increaseDecimal', 1)).toEqual([
      '_([$$-409]* #,##0.000_);_([$$-409]* (#,##0.000);_([$$-409]* "-"???_);_(@_)',
    ]);
    expect(step('decreaseDecimal', 1)).toEqual([
      '_([$$-409]* #,##0.00_);_([$$-409]* (#,##0.00);_([$$-409]* "-"??_);_(@_)',
    ]);
    set('0.00;[Red](0.00)');
    expect(step('increaseDecimal', 1)).toEqual(['0.000;[Red](0.000)']);
    expect(step('decreaseDecimal', 1)).toEqual(['0.00;[Red](0.00)']);
    set('0.0;[Red]-0.0');
    expect(step('decreaseDecimal', 1)).toEqual(['0;[Red]-0']);
  });

  it('leaves dates, fractions and text formats untouched (probes `date`, `fraction`, `text`)', () => {
    for (const code of [
      'm/d/yyyy',
      '[$-409]dddd, mmmm dd, yyyy',
      '# ?/?',
      '@',
    ]) {
      set(code);
      applyBuiltin(d, 'increaseDecimal');
      applyBuiltin(d, 'increaseDecimal');
      applyBuiltin(d, 'decreaseDecimal');
      expect(formatCode(sheet), code).toBe(code);
    }
  });

  it('ignores dots inside quoted literals and steps the scientific decimal (probes `literal-dots`, `scientific`)', () => {
    set('"v1.5" 0.0');
    expect(step('increaseDecimal', 1)).toEqual(['"v1.5" 0.00']);
    set('0.00E+00');
    expect(step('increaseDecimal', 1)).toEqual(['0.000E+00']);
  });

  it('General increases to 0.0 and decreases to the empty format (probes `general`, TASK 75)', () => {
    expect(formatCode(sheet)).toBeNull();
    expect(step('increaseDecimal', 1)).toEqual(['0.0']);
    expect(seq('decreaseDecimal', 2)).toEqual(['0', '0']);
    // A plain General cell decreases straight to the empty format (TASK 75 battery).
    const t = makeDesigner();
    applyBuiltin(t.d, 'decreaseDecimal');
    expect(formatCode(t.sheet)).toBe('');
    // General via the empty formatter object (what the Number gallery writes): same path.
    sheet.setStyleRecord(0, 0, { formatter: {} });
    applyBuiltin(d, 'increaseDecimal');
    expect(formatCode(sheet)).toBe('0.0');
  });

  it('increase with the gallery {} payload is a no-op (TASK 144 battery r8)', () => {
    set('0%');
    applyBuiltin(d, 'increaseDecimal', { value: {} });
    expect(formatCode(sheet)).toBe('0%');
  });
});
