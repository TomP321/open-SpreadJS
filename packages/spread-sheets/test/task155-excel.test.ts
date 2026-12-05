/*
 * TASK 155 — basic Excel behaviour differences found by the supervisor's side-by-side sweep
 * (official 19.2.5 trial vs ours, same calls on both sides, apps/designer-compare).
 * Every expected value below was read from the TRIAL side of the paired probe batteries under
 * `.probe/t155/` (`a-before.json`, `b-trial.json`, `c-trial.json`, `d-trial.json`, `e-trial.json`,
 * `f-trial.json`, `g-trial.json`, `h-trial.json`, `i-trial.json`, `j-trial.json`, `k-trial.json`,
 * `l-trial.json`, `m-trial.json`) — they are not derived from the SSF engine or from Excel lore.
 *
 *  - Item 1 (`editcell_auto`, `noauto_*`, `auto_*`, `editcell_undo`): `editCell` with a TEXT
 *    `newValue` is read back exactly like typing in the cell (`1,234` -> 1234, `50%` -> 0.5,
 *    `1/2/2024` -> Date, `0012` -> 12, `$5` -> 5, `10:30` -> time, `TRUE` -> true, `3/4` -> Date of
 *    the current year) and the recognised pattern is cached as the cell's `autoFormatter`;
 *    `autoFormat: false` stores the raw text with NO marker. Undo replays the parsed value.
 *    The cached pattern — and therefore the cell TEXT — follows the trial's own rules
 *    (probe `q-trial.json` `ec_*`): a whole currency amount caches `$#,##0` ("$5"), one with any
 *    fraction caches two places (`$0.5` -> "$0.50"), `1,234.5` caches `#,##0.00` ("1,234.50"), and
 *    only the culture's own symbol counts (`€5`, `¥ 5` stay strings).
 *  - Item 8 (`settext_parse`): the API `sheet.setText` keeps percent / currency / parenthesised
 *    text as STRINGS while `1,234`, `1e3`, ` 12 `, `0012`, `-5`, `.5` become numbers.
 *  - Item 9 (`rank_semantics`, `rank_follow`): the trial's RANK coerces a numeric TEXT target and a
 *    numeric-text reference cell (`RANK(A3,A1:A10)` = 8 with `"5"` inside the range).
 *  - Item 4 (`fill_mon*`, `g1..g9`): month and weekday name lines continue along the calendar in
 *    both directions, with the API `fillAuto` and with the UI drag.
 *  - Item 5 (`formats`, `formats2`, `fractions*`, `frac_*`): the scaling commas, the literal leading
 *    minus and the whole `?`-fraction family.
 */
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Range, Fill } = GC.Spread.Sheets;
type Work = InstanceType<typeof Workbook>;
type Sheet = InstanceType<typeof GC.Spread.Sheets.Worksheet>;

const cellJsonOf = (
  wb: Work,
  row: number,
  col: number,
): Record<string, unknown> | undefined => {
  const sheets = (
    wb.toJSON() as unknown as {
      sheets: Record<
        string,
        {
          data?: {
            dataTable?: Record<string, Record<string, Record<string, unknown>>>;
          };
        }
      >;
    }
  ).sheets;
  return sheets.Sheet1.data?.dataTable?.[String(row)]?.[String(col)];
};

