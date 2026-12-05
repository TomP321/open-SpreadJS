/**
 * TASK 124 (date/time family): function parity pinned as unit tests (written in TASK 126).
 *
 * Every expectation below is the official SpreadJS 19.2.5 trial's own answer, measured
 * black-box through the public API against the same sheet grid and recorded in the
 * TASK 124 battery records `.probe/t124/battery-official-en.json` (cases
 * `cases-en.json`, initial diff list `diff-en.json`; the fixes were verified by the
 * re-run recorded in `remaining-diffs.json`). Values are inlined here; the tests do
 * not read the probe files.
 *
 * Grid (identical to the battery): A1:A3 = 1,2,3; B1:C3 = 4|abc / 5|null / TRUE|0;
 * D1 = formula `=1/0` (#DIV/0!).
 */
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

type Rec = { t: string; v?: unknown };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function norm(v: any): Rec {
  if (v === null || v === undefined) return { t: 'empty' };
  if (v instanceof Date) return { t: 'date', v: v.toISOString() };
  const ty = typeof v;
  if (ty === 'number')
    return Number.isFinite(v) ? { t: 'num', v } : { t: 'numinf', v: String(v) };
  if (ty === 'boolean') return { t: 'bool', v };
  if (ty === 'string')
    return /^#/.test(v) ? { t: 'err', v } : { t: 'str', v: v.slice(0, 80) };
  if (Array.isArray(v)) return { t: 'arr', v: v.slice(0, 12).map(norm) };
  const s = String(v);
  if (s.startsWith('#')) return { t: 'err', v: s };
  return { t: 'obj' };
}

function eqv(a: Rec, b: Rec): boolean {
  if (a.t === 'obj' || b.t === 'obj') return a.t === b.t;
  if (a.t !== b.t) return false;
  if (a.t === 'num' && b.t === 'num') {
    const x = a.v as number;
    const y = b.v as number;
    return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
  }
  if (a.t === 'arr') {
    const av = a.v as Rec[];
    const bv = b.v as Rec[];
    return av.length === bv.length && av.every((x, i) => eqv(x, bv[i]!));
  }
  if (a.t === 'date' && b.t === 'date') {
    // the trial's Date answers are local-midnight instants; compare calendar days
    const n = (s: string) => {
      const d = new Date(s);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
    };
    return n(String(a.v)) === n(String(b.v));
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

const CASES: { id: string; formula: string; expect: Rec }[] = [
  {
    id: 'DATE#5',
    formula: 'DATE(0,-1,10000000000)',
    expect: { t: 'str', v: '/OADate(NaN)/' },
  },
  {
    id: 'DATE#6',
    formula: 'DATE(DATE(2023,1,1),DATE(1900,2,28),DATE(2023,1,1))',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DATEDIF#0',
    formula: 'DATEDIF(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'DATEPART#4',
    formula: 'DATEPART(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'DAYS#5', formula: 'DAYS(0,-1)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'DAYS360#5',
    formula: 'DAYS360(0,-1,10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'NETWORKDAYS#5',
    formula: 'NETWORKDAYS(0,-1,10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'NETWORKDAYS.INTL#6',
    formula: 'NETWORKDAYS.INTL(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'NETWORKDAYS.INTL#7',
    formula: 'NETWORKDAYS.INTL(DATE(2023,1,1),DATE(1900,2,28),DATE(2023,1,1))',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WEEKDAY#5',
    formula: 'WEEKDAY(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WEEKDAY#6',
    formula: 'WEEKDAY(DATE(2023,1,1),DATE(1900,2,28))',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WEEKNUM#5',
    formula: 'WEEKNUM(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WEEKNUM#6',
    formula: 'WEEKNUM(DATE(2023,1,1),DATE(1900,2,28))',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WORKDAY#5',
    formula: 'WORKDAY(0,-1,10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WORKDAY.INTL#6',
    formula: 'WORKDAY.INTL(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'WORKDAY.INTL#7',
    formula: 'WORKDAY.INTL(DATE(2023,1,1),DATE(1900,2,28),DATE(2023,1,1))',
    expect: { t: 'err', v: '#NUM!' },
  },
];

const wb = new GC.Spread.Sheets.Workbook();
const sh = wb.getActiveSheet();
sh.setRowCount(1000);
sh.setColumnCount(30);
sh.setFormula(0, 3, '=1/0'); // D1 = #DIV/0!
sh.setValue(0, 0, 1);
sh.setValue(1, 0, 2);
sh.setValue(2, 0, 3);
sh.setValue(0, 1, 4);
sh.setValue(1, 1, '5');
sh.setValue(2, 1, true);
sh.setValue(0, 2, 'abc');
sh.setValue(1, 2, null);
sh.setValue(2, 2, 0);

for (const c of CASES) {
  it(`${c.id}: ${c.formula}`, () => {
    const row = 100 + CASES.indexOf(c);
    sh.setFormula(row, 14, '=' + c.formula);
    wb.calculate();
    let got: Rec;
    try {
      got = norm(sh.getValue(row, 14));
    } catch {
      got = { t: 'throw' };
    }
    if (!eqv(got, c.expect)) {
      expect(got).toEqual(c.expect);
    }
  });
}