describe('TASK 155 item 1: editCell parses its text newValue like the editor does', () => {
  // probe `a-before.json` `editcell_auto` + `b-trial.json` `auto_*` (trial, en-US)
  const CASES: [string, unknown, string][] = [
    ['1,234', 1234, '1,234'],
    ['50%', 0.5, '50%'],
    ['0012', 12, '12'],
    ['$5', 5, '$5'],
    ['TRUE', true, 'TRUE'],
    ['1,234.5', 1234.5, '1,234.50'],
    ['50.25%', 0.5025, '50.25%'],
    ['12abc', '12abc', '12abc'],
    ['Item1', 'Item1', 'Item1'],
  ];
  for (const [text, value, shown] of CASES)
    it(`${JSON.stringify(text)} -> ${JSON.stringify(value)} shown ${JSON.stringify(shown)}`, () => {
      const wb = new Workbook(),
        sh = wb.getSheet(0);
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sh.name(),
        row: 0,
        col: 0,
        newValue: text,
        autoFormat: true,
      });
      expect(sh.getValue(0, 0)).toEqual(value);
      expect(sh.getText(0, 0)).toBe(shown);
    });

  it('a date text becomes a Date and caches its format (`1/2/2024`, `2024-03-15`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: '1/2/2024',
      autoFormat: true,
    });
    const date = sh.getValue(0, 0) as Date;
    expect(date).toBeInstanceOf(Date);
    expect([date.getFullYear(), date.getMonth() + 1, date.getDate()]).toEqual([
      2024, 1, 2,
    ]);
    expect(sh.getText(0, 0)).toBe('1/2/2024');
    expect(cellJsonOf(wb, 0, 0)).toMatchObject({
      value: '/OADate(45293)/',
      style: { autoFormatter: { formatCached: 'M/d/yyyy' } },
    });
  });

  it("currency follows the trial's cached pattern and its own symbol only (`q-trial` `ec_2/11/12/13/14/27/28`)", () => {
    const cases: [string, unknown, string][] = [
      ['$5', 5, '$5'],
      ['$1,234', 1234, '$1,234'],
      ['$1,234.56', 1234.56, '$1,234.56'],
      ['$0.5', 0.5, '$0.50'],
      ['$-5', -5, '($5)'],
      ['(5)', -5, '-5'],
      ['€5', '€5', '€5'],
      ['¥ 5', '¥ 5', '¥ 5'],
    ];
    for (const [text, value, shown] of cases) {
      const wb = new Workbook(),
        sh = wb.getSheet(0);
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sh.name(),
        row: 0,
        col: 0,
        newValue: text,
        autoFormat: true,
      });
      expect(sh.getValue(0, 0), text).toEqual(value);
      expect(sh.getText(0, 0), text).toBe(shown);
    }
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: '$5',
      autoFormat: true,
    });
    expect(cellJsonOf(wb, 0, 0)).toMatchObject({
      style: { autoFormatter: { formatCached: '$#,##0;[Red]($#,##0)' } },
    });
    const wb2 = new Workbook(),
      sh2 = wb2.getSheet(0);
    wb2.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh2.name(),
      row: 0,
      col: 0,
      newValue: '€5',
      autoFormat: true,
    });
    expect(cellJsonOf(wb2, 0, 0)).toMatchObject({
      value: '€5',
      style: { autoFormatter: {} },
    });
  });

  it('a meridiem time keeps the 12-hour clock and its designator (`ec_10` `10:30 PM` -> "10:30 PM")', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: '10:30 PM',
      autoFormat: true,
    });
    const time = sh.getValue(0, 0) as Date;
    expect([time.getHours(), time.getMinutes()]).toEqual([22, 30]);
    expect(sh.getText(0, 0)).toBe('10:30 PM');
    expect(cellJsonOf(wb, 0, 0)).toMatchObject({
      style: { autoFormatter: { formatCached: 'h:mm tt' } },
    });
  });

  it('a day/month pair without a year uses the CURRENT year and the short date format (`3/4` -> "4-Mar")', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: '3/4',
      autoFormat: true,
    });
    const date = sh.getValue(0, 0) as Date;
    expect(date).toBeInstanceOf(Date);
    expect([date.getMonth() + 1, date.getDate()]).toEqual([3, 4]);
    expect(sh.getText(0, 0)).toBe('4-Mar');
  });

  it('a clock text becomes a time (`10:30`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: '10:30',
      autoFormat: true,
    });
    const time = sh.getValue(0, 0) as Date;
    expect(time).toBeInstanceOf(Date);
    expect([time.getHours(), time.getMinutes()]).toEqual([10, 30]);
    expect(sh.getText(0, 0)).toBe('10:30');
  });

  it('`autoFormat: false` stores the raw text and writes no format marker (`editcell_auto_false`, `noauto_*`)', () => {
    for (const text of [
      '1,234',
      '50%',
      '$5',
      '1/2/2024',
      '10:30',
      'TRUE',
      '3/4',
    ]) {
      const wb = new Workbook(),
        sh = wb.getSheet(0);
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sh.name(),
        row: 0,
        col: 0,
        newValue: text,
        autoFormat: false,
      });
      expect(sh.getValue(0, 0), text).toBe(text);
      expect(cellJsonOf(wb, 0, 0), text).not.toHaveProperty('style');
    }
  });

  it('the default (no `autoFormat` key) parses the text like typing does (`absent` cases)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: '50%',
    });
    expect(sh.getValue(0, 0)).toBe(0.5);
    expect(sh.getText(0, 0)).toBe('50%');
  });

  it('undo/redo of an autoFormatted commit keeps working (`editcell_undo`, `redo_chain`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    const cm = wb.commandManager();
    sh.setValue(0, 0, 'old');
    cm.execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: '1,234',
      autoFormat: true,
    });
    expect(sh.getValue(0, 0)).toBe(1234);
    expect(wb.undoManager().undo()).toBe(true);
    expect(sh.getValue(0, 0)).toBe('old');
    expect(sh.getText(0, 0)).toBe('old');
    expect(wb.undoManager().redo()).toBe(true);
    expect(sh.getValue(0, 0)).toBe(1234);
    expect(sh.getText(0, 0)).toBe('1,234');
  });
});

describe('TASK 155 item 8: sheet.setText keeps Excel-flavoured text as a string', () => {
  // probe `a-before.json` `settext_parse` (trial)
  const STRINGS = [
    '50%',
    '$5',
    '(5)',
    '€ 5',
    '£5',
    '¥5',
    '$ 5',
    '50 %',
    '(5%)',
    '12%',
    'TRUE',
    'false',
    '1,2,3',
    'Item1',
  ];
  const NUMBERS: [string, number][] = [
    ['1,234', 1234],
    ['1e3', 1000],
    [' 12 ', 12],
    ['0012', 12],
    ['-5', -5],
    ['.5', 0.5],
    ['1,234.5', 1234.5],
  ];
  for (const text of STRINGS)
    it(`setText(${JSON.stringify(text)}) stays a string`, () => {
      const wb = new Workbook(),
        sh = wb.getSheet(0);
      sh.setText(0, 0, text);
      expect(sh.getValue(0, 0)).toBe(text);
    });
  for (const [text, value] of NUMBERS)
    it(`setText(${JSON.stringify(text)}) becomes ${value}`, () => {
      const wb = new Workbook(),
        sh = wb.getSheet(0);
      sh.setText(0, 0, text);
      expect(sh.getValue(0, 0)).toBe(value);
    });
});

describe('TASK 155 item 9: RANK follows the trial text/boolean semantics', () => {
  // probe `a-before.json` `rank_text`, `d-trial.json` `rank_follow`, `e-trial.json` `rank_semantics`
  const setup = (extraBooleans = false): Sheet => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    const values: (number | string | null)[] = [
      3,
      7,
      1,
      '5',
      null,
      9,
      2,
      7,
      4,
      -1,
    ];
    values.forEach((v, i) => v !== null && sh.setValue(i, 0, v));
    if (extraBooleans) {
      sh.setValue(10, 0, true);
      sh.setValue(11, 0, 'abc');
    }
    return sh;
  };
  const calc = (sh: Sheet, formula: string): unknown => {
    sh.setFormula(15, 0, formula);
    const value = sh.getValue(15, 0);
    return value && typeof value === 'object' && 'error' in (value as object)
      ? `E:${(value as { error: string }).error}`
      : value;
  };

  it('the numeric text "5" joins the ranking: RANK(A3,A1:A10) = 8 (ours said 7)', () => {
    expect(calc(setup(), '=RANK(A3,A1:A10)')).toBe(8);
    expect(calc(setup(), '=RANK(A3,A1:A10,1)')).toBe(2);
    expect(calc(setup(), '=RANK.EQ(A3,A1:A10)')).toBe(8);
    expect(calc(setup(), '=RANK.EQ(A3,A1:A10,1)')).toBe(2);
    expect(calc(setup(), '=RANK.AVG(A3,A1:A10)')).toBe(8);
    expect(calc(setup(), '=RANK.AVG(A3,A1:A10,1)')).toBe(2);
  });

  it('a TEXT target is coerced, unparseable text is #VALUE! (`rank_semantics`)', () => {
    expect(calc(setup(), '=RANK("5",A1:A10)')).toBe(4);
    expect(calc(setup(true), '=RANK("abc",A1:A12)')).toBe('E:#VALUE!');
  });

  it('reference booleans rank as their 0/1 value and text sorts after numbers', () => {
    expect(calc(setup(true), '=RANK(7,A1:A11)')).toBe(2);
    expect(calc(setup(true), '=RANK(3,A1:A12)')).toBe(6);
    expect(calc(setup(true), '=RANK(3,A1:A12,1)')).toBe(5);
    expect(calc(setup(true), '=RANK(9,A1:A12)')).toBe(1);
    expect(calc(setup(true), '=RANK(9,A1:A12,1)')).toBe(10);
    expect(calc(setup(true), '=RANK(-1,A1:A12)')).toBe(10);
    expect(calc(setup(true), '=RANK(-1,A1:A12,1)')).toBe(1);
    expect(calc(setup(true), '=RANK.AVG(7,A1:A10)')).toBe(2.5);
    expect(calc(setup(true), '=RANK.AVG(7,A1:A10,1)')).toBe(7.5);
  });

  it('a text target that cannot be matched is #N/A, and the other aggregates keep ignoring text', () => {
    expect(calc(setup(), '=RANK(D1,A1:A10)')).toBe('E:#N/A');
    expect(calc(setup(), '=RANK(1.5,A1:A10)')).toBe('E:#N/A');
    expect(calc(setup(), '=SUM(A1:A10)')).toBe(37);
    expect(calc(setup(), '=LARGE(A1:A10,2)')).toBe(7);
    expect(calc(setup(), '=SMALL(A1:A10,2)')).toBe(1);
  });
});

describe('TASK 155 item 4: weekday and month lines continue as calendar series', () => {
  // probes `a-before.json` `fill_mon*`/`fill_jan*`/`fill_sat`/`fill_tue3` (trial),
  // `d-trial.json` `mon_*`/`jan_*` (the UI drag) and `g-trial.json` `g1..g9` (fillAuto anchors).
  const FT = Fill.FillType;
  type Geo = {
    vals: string[];
    n: number;
    type?: number;
    series?: 'row' | 'column';
    dir?: 'down' | 'up' | 'left' | 'right';
  };
  // The same helper the probe battery used on both sides: start = rows/cols 0..n of the seed line,
  // fill range = the whole block from 0 (start included).
  const fill = ({
    vals,
    n,
    type,
    series = 'column',
    dir = 'down',
  }: Geo): (string | number | null)[] => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    vals.forEach((v, i) =>
      series === 'row' ? sh.setValue(0, i, v) : sh.setValue(i, 0, v),
    );
    const FD = {
      down: Fill.FillDirection.down,
      up: Fill.FillDirection.up,
      left: Fill.FillDirection.left,
      right: Fill.FillDirection.right,
    }[dir];
    const FS = series === 'row' ? Fill.FillSeries.row : Fill.FillSeries.column;
    const startRange =
      series === 'row'
        ? new Range(0, 0, 1, vals.length)
        : new Range(0, 0, vals.length, 1);
    const fillRange =
      series === 'row'
        ? new Range(0, 0, 1, vals.length + n)
        : new Range(0, 0, vals.length + n, 1);
    sh.fillAuto(startRange, fillRange, {
      fillType: type ?? FT.auto,
      series: FS,
      direction: FD,
    });
    return Array.from(
      { length: vals.length + n },
      (_, i) =>
        sh.getValue(series === 'row' ? 0 : i, series === 'row' ? i : 0) as
          string | number | null,
    );
  };

  it('fillAuto down from "Mon" cycles the week (`fill_mon`)', () => {
    expect(fill({ vals: ['Mon'], n: 7 })).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
      'Mon',
    ]);
  });

  it('full weekday names cycle too (`fill_monday`)', () => {
    expect(fill({ vals: ['Monday'], n: 4 })).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
    ]);
  });

  it('month names (abbreviated and full) cycle (`fill_jan`, `fill_january`)', () => {
    expect(fill({ vals: ['Jan'], n: 3 })).toEqual(['Jan', 'Feb', 'Mar', 'Apr']);
    expect(fill({ vals: ['January'], n: 3 })).toEqual([
      'January',
      'February',
      'March',
      'April',
    ]);
  });

  it('the cycle wraps at the week end (`fill_sat`, `fill_fri_down`)', () => {
    expect(fill({ vals: ['Sat'], n: 3 })).toEqual(['Sat', 'Sun', 'Mon', 'Tue']);
    expect(fill({ vals: ['Fri'], n: 3 })).toEqual(['Fri', 'Sat', 'Sun', 'Mon']);
  });

  it('a partial line continues it (`fill_tue3`)', () => {
    expect(fill({ vals: ['Tue', 'Wed', 'Thu'], n: 2 })).toEqual([
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
    ]);
  });

  it('the up / left directions keep the calendar order from the line start (`fill_mon_up`, `fill_jan_left`)', () => {
    // Trial: with the start block at the range's far edge the whole line runs the CALENDAR FORWARD
    // (`fill_mon_up` = Mon,Tue,…,Mon down the range; `fill_jan_left` = Jan,Feb,Mar,Apr across it).
    expect(fill({ vals: ['Mon'], n: 7, dir: 'up' })).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
      'Mon',
    ]);
    expect(fill({ vals: ['Jan'], n: 3, series: 'row', dir: 'left' })).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
    ]);
  });

  it('fill UP from an anchored start block runs the calendar backwards and spills past the range (`g3`)', () => {
    // Trial `g3_start5_w3_7_up` (start row 5, whole range rows 3..7): FOUR cells (5 − 1 overlap)
    // are laid out next to the block and run upward past the range's top edge — rows 4,3,2,1 get
    // Sun,Sat,Fri,Thu while rows 6 and 7 of the range stay empty.
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(5, 0, 'Mon');
    sh.fillAuto(new Range(5, 0, 1, 1), new Range(3, 0, 5, 1), {
      fillType: FT.auto,
      series: Fill.FillSeries.column,
      direction: Fill.FillDirection.up,
    });
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((r) => sh.getValue(r, 0))).toEqual([
      null,
      'Thu',
      'Fri',
      'Sat',
      'Sun',
      'Mon',
      null,
      null,
    ]);
  });

  it('direction does NOT pick the side — the geometry does (`d1..d4`, `d7`, `d11`)', () => {
    // Trial (battery `f-trial.json`): start row 1 with the range rows 1..5 fills DOWNWARD whether
    // the direction is up (`d1`) or down (`d2`); start row 2 with the range rows 0..4 runs UPWARD —
    // and throws — whether the direction is up (`d3`) or down (`d4`). The line runs backwards only
    // when the whole range pokes past the start block on that side.
    const run = (sr: number, wr: number, rows: number, dir: number) => {
      const wb = new Workbook(),
        sh = wb.getSheet(0);
      sh.setValue(sr, 0, 'Mon');
      sh.fillAuto(new Range(sr, 0, 1, 1), new Range(wr, 0, rows, 1), {
        fillType: FT.auto,
        series: Fill.FillSeries.column,
        direction: dir,
      });
      return [0, 1, 2, 3, 4, 5, 6, 7].map((r) => sh.getValue(r, 0));
    };
    const UP = Fill.FillDirection.up,
      DOWN = Fill.FillDirection.down;
    expect(run(1, 1, 5, UP)).toEqual([
      null,
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      null,
      null,
    ]);
    expect(run(1, 1, 5, DOWN)).toEqual([
      null,
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      null,
      null,
    ]);
    // `d3`/`d4` (start row 2, range rows 0..4): the line runs upward (Sun, Mon, header, -2) and
    // BOTH directions throw `Invalid to row index: -2` on the trial.
    expect(() => run(2, 0, 5, UP)).toThrowError(/Invalid to row index: -2/);
    expect(() => run(2, 0, 5, DOWN)).toThrowError(/Invalid to row index: -2/);
    // `d5` (start row 2, range rows 2..5): no room upward, so the line runs forward.
    expect(run(2, 2, 4, UP)).toEqual([
      null,
      null,
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      null,
      null,
    ]);
    expect(run(2, 2, 4, DOWN)).toEqual([
      null,
      null,
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      null,
      null,
    ]);
  });

  it('the whole range must CONTAIN the start block (`p10`, `g1`, `g2`)', () => {
    // Trial `p10_seed56_range0_5_up` (start rows 5..6, whole range rows 0..5 — the block pokes out
    // of the range's bottom edge): nothing is filled even though the ranges overlap.
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(5, 0, 10);
    sh.setValue(6, 0, 12);
    sh.fillAuto(new Range(5, 0, 2, 1), new Range(0, 0, 6, 1), {
      fillType: FT.auto,
      series: Fill.FillSeries.column,
      direction: Fill.FillDirection.up,
    });
    expect([0, 1, 2, 3, 4, 5, 6].map((r) => sh.getValue(r, 0))).toEqual([
      null,
      null,
      null,
      null,
      null,
      10,
      12,
    ]);
  });

  it('walking off the sheet throws the trial error, the header slot (-1) is only walked over (`g4`, `g5`)', () => {
    const build = (rows: number) => {
      const wb = new Workbook(),
        sh = wb.getSheet(0);
      sh.setValue(5, 0, 'Mon');
      sh.fillAuto(new Range(5, 0, 1, 1), new Range(3, 0, rows, 1), {
        fillType: FT.auto,
        series: Fill.FillSeries.column,
        direction: Fill.FillDirection.up,
      });
      return [0, 1, 2, 3, 4, 5, 6, 7].map((r) => sh.getValue(r, 0));
    };
    expect(build(7)).toEqual([
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
      'Mon',
      null,
      null,
    ]);
    expect(() => build(9)).toThrowError(/Invalid to row index: -2/);
  });

  it('fill LEFT from an anchored start block runs the calendar backwards (`g9_mon_start0_c5_w3_5_left`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 5, 'Mon');
    sh.fillAuto(new Range(0, 5, 1, 1), new Range(0, 3, 1, 3), {
      fillType: FT.auto,
      series: Fill.FillSeries.row,
      direction: Fill.FillDirection.left,
    });
    expect([3, 4, 5].map((c) => sh.getValue(0, c))).toEqual([
      'Sat',
      'Sun',
      'Mon',
    ]);
  });

  it('a start block ABOVE the fill range copies the line unchanged (`g1_start5_w0_4_up`, `g2_start5_w2_4_up`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(5, 0, 'Mon');
    sh.fillAuto(new Range(5, 0, 1, 1), new Range(0, 0, 5, 1), {
      fillType: FT.auto,
      series: Fill.FillSeries.column,
      direction: Fill.FillDirection.up,
    });
    expect([0, 1, 2, 3, 4, 5].map((r) => sh.getValue(r, 0))).toEqual([
      null,
      null,
      null,
      null,
      null,
      'Mon',
    ]);
    const wb2 = new Workbook(),
      sh2 = wb2.getSheet(0);
    sh2.setValue(5, 0, 'Mon');
    sh2.fillAuto(new Range(5, 0, 1, 1), new Range(2, 0, 3, 1), {
      fillType: FT.auto,
      series: Fill.FillSeries.column,
      direction: Fill.FillDirection.up,
    });
    expect([2, 3, 4, 5].map((r) => sh2.getValue(r, 0))).toEqual([
      null,
      null,
      null,
      'Mon',
    ]);
  });

  it('plain numbers keep their arithmetic series (`g6_num_start5_w2_6_up`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(5, 0, 10);
    sh.setValue(6, 0, 12);
    sh.fillAuto(new Range(5, 0, 2, 1), new Range(2, 0, 5, 1), {
      fillType: FT.auto,
      series: Fill.FillSeries.column,
      direction: Fill.FillDirection.up,
    });
    expect([2, 3, 4, 5, 6, 7].map((r) => sh.getValue(r, 0))).toEqual([
      4,
      6,
      8,
      10,
      12,
      null,
    ]);
  });
});

describe('item 5 follow-up — an Invalid Date is stored as the `/OADate(NaN)/` marker (probe `battery-u.js`, `final5.json` `invalid_values`)', () => {
  // Trial: `setValue(new Date(NaN))` has no OADate serial, so the cell keeps the same marker the
  // formula engine writes for DATE() overflow, and it answers that marker as TEXT from getValue and
  // getText whatever the formatter says. Valid dates keep answering a Date.
  it('stores and reads back the marker string for a NaN Date', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, new Date(NaN));
    expect(sh.getValue(0, 0)).toBe('/OADate(NaN)/');
    sh.setFormatter(0, 0, 'General');
    expect(sh.getText(0, 0)).toBe('/OADate(NaN)/');
    sh.setFormatter(0, 0, 'd-mmm');
    expect(sh.getText(0, 0)).toBe('/OADate(NaN)/');
    sh.setFormatter(0, 0, '@');
    expect(sh.getText(0, 0)).toBe('/OADate(NaN)/');
    const row = (
      (sh.toJSON().data as Record<string, Record<string, unknown>>)
        .dataTable as Record<string, unknown>
    )['0'] as Record<string, unknown>;
    expect(JSON.stringify(row['0'])).toBe(
      '{"value":"/OADate(NaN)/","style":{"formatter":"@"}}',
    );
  });

  it('keeps NaN/Infinity/null/undefined exactly as the trial answers them', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    const values = [NaN, Infinity, -Infinity, null, undefined];
    values.forEach((v, i) => {
      sh.setValue(0, i, v);
      sh.setFormatter(0, i, '@');
    });
    // The trial keeps the non-finite numbers as numbers (probe `invalid_values` printed them as
    // `null` only because JSON.stringify folds NaN/Infinity to null; the two sides were identical).
    expect(values.map((_, i) => String(sh.getValue(0, i)))).toEqual([
      'NaN',
      'Infinity',
      '-Infinity',
      'null',
      'null',
    ]);
    expect(values.map((_, i) => sh.getText(0, i))).toEqual([
      'NaN',
      'Infinity',
      '-Infinity',
      '',
      '',
    ]);
    // A marker STRING written as text behaves the same on both sides (trial `settext_then_format`).
    sh.setText(1, 0, '/OADate(NaN)/');
    sh.setFormatter(1, 0, 'd-mmm');
    expect(sh.getValue(1, 0)).toBe('/OADate(NaN)/');
    expect(sh.getText(1, 0)).toBe('/OADate(NaN)/');
  });

  it('leaves a valid Date a Date (`formula_nan_date` control case)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    const d = new Date(2024, 0, 2);
    sh.setValue(0, 0, d);
    const back = sh.getValue(0, 0) as Date;
    expect(back instanceof Date).toBe(true);
    expect([back.getFullYear(), back.getMonth() + 1, back.getDate()]).toEqual([
      2024, 1, 2,
    ]);
  });
});
